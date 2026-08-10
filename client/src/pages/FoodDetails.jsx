import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Leaf,
  Star,
  Minus,
  Plus,
  ShoppingCart,
  CheckCircle2,
  XCircle,
  ChevronLeft,
} from 'lucide-react';
import { getMenuItem, getMenu } from '../services/menuService';
import MenuCard from '../components/MenuCard';
import Spinner from '../components/Spinner';
import RatingStars from '../components/RatingStars';
import { formatCurrency, imageUrl } from '../utils/helpers';
import { useCart } from '../context/useCart';
import { toast } from 'react-toastify';

export default function FoodDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getMenuItem(id)
      .then(({ data }) => {
        setItem(data.item);
        window.scrollTo({ top: 0, behavior: 'instant' });
        return getMenu({ category: data.item.category, limit: 4 });
      })
      .then(({ data }) => setRelated(data.items.filter((i) => i._id !== id).slice(0, 3)))
      .catch((err) => setError(err.response?.data?.message || 'Dish not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = () => {
    if (!item.availability) return;
    addToCart(item, quantity);
    toast.success(`${item.name} added to cart (×${quantity}).`);
  };

  if (loading) {
    return (
      <div className="page">
        <Spinner text="Loading dish…" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="page">
        <div className="container">
          <div className="detail-error">
            <XCircle size={44} />
            <h2>{error || 'Dish not found.'}</h2>
            <Link to="/menu" className="btn btn-primary">Back to Menu</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page-details">
      <div className="container">
        <button type="button" className="btn btn-ghost btn-back" onClick={() => navigate(-1)}>
          <ChevronLeft size={16} /> Back
        </button>

        <div className="detail-grid">
          <div className="detail-media">
            <img src={imageUrl(item.image)} alt={item.name} />
            {!item.availability && <span className="detail-soldout">Currently unavailable</span>}
          </div>

          <div className="detail-info">
            <span className="detail-category">{item.category}</span>
            <h1>{item.name}</h1>
            <div className="detail-rating">
              <RatingStars rating={item.rating} />
              <span>{item.rating > 0 ? `${item.rating.toFixed(1)} / 5` : 'No ratings yet'}</span>
            </div>

            <p className="detail-description">{item.description}</p>

            <div className="detail-meta">
              <span className="meta-chip">
                <Clock size={15} /> {item.preparationTime} min prep
              </span>
              <span className={`meta-chip ${item.availability ? 'chip-ok' : 'chip-no'}`}>
                {item.availability ? (
                  <><CheckCircle2 size={15} /> Available</>
                ) : (
                  <><XCircle size={15} /> Sold out</>
                )}
              </span>
            </div>

            {item.ingredients?.length > 0 && (
              <div className="detail-ingredients">
                <h3><Leaf size={16} /> Ingredients</h3>
                <div className="ingredient-tags">
                  {item.ingredients.map((ing) => (
                    <span key={ing} className="ingredient-tag">{ing}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="detail-price">{formatCurrency(item.price)}</div>

            <div className="detail-buy">
              <div className="qty-control">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!item.availability}
                >
                  <Minus size={16} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  disabled={!item.availability}
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleAdd}
                disabled={!item.availability}
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="detail-related">
            <h2 className="section-title">You may also like</h2>
            <div className="menu-grid">
              {related.map((r) => (
                <MenuCard key={r._id} item={r} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
