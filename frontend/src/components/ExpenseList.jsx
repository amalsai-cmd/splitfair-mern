export function ExpenseList({ group, onDeleteExpense, busy }) {
  const expenses = group.expenses || [];

  return (
    <section className="card">
      <h3>Expense History ({expenses.length})</h3>
      {expenses.length === 0 ? (
        <p className="muted">No expenses logged yet. Add the first expense above.</p>
      ) : (
        <ul className="list-clean">
          {expenses.map((exp) => (
            <li key={exp._id} className="row-item">
              <div>
                <strong>{exp.description}</strong>{' '}
                <span className="muted">
                  ({exp.amount.toFixed(2)} {group.currency} paid by {exp.paidBy} · {exp.splitType})
                </span>
                <div className="muted">
                  Split:{' '}
                  {exp.splits
                    .map((s) => `${s.member}: ${Number(s.amount).toFixed(2)}`)
                    .join(', ')}
                </div>
              </div>
              <button
                type="button"
                className="danger"
                disabled={busy}
                onClick={() => onDeleteExpense(group._id, exp._id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
