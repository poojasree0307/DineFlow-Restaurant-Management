import { useEffect, useState, useCallback } from 'react';
import { Trash2, UserCog } from 'lucide-react';
import { getUsers, updateUser, deleteUser } from '../../services/userService';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatDate, getErrorMessage } from '../../utils/helpers';
import { toast } from 'react-toastify';

export default function ManageCustomers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All');
  const [status, setStatus] = useState('All');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getUsers({
        search: search || undefined,
        role: role === 'All' ? undefined : role,
        status: status === 'All' ? undefined : status,
        page,
        limit: 8,
      });
      setUsers(data.users);
      setPages(data.pages);
      setTotal(data.total);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, role, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setSearch(debouncedSearch), 400);
    return () => clearTimeout(t);
  }, [debouncedSearch]);

  const saveUser = async (u) => {
    setBusy(true);
    try {
      const { data } = await updateUser(u._id, { role: u.role, status: u.status });
      toast.success(`${data.user.name} updated.`);
      setSelected(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update user.'));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteUser(deleting._id);
      toast.success(`User "${deleting.name}" deleted.`);
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete user.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Manage Customers</h1>
          <p>{total} registered user{total !== 1 ? 's' : ''}.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <SearchBar value={debouncedSearch} onChange={setDebouncedSearch} placeholder="Search name, email or phone…" />
        <select className="input input-sm" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="All">All roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
        <select className="input input-sm" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="All">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {loading ? (
        <Spinner text="Loading users…" />
      ) : users.length === 0 ? (
        <EmptyState title="No users found." message="Try adjusting your search or filters." />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Registered</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <span className="user-cell">
                      <span className="user-avatar-sm">{u.name.charAt(0).toUpperCase()}</span>
                      <strong>{u.name}</strong>
                    </span>
                  </td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td><span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-success'}`}>{u.role}</span></td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td><StatusBadge status={u.status} /></td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="icon-btn" title="Edit user" onClick={() => setSelected(u)}>
                        <UserCog size={17} />
                      </button>
                      <button type="button" className="icon-btn icon-btn-danger" title="Delete user" onClick={() => setDeleting(u)}>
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

      <Modal open={!!selected} title={selected ? `Edit ${selected.name}` : ''} onClose={() => setSelected(null)}>
        {selected && (
          <div className="modal-form">
            <div className="modal-form-row">
              <span>Role</span>
              <select className="input" value={selected.role} onChange={(e) => setSelected({ ...selected, role: e.target.value })}>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="modal-form-row">
              <span>Status</span>
              <select className="input" value={selected.status} onChange={(e) => setSelected({ ...selected, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <p className="modal-text">
              Email: <strong>{selected.email}</strong> · Phone: <strong>{selected.phone}</strong> · Joined {formatDate(selected.createdAt)}
            </p>
            <div className="confirm-actions">
              <button type="button" className="btn btn-outline" onClick={() => setSelected(null)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={() => saveUser(selected)} disabled={busy}>
                {busy ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete user?"
        message={`Permanently delete ${deleting?.name} (${deleting?.email})? Their orders and reservations will remain in history.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        loading={busy}
      />
    </div>
  );
}
