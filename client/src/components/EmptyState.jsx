import { SearchX } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', message = 'No records found.', action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <SearchX size={32} />
      </span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}
