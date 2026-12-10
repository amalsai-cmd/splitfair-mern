export function BalanceSummary({ group, onSettle, busy }) {
  const { totalSpend = 0, balances = [], suggestedTransfers = [] } = group.ledger || {};

  return (
    <section className="ledger-grid">
      <div className="card">
        <h3>
          Net Balances <span className="muted">(Total Spend: {totalSpend.toFixed(2)} {group.currency})</span>
        </h3>
        <ul className="list-clean">
          {balances.map((b) => {
            const cls = b.netBalance > 0 ? 'positive' : b.netBalance < 0 ? 'negative' : 'muted';
            const label =
              b.netBalance > 0
                ? `gets back ${b.netBalance.toFixed(2)} ${group.currency}`
                : b.netBalance < 0
                ? `owes ${Math.abs(b.netBalance).toFixed(2)} ${group.currency}`
                : 'settled up';

            return (
              <li key={b.member} className="row-item">
                <strong>{b.member}</strong>
                <span className={cls}>{label}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="card">
        <h3>Simplified Settlements</h3>
        {suggestedTransfers.length === 0 ? (
          <p className="muted">Everyone is settled up in this group.</p>
        ) : (
          <ul className="list-clean">
            {suggestedTransfers.map((t, idx) => (
              <li key={`${t.from}-${t.to}-${idx}`} className="row-item">
                <span>
                  <strong>{t.from}</strong> pays <strong>{t.to}</strong>{' '}
                  <span className="positive">
                    {t.amount.toFixed(2)} {group.currency}
                  </span>
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onSettle(group._id, t)}
                >
                  Mark Settled
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
