import { Link } from 'react-router-dom';
import { Star, Plus } from 'lucide-react';
import { useContext } from 'react';
import CartContext from '../context/CartContext';
import { formatCurrency, imageUrl } from '../utils/helpers';
import { toast } from 'react-toastify';

export default function MenuCard({ item }) {
  const { addToCart } = useContext(CartContext);

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart(item, 1);
    toast.success(`${item.name} added to cart.`);
  };

  return (
    <Link to={`/menu/${item._id}`} className="menu-card">
      <div className="menu-card-media">
        <img src={imageUrl(item.image)} alt={item.name} loading="lazy" />
        {!item.availability && (
          <span className="menu-card-soldout">Unavailable</span>
        )}
        {item.category === 'Special Offers' && (
          <span className="menu-card-tag">Offer</span>
        )}
      </div>

      <div className="menu-card-body">
        <div className="menu-card-top">
          <span className="menu-card-category">{item.category}</span>
          {item.rating > 0 && (
            <span className="menu-card-rating">
              <Star size={13} fill="currentColor" /> {item.rating.toFixed(1)}
            </span>
          )}
        </div>
        <h3 className="menu-card-title">{item.name}</h3>
        <p className="menu-card-desc">{item.description}</p>
        <div className="menu-card-bottom">
          <span className="menu-card-price">{formatCurrency(item.price)}</span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!item.availability}
            onClick={handleAdd}
          >
            <Plus size={16} /> Add
          </button>
        </div>
      </div>
    </Link>
  );
}
