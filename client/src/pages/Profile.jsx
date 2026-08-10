import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserRound, Mail, Phone, CalendarDays, ShoppingBag, KeyRound, Check } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { updateProfile as updateProfileApi, changePassword } from '../services/authService';
import { formatDate, getErrorMessage } from '../utils/helpers';
import { toast } from 'react-toastify';

export default function Profile() {
  const { user, updateUser } = useContext(AuthContext);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);

  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [changing, setChanging] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      const { data } = await updateProfileApi(profile);
      updateUser(data.user);
      toast.success(data.message || 'Profile updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    const next = {};
    if (!pwd.currentPassword) next.currentPassword = 'Current password is required.';
    if (pwd.newPassword.length < 6) next.newPassword = 'At least 6 characters.';
    if (pwd.confirmPassword !== pwd.newPassword) next.confirmPassword = 'Passwords do not match.';
    setPwdErrors(next);
    if (Object.keys(next).length) return;

    setChanging(true);
    try {
      const { data } = await changePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      toast.success(data.message || 'Password changed.');
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not change password.'));
    } finally {
      setChanging(false);
    }
  };

  return (
    <div className="page page-profile">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">Your account</span>
          <h1>My Profile</h1>
          <p>Manage your personal details and password.</p>
        </div>
      </div>

      <div className="container profile-grid">
        <div className="profile-side">
          <div className="profile-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
          <h2>{user?.name}</h2>
          <span className={`badge ${user?.role === 'admin' ? 'badge-primary' : 'badge-success'}`}>
            {user?.role}
          </span>

          <ul className="profile-meta">
            <li><Mail size={16} /> {user?.email}</li>
            <li><Phone size={16} /> {user?.phone || '—'}</li>
            <li><CalendarDays size={16} /> Joined {formatDate(user?.createdAt)}</li>
          </ul>

          <Link to="/my-orders" className="btn btn-outline btn-block">
            <ShoppingBag size={16} /> My Orders
          </Link>
          <Link to="/my-reservations" className="btn btn-outline btn-block">
            <CalendarDays size={16} /> My Reservations
          </Link>
        </div>

        <div className="profile-main">
          <section className="card-block">
            <h3><UserRound size={18} /> Personal Information</h3>
            <form onSubmit={saveProfile}>
              <div className="form-row">
                <div className="form-group">
                  <label>Email <span className="muted">(cannot change)</span></label>
                  <input className="input" value={user?.email || ''} readOnly disabled />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="p-name">Full Name</label>
                  <input
                    id="p-name"
                    className="input"
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="p-phone">Phone Number</label>
                  <input
                    id="p-phone"
                    className="input"
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : (<><Check size={16} /> Save Changes</>)}
              </button>
            </form>
          </section>

          <section className="card-block">
            <h3><KeyRound size={18} /> Change Password</h3>
            <form onSubmit={submitPassword}>
              <div className="form-group">
                <label htmlFor="pw-current">Current Password</label>
                <input
                  id="pw-current"
                  className="input"
                  type="password"
                  autoComplete="current-password"
                  value={pwd.currentPassword}
                  onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
                />
                {pwdErrors.currentPassword && <span className="field-error">{pwdErrors.currentPassword}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="pw-new">New Password</label>
                  <input
                    id="pw-new"
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    value={pwd.newPassword}
                    onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
                  />
                  {pwdErrors.newPassword && <span className="field-error">{pwdErrors.newPassword}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="pw-confirm">Confirm New Password</label>
                  <input
                    id="pw-confirm"
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    value={pwd.confirmPassword}
                    onChange={(e) => setPwd({ ...pwd, confirmPassword: e.target.value })}
                  />
                  {pwdErrors.confirmPassword && <span className="field-error">{pwdErrors.confirmPassword}</span>}
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={changing}>
                {changing ? 'Changing…' : 'Update Password'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
