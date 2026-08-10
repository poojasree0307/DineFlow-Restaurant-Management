import { useEffect, useState, useCallback } from 'react';
import { Trash2, Check, X, Flag, Hash } from 'lucide-react';
import { getAllReservations, updateReservationStatus, deleteReservation } from '../../services/reservationService';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage } from '../../utils/helpers';
import { RESERVATION_STATUSES } from '../../utils/constants';
import { toast } from 'react-toastify';

export default function ManageReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [date, setDate] = useState('');
  const [assignTable, setAssignTable] = useState(null);
  const [tableNum, setTableNum] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getAllReservations({
        search: search || undefined,
        status: status === 'All' ? undefined : status,
        date: date || undefined,
        page,
        limit: 8,
      });
      setReservations(data.reservations);
      setPages(data.pages);
    } catch {
      setReservations([]);
    } finally {
      setLoading(false);
    }
  }, [search, status, date, page]);

  useEffect(() => {
    load();
  }, [load]);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setSearch(debouncedSearch), 400);
    return () => clearTimeout(t);
  }, [debouncedSearch]);

  const changeStatus = async (r, next) => {
    setBusy(true);
    try {
      await updateReservationStatus(r._id, { status: next });
      toast.success(`Reservation ${r.reservationId} ${next.toLowerCase()}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update reservation.'));
    } finally {
      setBusy(false);
    }
  };

  const saveTable = async () => {
    const num = Number(tableNum);
    if (!num || num < 1) {
      toast.error('Please enter a valid table number.');
      return;
    }
    setBusy(true);
    try {
      const { data } = await updateReservationStatus(assignTable._id, { status: 'Confirmed', tableNumber: num });
      toast.success(`Table ${num} assigned to ${data.reservation.customerName}.`);
      setAssignTable(null);
      setTableNum('');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not assign table.'));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteReservation(deleting._id);
      toast.success('Reservation deleted.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete reservation.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Manage Reservations</h1>
          <p>Confirm, cancel and assign tables for upcoming bookings.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <SearchBar value={debouncedSearch} onChange={setDebouncedSearch} placeholder="Search customer, phone or email…" />
        <input
          type="date"
          className="input input-sm"
          value={date}
          onChange={(e) => { setDate(e.target.value); setPage(1); }}
        />
        <select className="input input-sm" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="All">All statuses</option>
          {RESERVATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <Spinner text="Loading reservations…" />
      ) : reservations.length === 0 ? (
        <EmptyState title="No reservations found." message="Try adjusting the filters." />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reservation ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Time</th>
                <th>Guests</th>
                <th>Table</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r._id}>
                  <td><strong>{r.reservationId}</strong></td>
                  <td>
                    {r.customerName}
                    <div className="table-cell-sub">{r.phone}</div>
                  </td>
                  <td>{formatDate(r.date)}</td>
                  <td>{r.time}</td>
                  <td>{r.numberOfGuests}</td>
                  <td>{r.tableNumber ? `Table ${r.tableNumber}` : <span className="muted">Not set</span>}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    <div className="table-actions">
                      {r.status === 'Pending' && (
                        <button type="button" className="icon-btn icon-ok" title="Confirm" onClick={() => changeStatus(r, 'Confirmed')} disabled={busy}>
                          <Check size={17} />
                        </button>
                      )}
                      {r.status === 'Confirmed' && (
                        <button type="button" className="icon-btn icon-flag" title="Complete" onClick={() => changeStatus(r, 'Completed')} disabled={busy}>
                          <Flag size={17} />
                        </button>
                      )}
                      {(r.status === 'Pending' || r.status === 'Confirmed') && (
                        <button type="button" className="icon-btn icon-cancel" title="Cancel" onClick={() => changeStatus(r, 'Cancelled')} disabled={busy}>
                          <X size={17} />
                        </button>
                      )}
                      <button type="button" className="icon-btn" title="Assign table" onClick={() => { setAssignTable(r); setTableNum(r.tableNumber || ''); }}>
                        <Hash size={17} />
                      </button>
                      <button type="button" className="icon-btn icon-btn-danger" title="Delete" onClick={() => setDeleting(r)} disabled={busy}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pages={pages} onPageChange={setPage} />

      {/* Assign table modal */}
      {assignTable && (
        <div className="modal-overlay" onClick={() => setAssignTable(null)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Assign Table</h3>
              <button type="button" className="icon-btn" onClick={() => setAssignTable(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p className="modal-text">
                Assign a table for <strong>{assignTable.customerName}</strong> ({assignTable.numberOfGuests} guests) on {formatDate(assignTable.date)}.
                Confirming a table will also confirm this reservation.
              </p>
              <div className="form-group">
                <label htmlFor="assign-table">Table Number</label>
                <input
                  id="assign-table"
                  className="input"
                  type="number"
                  min="1"
                  value={tableNum}
                  onChange={(e) => setTableNum(e.target.value)}
                  placeholder="e.g. 5"
                />
              </div>
              <div className="confirm-actions">
                <button type="button" className="btn btn-outline" onClick={() => setAssignTable(null)}>Cancel</button>
                <button type="button" className="btn btn-primary" onClick={saveTable} disabled={busy}>
                  {busy ? 'Saving…' : 'Assign & Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Delete reservation?"
        message={`Delete the reservation for ${deleting?.customerName}? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        loading={busy}
      />
    </div>
  );
}
