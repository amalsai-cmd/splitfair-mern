import { Group } from '../models/Group.js';
import { buildEqualSplits, calculateGroupLedger } from '../services/settlementService.js';

function formatGroupResponse(groupDoc) {
  const plain = groupDoc.toObject();
  const ledger = calculateGroupLedger(plain);
  return {
    ...plain,
    ledger,
  };
}

export async function listGroups(req, res, next) {
  try {
    const groups = await Group.find().sort({ updatedAt: -1 });
    const data = groups.map(formatGroupResponse);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getGroupById(req, res, next) {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    return res.status(200).json({ data: formatGroupResponse(group) });
  } catch (err) {
    return next(err);
  }
}

export async function createGroup(req, res, next) {
  try {
    const created = await Group.create({
      name: req.body.name,
      currency: req.body.currency,
      members: req.body.members,
    });
    res.status(201).json({ data: formatGroupResponse(created) });
  } catch (err) {
    next(err);
  }
}

export async function addExpense(req, res, next) {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const memberSet = new Set(group.members);
    if (!memberSet.has(req.body.paidBy)) {
      return res.status(400).json({ error: `Payer "${req.body.paidBy}" is not a member of this group` });
    }

    let computedSplits;
    if (req.body.splitType === 'equal') {
      const uniqueParticipants = [...new Set(req.body.participants.map((p) => String(p).trim()))];
      const unknown = uniqueParticipants.filter((p) => !memberSet.has(p));
      if (unknown.length > 0) {
        return res.status(400).json({ error: `Unknown participants: ${unknown.join(', ')}` });
      }
      computedSplits = buildEqualSplits(req.body.amount, uniqueParticipants);
    } else {
      const unknown = req.body.splits.filter((s) => !memberSet.has(String(s.member).trim()));
      if (unknown.length > 0) {
        return res.status(400).json({ error: 'One or more split members do not belong to this group' });
      }
      computedSplits = req.body.splits
        .map((s) => ({
          member: String(s.member).trim(),
          amount: Number(Number(s.amount).toFixed(2)),
        }))
        .filter((s) => s.amount > 0);
    }

    group.expenses.unshift({
      description: req.body.description,
      amount: req.body.amount,
      paidBy: req.body.paidBy,
      splitType: req.body.splitType,
      splits: computedSplits,
    });

    await group.save();
    return res.status(201).json({ data: formatGroupResponse(group) });
  } catch (err) {
    return next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const expense = group.expenses.id(req.params.expenseId);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    expense.deleteOne();
    await group.save();
    return res.status(200).json({ data: formatGroupResponse(group) });
  } catch (err) {
    return next(err);
  }
}

export async function recordSettlement(req, res, next) {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const memberSet = new Set(group.members);
    if (!memberSet.has(req.body.from) || !memberSet.has(req.body.to)) {
      return res.status(400).json({ error: 'Both settlement participants must be group members' });
    }

    group.settlements.unshift({
      from: req.body.from,
      to: req.body.to,
      amount: req.body.amount,
    });

    await group.save();
    return res.status(201).json({ data: formatGroupResponse(group) });
  } catch (err) {
    return next(err);
  }
}
