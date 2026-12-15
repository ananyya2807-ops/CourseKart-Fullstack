const VALID_STATUSES = ['placed', 'shipped', 'delivered', 'cancelled']

export default function StatusBadge({ status }) {
  const normalized = String(status || 'placed').toLowerCase()
  const cls = VALID_STATUSES.includes(normalized) ? `status-${normalized}` : 'status-placed'
  return <span className={`badge ${cls}`}>{normalized}</span>
}
