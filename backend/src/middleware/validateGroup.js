import mongoose from 'mongoose';

export function validateObjectId(paramName) {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: `Invalid ${paramName} format` });
    }
    return next();
  };
}

export function validateCreateGroup(req, res, next) {
  const { name, currency, members } = req.body;
  const errors = [];

  if (typeof name !== 'string' || !name.trim()) {
    errors.push('name must be a non-empty string');
  }

  if (currency !== undefined && (typeof currency !== 'string' || !currency.trim())) {
    errors.push('currency must be a non-empty string when provided');
  }

  if (!Array.isArray(members)) {
    errors.push('members must be an array of participant names');
  } else {
    const cleaned = [...new Set(members.map((m) => String(m || '').trim()).filter(Boolean))];
    if (cleaned.length < 2) {
      errors.push('members must contain at least 2 distinct non-empty names');
    }
    req.body.members = cleaned;
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  req.body.name = name.trim();
  req.body.currency = currency ? currency.trim().toUpperCase() : 'INR';
  return next();
}

export function validateAddExpense(req, res, next) {
  const { description, amount, paidBy, splitType = 'equal', participants, splits } = req.body;
  const errors = [];

  if (typeof description !== 'string' || !description.trim()) {
    errors.push('description must be a non-empty string');
  }

  const parsedAmount = Number(amount);
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 10000000) {
    errors.push('amount must be a positive number up to 10,000,000');
  }

  if (typeof paidBy !== 'string' || !paidBy.trim()) {
    errors.push('paidBy must be a non-empty member name');
  }

  if (!['equal', 'exact'].includes(splitType)) {
    errors.push('splitType must be either "equal" or "exact"');
  }

  if (splitType === 'equal') {
    if (!Array.isArray(participants) || participants.length === 0) {
      errors.push('participants must be a non-empty array for equal splits');
    }
  }

  if (splitType === 'exact') {
    if (!Array.isArray(splits) || splits.length === 0) {
      errors.push('splits must be a non-empty array for exact splits');
    } else if (Number.isFinite(parsedAmount) && parsedAmount > 0) {
      const splitCents = splits.reduce((sum, item) => sum + Math.round(Number(item.amount || 0) * 100), 0);
      const totalCents = Math.round(parsedAmount * 100);
      if (splitCents !== totalCents) {
        errors.push('Exact split amounts must sum to the total expense amount');
      }
      if (splits.some((s) => !s.member || Number(s.amount) < 0 || !Number.isFinite(Number(s.amount)))) {
        errors.push('Each exact split must include a valid member and non-negative amount');
      }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  req.body.description = description.trim();
  req.body.amount = Number(parsedAmount.toFixed(2));
  req.body.paidBy = paidBy.trim();
  req.body.splitType = splitType;
  return next();
}

export function validateRecordSettlement(req, res, next) {
  const { from, to, amount } = req.body;
  const errors = [];

  if (typeof from !== 'string' || !from.trim()) {
    errors.push('from member is required');
  }
  if (typeof to !== 'string' || !to.trim()) {
    errors.push('to member is required');
  }
  if (from && to && from.trim() === to.trim()) {
    errors.push('from and to must be different members');
  }
  const parsedAmount = Number(amount);
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.push('amount must be a positive number');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  req.body.from = from.trim();
  req.body.to = to.trim();
  req.body.amount = Number(parsedAmount.toFixed(2));
  return next();
}
