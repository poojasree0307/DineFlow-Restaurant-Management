import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, Instagram, Facebook, Twitter } from 'lucide-react';
import { toast } from 'react-toastify';
import { SITE } from '../utils/constants';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(form.email)) next.email = 'Valid email is required.';
    if (!form.subject.trim()) next.subject = 'Subject is required.';
    if (form.message.trim().length < 10) next.message = 'Message must be at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    // Simulated contact form submission (no real inbox configured)
    setTimeout(() => {
      setSending(false);
      setSent(true);
      toast.success('Message sent! We will reply within 24 hours.');
      setForm({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSent(false), 5000);
    }, 900);
  };

  return (
    <div className="page page-contact">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">We'd love to hear from you</span>
          <h1>Contact Us</h1>
          <p>Questions, feedback or a private event enquiry — drop us a line.</p>
        </div>
      </div>

      <div className="container contact-grid">
        <div className="contact-info">
          <div className="contact-info-card">
            <span className="contact-icon"><MapPin size={20} /></span>
            <div>
              <h3>Find Us</h3>
              <p>{SITE.address}</p>
            </div>
          </div>
          <div className="contact-info-card">
            <span className="contact-icon"><Phone size={20} /></span>
            <div>
              <h3>Call Us</h3>
              <p>{SITE.phone}</p>
            </div>
          </div>
          <div className="contact-info-card">
            <span className="contact-icon"><Mail size={20} /></span>
            <div>
              <h3>Email</h3>
              <p>{SITE.email}</p>
            </div>
          </div>
          <div className="contact-info-card">
            <span className="contact-icon"><Clock size={20} /></span>
            <div>
              <h3>Opening Hours</h3>
              {SITE.hours.map((h) => (
                <p key={h.day}>
                  <strong>{h.day}:</strong> {h.time}
                </p>
              ))}
            </div>
          </div>

          <div className="contact-map">
            <iframe
              title="DineFlow map placeholder"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-0.1400%2C51.5150%2C-0.1250%2C51.5220&layer=mapnik&marker=51.5185%2C-0.1325"
              loading="lazy"
            />
          </div>

          <div className="contact-social">
            <a href={SITE.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18} /></a>
            <a href={SITE.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={18} /></a>
            <a href={SITE.social.twitter} target="_blank" rel="noreferrer" aria-label="Twitter"><Twitter size={18} /></a>
          </div>
        </div>

        <div className="contact-form-card">
          <h2>Send us a Message</h2>
          <p className="contact-form-sub">We usually reply within one business day.</p>

          {sent && (
            <div className="form-success">
              <CheckCircle2 size={20} /> Message sent successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="c-name">Full Name</label>
                <input
                  id="c-name"
                  className="input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="c-email">Email</label>
                <input
                  id="c-email"
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="c-subject">Subject</label>
              <input
                id="c-subject"
                className="input"
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="What is this about?"
              />
              {errors.subject && <span className="field-error">{errors.subject}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="c-message">Message</label>
              <textarea
                id="c-message"
                className="input"
                rows="6"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us more…"
              />
              {errors.message && <span className="field-error">{errors.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>
              {sending ? 'Sending…' : (<><Send size={17} /> Send Message</>)}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
