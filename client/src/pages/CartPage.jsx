import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Store } from 'lucide-react';
import { useCart } from '../context/useCart';
import EmptyState from '../components/EmptyState';
import { formatCurrency, imageUrl } from '../utils/helpers';
import { toast } from 'react-toastify';

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, tax, totalItems, DELIVERY_FEE } = useCart();
  const navigate = useNavigate();

  const handleRemove = (id, name) => {
    removeItem(id);
    toast.info(`${name} removed from cart.`);
  };

  if (items.length === 0) {
    return (
      <div className="page">
        <div className="page-hero">
          <div className="container">
            <h1>Your Cart</h1>
            <p>Nothing on your table yet.</p>
          </div>
        </div>
        <div className="container">
          <EmptyState
            title="Your cart is empty"
            message="Browse the menu and add some dishes you love."
            action={
              <Link to="/menu" className="btn btn-primary">
                <Store size={17} /> Browse Menu
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page page-cart">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">Almost ready to eat</span>
          <h1>Your Cart</h1>
          <p>{totalItems} item{totalItems > 1 ? 's' : ''} in your order.</p>
        </div>
      </div>

      <div className="container cart-grid">
        <div className="cart-items">
          {items.map((item) => (
            <div key={item.menuItem} className="cart-item">
              <img src={imageUrl(item.image)} alt={item.name} />
              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <span className="cart-item-price">{formatCurrency(item.price)} each</span>
              </div>
              <div className="qty-control">
                <button type="button" className="icon-btn" onClick={() => updateQuantity(item.menuItem, item.quantity - 1)}>
                  <Minus size={15} />
                </button>
                <span>{item.quantity}</span>
                <button type="button" className="icon-btn" onClick={() => updateQuantity(item.menuItem, item.quantity + 1)}>
                  <Plus size={15} />
                </button>
              </div>
              <span className="cart-item-subtotal">{formatCurrency(item.price * item.quantity)}</span>
              <button type="button" className="icon-btn icon-btn-danger" onClick={() => handleRemove(item.menuItem, item.name)} aria-label="Remove item">
                <Trash2 size={17} />
              </button>
            </div>
          ))}

          <div className="cart-actions">
            <Link to="/menu" className="btn btn-outline">Continue Browsing</Link>
            <button type="button" className="btn btn-ghost" onClick={() => { items.forEach((i) => removeItem(i.menuItem)); toast.info('Cart cleared.'); }}>
              Clear Cart
            </button>
          </div>
        </div>

        <aside className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal ({totalItems} items)</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Tax (8%)</span>
            <span>{formatCurrency(tax)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery (if applicable)</span>
            <span>{formatCurrency(DELIVERY_FEE)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatCurrency(subtotal + tax)}</span>
          </div>
          <small className="summary-note">Delivery fee applied at checkout if you choose delivery.</small>
          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout <ArrowRight size={17} />
          </button>
          <Link to="/menu" className="btn btn-outline btn-block">
            <ShoppingBag size={16} /> Add More Items
          </Link>
        </aside>
      </div>
    </div>
  );
}
