import { Link } from 'react-router-dom';
import { Leaf, HeartHandshake, Sparkles, Target, Gem, ArrowRight, CalendarCheck } from 'lucide-react';

const VALUES = [
  { icon: Leaf, title: 'Freshness', text: 'We cook with seasonal, locally sourced produce and change our menu with the seasons.' },
  { icon: HeartHandshake, title: 'Hospitality', text: 'Every guest is welcomed like family — service is warm, honest and attentive.' },
  { icon: Sparkles, title: 'Craft', text: 'Classic techniques, small-batch sauces and desserts made in-house every morning.' },
  { icon: Gem, title: 'Elegance', text: 'A calm, refined dining room where the food — and your conversation — stays the star.' },
];

const FEATURES = [
  'Month-rotating seasonal menu',
  'Warm, candle-lit dining room',
  'Private dining for up to 30 guests',
  'Wine pairings curated by our sommelier',
  'Full takeaway & delivery menu',
  'Vegetarian, vegan & gluten-free options',
];

const CHEFS = [
  { name: 'Chef Elena Rossi', role: 'Head Chef', img: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=600&q=60' },
  { name: 'Chef Marcus Osei', role: 'Pastry Chef', img: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=60' },
  { name: 'Chef Amelia Hart', role: 'Sous Chef', img: 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=600&q=60' },
];

export default function About() {
  return (
    <div className="page page-about">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">Our story</span>
          <h1>About DineFlow</h1>
          <p>A small restaurant with a simple mission — make every meal a memory.</p>
        </div>
      </div>

      {/* Story */}
      <section className="section container">
        <div className="about-story-grid">
          <div className="about-story-text">
            <span className="section-eyebrow">Since 2016</span>
            <h2 className="section-title">Our Story</h2>
            <p>
              DineFlow opened its doors in a quiet London side street with eight tables, a wood-fired
              oven and a stubborn belief that good food brings people together. Named after the simple
              idea that a great meal should flow naturally — from kitchen to table, from order to
              doorstep — we've grown slowly and carefully, never faster than the quality of what
              leaves our kitchen.
            </p>
            <p>
              Today we are a team of thirty, serving seasonal European dishes with British produce, in a
              dining room where soft beige, calm lighting and honest flavours let you settle in and stay a
              while.
            </p>
          </div>
          <div className="about-story-media">
            <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=70" alt="Inside DineFlow" />
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="section section-tint">
        <div className="container">
          <div className="mission-box">
            <span className="mission-icon"><Target size={26} /></span>
            <h2>Our Mission</h2>
            <p>
              To create generous, beautifully prepared food served with genuine warmth — so that every guest
              leaves with a story worth telling and a reason to come back.
            </p>
          </div>

          <div className="section-head" style={{ marginTop: 56 }}>
            <span className="section-eyebrow">What we stand for</span>
            <h2 className="section-title">Our Values</h2>
          </div>
          <div className="values-grid">
            {VALUES.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="value-card">
                  <span className="value-icon"><Icon size={22} /></span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chefs */}
      <section className="section container">
        <div className="section-head">
          <span className="section-eyebrow">Meet the kitchen</span>
          <h2 className="section-title">Our Chefs</h2>
          <p className="section-sub">The people behind every plate.</p>
        </div>
        <div className="chef-grid">
          {CHEFS.map((c) => (
            <div key={c.name} className="chef-card">
              <img src={c.img} alt={c.name} />
              <h3>{c.name}</h3>
              <p>{c.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="section section-tint">
        <div className="container features-grid">
          <div className="features-head">
            <span className="section-eyebrow">Why our guests love us</span>
            <h2 className="section-title">The DineFlow Experience</h2>
            <Link to="/reserve" className="btn btn-primary">
              <CalendarCheck size={17} /> Reserve a Table <ArrowRight size={16} />
            </Link>
          </div>
          <ul className="features-list">
            {FEATURES.map((f) => (
              <li key={f}><span className="feature-check">✓</span> {f}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
