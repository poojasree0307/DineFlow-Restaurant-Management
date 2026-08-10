import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { createReservation } from '../services/reservationService';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/helpers';

const todayStr = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export default function ReservationPage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    customerName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    date: '',
    time: '19:00',
    numberOfGuests: 2,
    specialRequest: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const validate = () => {
    const next = {};
    if (form.customerName.trim().length < 2) next.customerName = 'Name is required.';
    if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(form.email)) next.email = 'Valid email is required.';
    if (!/^[+]?[\d\s\-()]{7,20}$/.test(form.phone)) next.phone = 'Valid phone number is required.';
    if (!form.date) {
      next.date = 'Please choose a date.';
    } else {
      const chosen = new Date(form.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosen < today) next.date = 'Reservation date cannot be in the past.';
    }
    if (!form.time) next.time = 'Please choose a time.';
    if (!form.numberOfGuests || form.numberOfGuests < 1 || form.numberOfGuests > 50) {
      next.numberOfGuests = 'Between 1 and 50 guests.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await createReservation(form);
      setConfirmed(data.reservation);
      toast.success(data.message || 'Reservation submitted!');
      if (!user) {
        setTimeout(() => navigate('/menu'), 6000);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit the reservation.');
    } finally {
      setLoading(false);
    }
  };

  if (confirmed) {
    return (
      <div className="page">
        <div className="container reservation-success">
          <span className="success-icon"><CheckCircle2 size={52} /></span>
          <h1>Reservation Received!</h1>
          <p className="success-sub">
            We've noted your table request. You'll receive confirmation shortly.
          </p>
          <div className="success-card">
            <div className="success-row"><span>Reservation ID</span><strong>{confirmed.reservationId}</strong></div>
            <div className="success-row"><span>Name</span><strong>{confirmed.customerName}</strong></div>
            <div className="success-row"><span>Date</span><strong>{formatDate(confirmed.date)} at {confirmed.time}</strong></div>
            <div className="success-row"><span>Guests</span><strong>{confirmed.numberOfGuests}</strong></div>
          </div>
          <div className="success-actions">
            {user ? (
              <>
                <Link to="/my-reservations" className="btn btn-primary">View My Reservations</Link>
                <Link to="/menu" className="btn btn-outline">Browse Menu</Link>
              </>
            ) : (
              <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page-reserve">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">Book your table</span>
          <h1>Reserve a Table</h1>
          <p>Tell us when you're coming and we'll have everything ready.</p>
        </div>
      </div>

      <div className="container reservation-page-grid">
        <div className="reservation-blurb">
          <h2>A Table, Prepared For You</h2>
          <p>
            Whether it's a quiet dinner for two or a lively celebration for ten, reserve your table online
            in under a minute. We'll confirm your booking and prepare a warm welcome.
          </p>
          <ul className="reservation-perks">
            <li>Instant confirmation</li>
            <li>Free cancellation up to 4 hours before</li>
            <li>Special occasions happily arranged</li>
            <li>Larger parties — contact us directly</li>
          </ul>
        </div>

        <form className="reservation-form-card" onSubmit={handleSubmit} noValidate>
          <h3>Reserve Your Table</h3>

          <div className="form-group">
            <label htmlFor="r-name">Full Name</label>
            <input
              id="r-name"
              className="input"
              type="text"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder="Your name"
            />
            {errors.customerName && <span className="field-error">{errors.customerName}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="r-email">Email</label>
              <input
                id="r-email"
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>
            <div className="form-group">
              <label htmlFor="r-phone">Phone</label>
              <input
                id="r-phone"
                className="input"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+44 7700 900000"
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="r-date">Date</label>
              <input
                id="r-date"
                className="input"
                type="date"
                min={todayStr()}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </div>
            <div className="form-group">
              <label htmlFor="r-time">Time</label>
              <input
                id="r-time"
                className="input"
                type="time"
                min="11:00"
                max="22:30"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
              {errors.time && <span className="field-error">{errors.time}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="r-guests">Number of Guests</label>
            <select
              id="r-guests"
              className="input"
              value={form.numberOfGuests}
              onChange={(e) => setForm({ ...form, numberOfGuests: Number(e.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>
              ))}
              <option value={10}>10 guests</option>
              <option value={15}>15 guests</option>
              <option value={20}>20+ guests</option>
            </select>
            {errors.numberOfGuests && <span className="field-error">{errors.numberOfGuests}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="r-request">Special Request <span className="optional">(optional)</span></label>
            <textarea
              id="r-request"
              className="input"
              rows="3"
              value={form.specialRequest}
              onChange={(e) => setForm({ ...form, specialRequest: e.target.value })}
              placeholder="Window seat, allergies, celebration…"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? 'Submitting…' : (<><CalendarCheck size={18} /> Reserve Your Table</>)}
          </button>
        </form>
      </div>
    </div>
  );
}
