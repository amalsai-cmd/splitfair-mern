import { useState } from 'react';

export function CreateGroupForm({ onCreate, busy }) {
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [membersInput, setMembersInput] = useState('');
  const [localError, setLocalError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');

    const members = [...new Set(membersInput.split(',').map((m) => m.trim()).filter(Boolean))];
    if (!name.trim()) {
      setLocalError('Enter a group name (e.g., Flat 302 or Goa Trip).');
      return;
    }
    if (members.length < 2) {
      setLocalError('Enter at least 2 comma-separated member names.');
      return;
    }

    const ok = await onCreate({
      name: name.trim(),
      currency: currency.trim() || 'INR',
      members,
    });

    if (ok) {
      setName('');
      setMembersInput('');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card" noValidate>
      <h2>Create New Ledger</h2>
      {localError && <p className="error-banner">{localError}</p>}
      <div className="form-row">
        <label>
          Group Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Araku Weekend Trip"
          />
        </label>
        <label>
          Currency
          <input
            type="text"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            placeholder="INR"
            maxLength={8}
          />
        </label>
      </div>
      <label style={{ marginBottom: '0.75rem' }}>
        Members (comma-separated)
        <input
          type="text"
          value={membersInput}
          onChange={(e) => setMembersInput(e.target.value)}
          placeholder="e.g., Amal, Murali, Karthik"
        />
      </label>
      <button type="submit" disabled={busy}>
        {busy ? 'Creating...' : 'Create Group'}
      </button>
    </form>
  );
}
