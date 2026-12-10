import { useCallback, useEffect, useState } from 'react';
import {
  addExpense,
  createGroup,
  deleteExpense,
  fetchGroups,
  recordSettlement,
} from './api/groupsApi';
import { CreateGroupForm } from './components/CreateGroupForm';
import { ExpenseForm } from './components/ExpenseForm';
import { BalanceSummary } from './components/BalanceSummary';
import { ExpenseList } from './components/ExpenseList';

export default function App() {
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadGroups = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchGroups();
      const list = res.data || [];
      setGroups(list);
      setSelectedGroupId((prev) =>
        prev && list.some((g) => g._id === prev) ? prev : list[0]?._id || ''
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  function replaceGroupInState(updatedGroup) {
    setGroups((prev) => prev.map((g) => (g._id === updatedGroup._id ? updatedGroup : g)));
  }

  async function handleCreateGroup(payload) {
    setBusy(true);
    setError('');
    try {
      const res = await createGroup(payload);
      setGroups((prev) => [res.data, ...prev]);
      setSelectedGroupId(res.data._id);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleAddExpense(groupId, payload) {
    setBusy(true);
    setError('');
    try {
      const res = await addExpense(groupId, payload);
      replaceGroupInState(res.data);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteExpense(groupId, expenseId) {
    setBusy(true);
    setError('');
    try {
      const res = await deleteExpense(groupId, expenseId);
      replaceGroupInState(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSettle(groupId, transfer) {
    setBusy(true);
    setError('');
    try {
      const res = await recordSettlement(groupId, transfer);
      replaceGroupInState(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const activeGroup = groups.find((g) => g._id === selectedGroupId) || null;

  return (
    <main className="container">
      <header className="header">
        <h1>SplitFair</h1>
        <p>Log shared expenses and compute minimal peer-to-peer debt settlements.</p>
      </header>

      {error && (
        <div role="alert" className="error-banner">
          {error}
        </div>
      )}

      <section className="top-grid">
        <div className="card">
          <h2>Your Ledgers</h2>
          {loading ? (
            <p className="muted">Loading groups...</p>
          ) : groups.length === 0 ? (
            <p className="muted">No groups yet. Create one to start splitting expenses.</p>
          ) : (
            <div className="group-pills">
              {groups.map((g) => (
                <button
                  key={g._id}
                  type="button"
                  className={`group-pill ${g._id === selectedGroupId ? 'active' : ''}`}
                  onClick={() => setSelectedGroupId(g._id)}
                >
                  {g.name} ({g.members.length})
                </button>
              ))}
            </div>
          )}
        </div>

        <CreateGroupForm onCreate={handleCreateGroup} busy={busy} />
      </section>

      {activeGroup && (
        <>
          <ExpenseForm group={activeGroup} onAddExpense={handleAddExpense} busy={busy} />
          <BalanceSummary group={activeGroup} onSettle={handleSettle} busy={busy} />
          <ExpenseList
            group={activeGroup}
            onDeleteExpense={handleDeleteExpense}
            busy={busy}
          />
        </>
      )}
    </main>
  );
}
