import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';
import { getMyReservations } from '../services/reservationService';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/helpers';

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyReservations()
      .then(({ data }) => setReservations(data.reservations))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><Spinner text="Loading reservations…" /></div>;

  return (
    <div className="page page-my-reservations">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">Your table</span>
          <h1>My Reservations</h1>
          <p>All of your table bookings in one place.</p>
        </div>
      </div>

      <div className="container">
        {reservations.length === 0 ? (
          <EmptyState
            title="No reservations yet"
            message="Reserve a table and it will show up here."
            action={<Link to="/reserve" className="btn btn-primary">Reserve a Table</Link>}
          />
        ) : (
          <div className="reservation-list">
            {reservations.map((r) => (
              <div key={r._id} className="reservation-card">
                <div className="reservation-date-box">
                  <span className="reservation-day">{new Date(r.date).getDate()}</span>
                  <span className="reservation-month">
                    {new Date(r.date).toLocaleString('en-GB', { month: 'short' })}
                  </span>
                </div>
                <div className="reservation-info">
                  <div className="reservation-top">
                    <h3>Table reservation · {r.reservationId}</h3>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="reservation-meta">
                    <span><CalendarDays size={15} /> {formatDate(r.date)} at {r.time}</span>
                    <span><Users size={15} /> {r.numberOfGuests} guests</span>
                    {r.tableNumber && <span className="reservation-table">Table {r.tableNumber}</span>}
                  </div>
                  {r.specialRequest && <p className="reservation-request">“{r.specialRequest}”</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
