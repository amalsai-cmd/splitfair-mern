function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

function fromCents(cents) {
  return Number((cents / 100).toFixed(2));
}

export function buildEqualSplits(amount, participants) {
  const totalCents = toCents(amount);
  const count = participants.length;
  const baseShare = Math.floor(totalCents / count);
  let remainder = totalCents - baseShare * count;

  return participants.map((member) => {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    return {
      member,
      amount: fromCents(baseShare + extra),
    };
  });
}

export function calculateGroupLedger(group) {
  const balanceCents = new Map();
  for (const member of group.members) {
    balanceCents.set(member, 0);
  }

  let totalSpendCents = 0;

  for (const expense of group.expenses || []) {
    const expCents = toCents(expense.amount);
    totalSpendCents += expCents;
    balanceCents.set(expense.paidBy, (balanceCents.get(expense.paidBy) || 0) + expCents);

    for (const split of expense.splits || []) {
      const shareCents = toCents(split.amount);
      balanceCents.set(split.member, (balanceCents.get(split.member) || 0) - shareCents);
    }
  }

  for (const settlement of group.settlements || []) {
    const paidCents = toCents(settlement.amount);
    // Payer reduces their debt (+), receiver reduces what they are owed (-)
    balanceCents.set(settlement.from, (balanceCents.get(settlement.from) || 0) + paidCents);
    balanceCents.set(settlement.to, (balanceCents.get(settlement.to) || 0) - paidCents);
  }

  const balances = [];
  const debtors = [];
  const creditors = [];

  for (const [member, cents] of balanceCents.entries()) {
    balances.push({ member, netBalance: fromCents(cents) });
    if (cents < 0) {
      debtors.push({ member, cents: -cents });
    } else if (cents > 0) {
      creditors.push({ member, cents });
    }
  }

  debtors.sort((a, b) => b.cents - a.cents);
  creditors.sort((a, b) => b.cents - a.cents);

  const suggestedTransfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const transferCents = Math.min(debtors[i].cents, creditors[j].cents);
    if (transferCents > 0) {
      suggestedTransfers.push({
        from: debtors[i].member,
        to: creditors[j].member,
        amount: fromCents(transferCents),
      });
    }
    debtors[i].cents -= transferCents;
    creditors[j].cents -= transferCents;

    if (debtors[i].cents === 0) i += 1;
    if (creditors[j].cents === 0) j += 1;
  }

  return {
    totalSpend: fromCents(totalSpendCents),
    balances,
    suggestedTransfers,
  };
}
