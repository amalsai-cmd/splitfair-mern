import { useEffect, useState } from 'react';

export function ExpenseForm({ group, onAddExpense, busy }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(group.members[0] || '');
  const [splitType, setSplitType] = useState('equal');
  const [selectedMembers, setSelectedMembers] = useState(group.members);
  const [exactAmounts, setExactAmounts] = useState({});
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    setPaidBy(group.members[0] || '');
    setSelectedMembers(group.members);
    const initialExact = {};
    for (const m of group.members) initialExact[m] = '';
    setExactAmounts(initialExact);
  }, [group._id, group.members]);

  function toggleParticipant(member) {
    setSelectedMembers((prev) =>
      prev.includes(member) ? prev.filter((m) => m !== member) : [...prev, member]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');

    const parsedAmount = Number(amount);
    if (!description.trim()) {
      setLocalError('Enter an expense description.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setLocalError('Enter a valid positive amount.');
      return;
    }

    let payload;
    if (splitType === 'equal') {
      if (selectedMembers.length === 0) {
        setLocalError('Select at least one member to split equally.');
        return;
      }
      payload = {
        description: description.trim(),
        amount: parsedAmount,
        paidBy,
        splitType: 'equal',
        participants: selectedMembers,
      };
    } else {
      const splits = group.members.map((member) => ({
        member,
        amount: Number(exactAmounts[member] || 0),
      }));
      const splitCents = splits.reduce((acc, s) => acc + Math.round(s.amount * 100), 0);
      if (splitCents !== Math.round(parsedAmount * 100)) {
        setLocalError(`Exact splits must equal ${parsedAmount.toFixed(2)} ${group.currency}.`);
        return;
      }
      payload = {
        description: description.trim(),
        amount: parsedAmount,
        paidBy,
        splitType: 'exact',
        splits,
      };
    }

    const ok = await onAddExpense(group._id, payload);
    if (ok) {
      setDescription('');
      setAmount('');
      const resetExact = {};
      for (const m of group.members) resetExact[m] = '';
      setExactAmounts(resetExact);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card" noValidate>
      <h2>Add Expense to {group.name}</h2>
      {localError && <p className="error-banner">{localError}</p>}

      <div className="form-row">
        <label>
          Description
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Dinner at highway dhaba"
          />
        </label>

        <label>
          Amount ({group.currency})
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1200"
          />
        </label>

        <label>
          Paid By
          <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {group.members.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label>
          Split Mode
          <select value={splitType} onChange={(e) => setSplitType(e.target.value)}>
            <option value="equal">Equal Split</option>
            <option value="exact">Exact Amounts</option>
          </select>
        </label>
      </div>

      {splitType === 'equal' ? (
        <div className="checkbox-grid">
          {group.members.map((member) => (
            <label key={member} className="checkbox-item">
              <input
                type="checkbox"
                checked={selectedMembers.includes(member)}
                onChange={() => toggleParticipant(member)}
              />
              {member}
            </label>
          ))}
        </div>
      ) : (
        <div className="exact-grid">
          {group.members.map((member) => (
            <label key={member}>
              {member} ({group.currency})
              <input
                type="number"
                step="0.01"
                min="0"
                value={exactAmounts[member] ?? ''}
                onChange={(e) =>
                  setExactAmounts((prev) => ({ ...prev, [member]: e.target.value }))
                }
                placeholder="0.00"
              />
            </label>
          ))}
        </div>
      )}

      <button type="submit" disabled={busy}>
        {busy ? 'Saving...' : 'Log Expense'}
      </button>
    </form>
  );
}
