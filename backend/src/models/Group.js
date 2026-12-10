import mongoose from 'mongoose';

const splitShareSchema = new mongoose.Schema(
  {
    member: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, 'Expense description is required'],
      trim: true,
      maxlength: [120, 'Description must be 120 characters or fewer'],
    },
    amount: {
      type: Number,
      required: [true, 'Expense amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    paidBy: {
      type: String,
      required: [true, 'Payer is required'],
      trim: true,
    },
    splitType: {
      type: String,
      enum: ['equal', 'exact'],
      default: 'equal',
    },
    splits: {
      type: [splitShareSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one participant split is required',
      },
    },
  },
  { timestamps: true }
);

const settlementSchema = new mongoose.Schema(
  {
    from: { type: String, required: true, trim: true },
    to: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0.01 },
  },
  { timestamps: true }
);

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      maxlength: [80, 'Group name must be 80 characters or fewer'],
    },
    currency: {
      type: String,
      default: 'INR',
      trim: true,
      maxlength: [8, 'Currency code must be 8 characters or fewer'],
    },
    members: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 2,
        message: 'A group requires at least 2 distinct members',
      },
    },
    expenses: {
      type: [expenseSchema],
      default: [],
    },
    settlements: {
      type: [settlementSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const Group = mongoose.model('Group', groupSchema);
