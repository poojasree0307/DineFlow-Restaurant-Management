import { useContext, useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingCart, User, LogOut, UtensilsCrossed } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import CartContext from '../context/CartContext';
import { NAV_LINKS } from '../utils/constants';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { totalItems } = useContext(CartContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-inner container">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-icon">
            <UtensilsCrossed size={18} />
          </span>
          <span className="brand-text">
            LAVENDER <em>TABLE</em>
          </span>
        </Link>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <NavLink to="/admin" className="nav-link admin-link" onClick={() => setOpen(false)}>
              Dashboard
            </NavLink>
          )}

          <div className="nav-actions-mobile">
            {user ? (
              <>
                <NavLink to="/profile" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>
                  <User size={16} /> Profile
                </NavLink>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>
                  Login
                </NavLink>
                <NavLink to="/register" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>
                  Register
                </NavLink>
              </>
            )}
          </div>
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-link" aria-label="Cart">
            <ShoppingCart size={20} />
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </Link>

          {user ? (
            <div className="nav-user">
              <Link to="/profile" className="avatar" title={user.name}>
                {user.name.charAt(0).toUpperCase()}
              </Link>
              <button type="button" className="icon-btn" onClick={handleLogout} title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              Login
            </Link>
          )}

          <button type="button" className="hamburger" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
}
