import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Leaf,
  ChefHat,
  Armchair,
  HeartHandshake,
  ArrowRight,
  Star,
  CalendarCheck,
  Sparkles,
  Clock,
} from 'lucide-react';
import { getMenu, getCategories } from '../services/menuService';
import MenuCard from '../components/MenuCard';
import Spinner from '../components/Spinner';
import RatingStars from '../components/RatingStars';
import { REVIEWS, HERO_IMAGES, SITE } from '../utils/constants';
import { formatCurrency, CATEGORIES } from '../utils/helpers';

const CATEGORY_IMAGES = {
  Starters: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=600&q=60',
  'Main Course': 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=60',
  Pasta: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=600&q=60',
  Pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=60',
  Burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=60',
  Desserts: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=600&q=60',
  Beverages: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=600&q=60',
  'Special Offers': 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=600&q=60',
};

const WHY_US = [
  { icon: Leaf, title: 'Fresh Ingredients', text: 'Seasonal produce sourced daily from trusted local farms and markets.' },
  { icon: ChefHat, title: 'Expert Chefs', text: 'A passionate kitchen team crafting dishes with precision and love.' },
  { icon: Armchair, title: 'Cozy Atmosphere', text: 'Soft lighting, warm tones and comfortable seating for every occasion.' },
  { icon: HeartHandshake, title: 'Exceptional Service', text: 'Attentive, friendly staff who make every guest feel at home.' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [special, setSpecial] = useState(null);
  const [categories, setCategories] = useState(CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getMenu({ limit: 8, sort: 'rating' });
        setFeatured(data.items);

        const { data: catData } = await getCategories();
        if (catData.categories?.length) setCategories(catData.categories);

        const { data: offerData } = await getMenu({ category: 'Special Offers', limit: 1, sort: 'rating' });
        setSpecial(offerData.items[0] || null);
      } catch {
        // Quiet failure on home page
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="home">
      {/* ---------------- Hero ---------------- */}
      <section className="hero">
        <div className="hero-backdrop">
          <img src={HERO_IMAGES[0]} alt="Elegant restaurant interior" />
          <div className="hero-overlay" />
        </div>
        <div className="hero-content container">
          <span className="hero-eyebrow">
            <Sparkles size={15} /> Est. 2016 · London
          </span>
          <h1 className="hero-title">
            Dine<em>Flow</em>
          </h1>
          <p className="hero-tagline">{SITE.tagline}</p>
          <p className="hero-sub">
            Modern European dining in a calm, elegant space — from a slow Sunday brunch to a candle-lit anniversary dinner.
          </p>
          <div className="hero-actions">
            <Link to="/menu" className="btn btn-primary btn-lg">
              Browse Menu <ArrowRight size={18} />
            </Link>
            <Link to="/reserve" className="btn btn-light btn-lg">
              <CalendarCheck size={18} /> Reserve a Table
            </Link>
          </div>
        </div>
        <div className="hero-scroll-hint" aria-hidden="true">
          <span>Scroll</span>
        </div>
      </section>

      {/* ---------------- Featured Menu ---------------- */}
      <section className="section container">
        <div className="section-head">
          <span className="section-eyebrow">Taste our best</span>
          <h2 className="section-title">Featured Dishes</h2>
          <p className="section-sub">Hand-picked favourites our guests keep coming back for.</p>
        </div>
        {loading ? (
          <Spinner text="Loading the menu…" />
        ) : (
          <div className="menu-grid">
            {featured.map((item) => (
              <MenuCard key={item._id} item={item} />
            ))}
          </div>
        )}
        <div className="section-center">
          <Link to="/menu" className="btn btn-outline">
            View Full Menu <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ---------------- About teaser ---------------- */}
      <section className="section about-teaser">
        <div className="container about-teaser-grid">
          <div className="about-teaser-media">
            <img
              src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=70"
              alt="Chef plating a dish"
            />
            <div className="about-teaser-card">
              <span className="about-teaser-years">8+</span>
              <p>Years of warm hospitality</p>
            </div>
          </div>
          <div className="about-teaser-text">
            <span className="section-eyebrow">About us</span>
            <h2 className="section-title">A Table for Every Story</h2>
            <p>
              DineFlow began as a small neighbourhood restaurant with one belief: that a meal shared
              around a good table is one of life’s greatest pleasures. Today our kitchen blends classic
              European technique with seasonal British produce — served in a space designed to slow you down.
            </p>
            <ul className="about-teaser-list">
              <li>Seasonal menu, refreshed every month</li>
              <li>Reservations confirmed within minutes</li>
              <li>Delivery & takeaway in full flavour</li>
            </ul>
            <Link to="/about" className="btn btn-primary">
              Our Story <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- Categories ---------------- */}
      <section className="section section-tint">
        <div className="container">
          <div className="section-head">
            <span className="section-eyebrow">Explore</span>
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-sub">From light starters to indulgent desserts.</p>
          </div>
          <div className="category-grid">
            {categories.slice(0, 8).map((cat) => (
              <Link key={cat} to={`/menu?category=${encodeURIComponent(cat)}`} className="category-card">
                <img src={CATEGORY_IMAGES[cat]} alt={cat} loading="lazy" />
                <div className="category-card-overlay" />
                <span className="category-card-label">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Why choose us ---------------- */}
      <section className="section container">
        <div className="section-head">
          <span className="section-eyebrow">The DineFlow Difference</span>
          <h2 className="section-title">Why Choose Us</h2>
          <p className="section-sub">Four small promises we keep every single day.</p>
        </div>
        <div className="why-grid">
          {WHY_US.map((w) => {
            const Icon = w.icon;
            return (
              <div key={w.title} className="why-card">
                <span className="why-icon">
                  <Icon size={24} />
                </span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- Special offer ---------------- */}
      {special && (
        <section className="section section-offer">
          <div className="container offer-grid">
            <div className="offer-media">
              <img src={special.image} alt={special.name} />
              <span className="offer-badge">
                <Sparkles size={14} /> Limited Offer
              </span>
            </div>
            <div className="offer-text">
              <span className="section-eyebrow">Today's Special</span>
              <h2 className="section-title">{special.name}</h2>
              <p className="offer-desc">{special.description}</p>
              <div className="offer-meta">
                <span className="offer-price">{formatCurrency(special.price)}</span>
                <span className="offer-rating">
                  <Star size={15} fill="currentColor" /> {special.rating?.toFixed(1)}
                </span>
                <span className="offer-time">
                  <Clock size={15} /> {special.preparationTime} min
                </span>
              </div>
              <div className="offer-actions">
                <Link to={`/menu/${special._id}`} className="btn btn-light btn-lg">
                  View Dish <ArrowRight size={18} />
                </Link>
                <Link to="/menu" className="offer-link">
                  See all offers
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Reviews ---------------- */}
      <section className="section container">
        <div className="section-head">
          <span className="section-eyebrow">Kind words</span>
          <h2 className="section-title">What Our Guests Say</h2>
          <p className="section-sub">Real reviews from people who left a little happier.</p>
        </div>
        <div className="review-grid">
          {REVIEWS.map((r) => (
            <div key={r.name} className="review-card">
              <RatingStars rating={r.rating} />
              <p className="review-text">“{r.text}”</p>
              <div className="review-author">
                <span className="review-avatar">{r.name.charAt(0)}</span>
                <span>
                  <strong>{r.name}</strong>
                  <small>{r.role}</small>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Reservation CTA ---------------- */}
      <section className="section section-cta">
        <div className="container cta-box">
          <h2>Reserve Your Table Today</h2>
          <p>
            Evenings fill up quickly — book your table in under a minute and we'll have everything ready
            when you arrive.
          </p>
          <Link to="/reserve" className="btn btn-light btn-lg">
            <CalendarCheck size={18} /> Reserve a Table
          </Link>
        </div>
      </section>
    </div>
  );
}
