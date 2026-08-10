import { STATUS_STYLES } from '../utils/helpers';

export default function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_STYLES[status] || 'badge-neutral'}`}>{status}</span>;
}
