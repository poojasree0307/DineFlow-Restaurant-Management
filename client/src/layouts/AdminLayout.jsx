import { useState, useContext } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  CalendarDays,
  Users,
  Activity,
  Menu,
  X,
  LogOut,
  Home,
  ChevronRight,
} from 'lucide-react';
import AuthContext from '../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
  { label: 'Menu', to: '/admin/menu', icon: UtensilsCrossed },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  { label: 'Reservations', to: '/admin/reservations', icon: CalendarDays },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Activity', to: '/admin/activity', icon: Activity },
];

export default function AdminLayout() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`admin-shell ${sidebarOpen ? 'sidebar-open' : ''}`}>
      {/* Sidebar overlay for mobile */}
      <div className="admin-overlay" onClick={() => setSidebarOpen(false)} />

      <aside className="admin-sidebar">
        <div className="admin-sidebar-head">
          <Link to="/" className="brand" onClick={() => setSidebarOpen(false)}>
            <span className="brand-icon">
              <UtensilsCrossed size={18} />
            </span>
            <span className="brand-text">
              Dine<em>Flow</em>
            </span>
          </Link>
          <span className="admin-role-badge">Admin Panel</span>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin'}
                className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="admin-nav-divider" />

          <NavLink to="/" className="admin-nav-link" onClick={() => setSidebarOpen(false)}>
            <Home size={19} />
            <span>View Website</span>
          </NavLink>
          <button type="button" className="admin-nav-link admin-nav-logout" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </nav>

        <div className="admin-sidebar-foot">
          <div className="admin-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</div>
          <div className="admin-foot-text">
            <strong>{user?.name}</strong>
            <small>{user?.email}</small>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <button type="button" className="icon-btn admin-hamburger" onClick={() => setSidebarOpen(true)}>
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <h2 className="admin-topbar-title">DineFlow Management</h2>
          <ChevronRight className="admin-topbar-chevron" size={18} />
        </div>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
