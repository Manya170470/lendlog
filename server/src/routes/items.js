import { Router } from 'express';
import { HttpError } from '../middleware/errors.js';
import { Item } from '../models/Item.js';

const router = Router();

const startOfToday = () => new Date(new Date().toISOString().slice(0, 10));
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const filters = {
  all: () => ({}),
  available: () => ({ currentLoan: null }),
  out: () => ({ currentLoan: { $ne: null } }),
  overdue: () => ({ 'currentLoan.dueDate': { $lt: startOfToday() } }),
};

function parseDueDate(value) {
  const date = new Date(value);
  const isValid =
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value); // rejects dates such as 31 February
  if (!isValid) throw new HttpError(400, 'Due date must be a valid date (YYYY-MM-DD)');
  if (date < startOfToday()) throw new HttpError(400, 'Due date cannot be in the past');
  return date;
}

// Explains why a conditional write matched nothing.
async function explainMiss(id, conflictMessage) {
  const exists = await Item.exists({ _id: id });
  throw exists ? new HttpError(409, conflictMessage) : new HttpError(404, 'Item not found');
}

router.get('/', async (req, res) => {
  const { status = 'all', q = '' } = req.query;
  if (!Object.hasOwn(filters, status)) throw new HttpError(400, 'Unknown status filter');

  const query = filters[status]();
  if (q) {
    const pattern = new RegExp(escapeRegex(String(q)), 'i');
    query.$or = [{ name: pattern }, { tag: pattern }, { 'currentLoan.borrower': pattern }];
  }
  res.json(await Item.find(query).sort({ createdAt: -1 }));
});

router.post('/', async (req, res) => {
  const { name, tag } = req.body ?? {};
  res.status(201).json(await Item.create({ name, tag }));
});

router.post('/:id/checkout', async (req, res) => {
  const { borrower, dueDate } = req.body ?? {};
  const currentLoan = { borrower, dueDate: parseDueDate(dueDate) };

  // Atomic: two simultaneous requests cannot both check out the same item.
  const item = await Item.findOneAndUpdate(
    { _id: req.params.id, currentLoan: null },
    { currentLoan },
    { returnDocument: 'after', runValidators: true },
  );
  if (!item) await explainMiss(req.params.id, 'Item is already checked out');
  res.json(item);
});

router.post('/:id/return', async (req, res) => {
  const found = await Item.findById(req.params.id);
  if (!found) throw new HttpError(404, 'Item not found');
  if (!found.currentLoan) throw new HttpError(409, 'Item is not checked out');

  const loan = { ...found.currentLoan.toObject(), returnedAt: new Date() };
  // Matching on the loan id stops a double click from recording two returns.
  const item = await Item.findOneAndUpdate(
    { _id: found._id, 'currentLoan._id': loan._id },
    { currentLoan: null, $push: { history: loan } },
    { returnDocument: 'after' },
  );
  if (!item) await explainMiss(found._id, 'Item was already returned');
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  const item = await Item.findOneAndDelete({ _id: req.params.id, currentLoan: null });
  if (!item) await explainMiss(req.params.id, 'Return the item before deleting it');
  res.status(204).end();
});

export default router;
