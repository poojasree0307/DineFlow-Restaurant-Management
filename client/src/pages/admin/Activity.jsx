import { useEffect, useState } from 'react';
import { Users, ShoppingBag, CalendarDays, UtensilsCrossed } from 'lucide-react';
import { getActivity } from '../../services/adminService';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { formatDateTime, timeAgo } from '../../utils/helpers';

const ICONS = { user: Users, order: ShoppingBag, reservation: CalendarDays, menu: UtensilsCrossed };

export default function Activity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getActivity()
      .then(({ data }) => setActivities(data.activities))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="admin-page"><Spinner text="Loading activity…" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Activity Log</h1>
          <p>The latest happenings across the restaurant.</p>
        </div>
      </div>

      {activities.length === 0 ? (
        <EmptyState title="No activity yet." message="Activity will appear here as the system is used." />
      ) : (
        <div className="activity-timeline">
          {activities.map((a) => {
            const Icon = ICONS[a.type] || Users;
            return (
              <div key={a._id} className="timeline-item">
                <span className={`activity-icon activity-${a.type}`}><Icon size={17} /></span>
                <div className="timeline-body">
                  <div className="timeline-head">
                    <strong>{a.action}</strong>
                    <span className="timeline-time">{formatDateTime(a.createdAt)} · {timeAgo(a.createdAt)}</span>
                  </div>
                  <p>{a.description}</p>
                  {a.user?.name && <small>by {a.user.name}</small>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
