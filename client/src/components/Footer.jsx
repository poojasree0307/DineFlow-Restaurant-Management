import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Instagram, Facebook, Twitter, UtensilsCrossed } from 'lucide-react';
import { SITE } from '../utils/constants';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <span className="brand-icon">
              <UtensilsCrossed size={18} />
            </span>
            <span className="brand-text">
              LAVENDER <em>TABLE</em>
            </span>
          </Link>
          <p className="footer-tagline">
            {SITE.tagline}
            <br />
            Warm food, calm evenings, honest hospitality.
          </p>
          <div className="social-links">
            <a href={SITE.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram size={18} />
            </a>
            <a href={SITE.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
              <Facebook size={18} />
            </a>
            <a href={SITE.social.twitter} target="_blank" rel="noreferrer" aria-label="Twitter">
              <Twitter size={18} />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/reserve">Reserve a Table</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <ul className="footer-contact">
            <li><MapPin size={16} /> {SITE.address}</li>
            <li><Phone size={16} /> {SITE.phone}</li>
            <li><Mail size={16} /> {SITE.email}</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Opening Hours</h4>
          <ul className="footer-hours">
            {SITE.hours.map((h) => (
              <li key={h.day}>
                <Clock size={16} />
                <span>
                  <strong>{h.day}</strong>
                  <small>{h.time}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {new Date().getFullYear()} DineFlow. All rights reserved.</p>
          <p>
            <Link to="/menu">Order Online</Link> · <Link to="/reserve">Reserve</Link> ·{' '}
            <Link to="/admin">Admin</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
