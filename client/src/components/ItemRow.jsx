import { useState } from 'react';
import { api } from '../api.js';

// Matches the server, which compares dates in UTC.
const today = () => new Date().toISOString().slice(0, 10);

export default function ItemRow({ item, run }) {
  const [borrower, setBorrower] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [busy, setBusy] = useState(false);
  const loan = item.currentLoan;
  const due = loan?.dueDate.slice(0, 10);
  const state = !loan ? 'available' : due < today() ? 'overdue' : 'out';

  async function act(action) {
    setBusy(true);
    const ok = await run(action);
    setBusy(false);
    return ok;
  }

  async function checkout(event) {
    event.preventDefault();
    if (await act(() => api.checkout(item._id, { borrower, dueDate }))) {
      setBorrower('');
      setDueDate('');
    }
  }

  return (
    <li className={state}>
      <h2>{item.name} <small>{item.tag}</small></h2>
      {loan ? (
        <>
          <p>{state === 'overdue' ? 'Overdue: ' : ''}With {loan.borrower}, due {due}</p>
          <button disabled={busy} onClick={() => act(() => api.giveBack(item._id))}>Mark returned</button>
        </>
      ) : (
        <form onSubmit={checkout}>
          <input aria-label="Borrower" placeholder="Borrower" required maxLength={60}
            value={borrower} onChange={(e) => setBorrower(e.target.value)} />
          <input aria-label="Due date" type="date" required min={today()}
            value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <button disabled={busy}>Check out</button>
          <button type="button" className="danger" disabled={busy}
            onClick={() => window.confirm(`Delete ${item.name}?`) && act(() => api.remove(item._id))}>
            Delete
          </button>
        </form>
      )}
      {item.history.length > 0 && (
        <details>
          <summary>Past loans ({item.history.length})</summary>
          {item.history.map((past) => (
            <p key={past._id}>{past.borrower}, returned {past.returnedAt.slice(0, 10)}</p>
          ))}
        </details>
      )}
    </li>
  );
}
