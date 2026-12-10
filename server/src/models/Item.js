import mongoose from 'mongoose';

const text = (label, max) => ({
  type: String,
  trim: true,
  required: [true, `${label} is required`],
  maxlength: [max, `${label} must be ${max} characters or fewer`],
});

const loanSchema = new mongoose.Schema({
  borrower: text('Borrower', 60),
  dueDate: { type: Date, required: [true, 'Due date is required'] },
  borrowedAt: { type: Date, default: Date.now },
  returnedAt: Date,
});

const itemSchema = new mongoose.Schema(
  {
    name: text('Name', 80),
    tag: {
      ...text('Asset tag', 20),
      uppercase: true,
      unique: true,
      validate: {
        validator: (value) => !/\s/.test(value),
        message: 'Asset tag must not contain spaces',
      },
    },
    currentLoan: { type: loanSchema, default: null },
    history: [loanSchema],
  },
  { timestamps: true },
);

export const Item = mongoose.model('Item', itemSchema);
