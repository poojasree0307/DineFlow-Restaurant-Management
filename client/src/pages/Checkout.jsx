import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Banknote, ShoppingBag, Truck, Store, UtensilsCrossed, Loader2 } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { useCart } from '../context/useCart';
import { createOrder } from '../services/orderService';
import EmptyState from '../components/EmptyState';
import { formatCurrency, imageUrl, getErrorMessage } from '../utils/helpers';
import { ORDER_TYPES, PAYMENT_METHODS } from '../utils/constants';
import { toast } from 'react-toastify';

const ORDER_TYPE_ICONS = { 'Dine In': UtensilsCrossed, Takeaway: Store, Delivery: Truck };

export default function Checkout() {
  const { user } = useContext(AuthContext);
  const { items, subtotal, tax, totalItems, grandTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState('Dine In');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [address, setAddress] = useState({ street: '', city: '', postalCode: '' });
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [mockResult, setMockResult] = useState(null);

  if (items.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState
            title="Nothing to check out"
            message="Your cart is empty."
            action={<Link to="/menu" className="btn btn-primary">Browse Menu</Link>}
          />
        </div>
      </div>
    );
  }

  const validate = () => {
    const next = {};
    if (orderType === 'Delivery') {
      if (!address.street.trim()) next.street = 'Street address is required.';
      if (!address.city.trim()) next.city = 'City is required.';
      if (!/^[\w\s\-]{3,10}$/.test(address.postalCode.trim())) next.postalCode = 'Valid postal code is required.';
    }
    if (paymentMethod === 'Mock Card Payment') {
      if (!/^[\d\s]{13,19}$/.test(card.number.trim())) next.cardNumber = 'Valid card number is required.';
      if (!/^\d{2}\/\d{2}$/.test(card.expiry.trim())) next.cardExpiry = 'Use MM/YY format.';
      if (!/^\d{3,4}$/.test(card.cvc.trim())) next.cardCvc = '3 or 4 digits.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const simulatePayment = () =>
    new Promise((resolve) => {
      // Deterministic-ish mock: card ending in "1" fails, anything else succeeds
      const clean = card.number.replace(/\s/g, '');
      const fails = clean.length > 0 && clean.endsWith('1');
      setTimeout(() => resolve(fails ? 'failed' : 'success'), 1400);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setMockResult(null);

    try {
      if (paymentMethod === 'Mock Card Payment') {
        const result = await simulatePayment();
        if (result === 'failed') {
          setMockResult('failed');
          toast.error('Mock payment failed. Card ending in "1" is rejected for testing.');
          setLoading(false);
          return;
        }
      }

      const payload = {
        items: items.map((i) => ({ menuItem: i.menuItem, quantity: i.quantity })),
        orderType,
        paymentMethod,
        deliveryAddress:
          orderType === 'Delivery'
            ? address
            : { street: '', city: '', postalCode: '' },
      };

      const { data } = await createOrder(payload);
      clearCart();
      toast.success(data.message || 'Order placed successfully!');
      navigate(`/order-success/${data.order._id}`, { state: { order: data.order } });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not place the order.'));
    } finally {
      setLoading(false);
    }
  };

  const total = grandTotal(orderType);

  return (
    <div className="page page-checkout">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">Secure checkout</span>
          <h1>Checkout</h1>
          <p>Almost there — confirm your details and place the order.</p>
        </div>
      </div>

      <div className="container checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          {/* Customer info */}
          <section className="checkout-section">
            <h3>Customer Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input className="input" value={user?.name || ''} readOnly disabled />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input className="input" value={user?.email || ''} readOnly disabled />
              </div>
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="input" value={user?.phone || ''} readOnly disabled />
            </div>
          </section>

          {/* Order type */}
          <section className="checkout-section">
            <h3>Order Type</h3>
            <div className="option-grid">
              {ORDER_TYPES.map((type) => {
                const Icon = ORDER_TYPE_ICONS[type];
                return (
                  <button
                    key={type}
                    type="button"
                    className={`option-card ${orderType === type ? 'selected' : ''}`}
                    onClick={() => setOrderType(type)}
                  >
                    <Icon size={22} />
                    <span>{type}</span>
                    {type === 'Delivery' && <small>+{formatCurrency(4.99)}</small>}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Delivery address */}
          {orderType === 'Delivery' && (
            <section className="checkout-section">
              <h3>Delivery Address</h3>
              <div className="form-group">
                <label htmlFor="co-street">Street Address</label>
                <input
                  id="co-street"
                  className="input"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  placeholder="123 Example Street"
                />
                {errors.street && <span className="field-error">{errors.street}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="co-city">City</label>
                  <input
                    id="co-city"
                    className="input"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    placeholder="London"
                  />
                  {errors.city && <span className="field-error">{errors.city}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="co-postal">Postal Code</label>
                  <input
                    id="co-postal"
                    className="input"
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    placeholder="SW1A 1AA"
                  />
                  {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
                </div>
              </div>
            </section>
          )}

          {/* Payment */}
          <section className="checkout-section">
            <h3>Payment Method</h3>
            <div className="option-grid">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method === 'Mock Card Payment' ? CreditCard : Banknote;
                return (
                  <button
                    key={method}
                    type="button"
                    className={`option-card ${paymentMethod === method ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod(method)}
                  >
                    <Icon size={22} />
                    <span>{method}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'Mock Card Payment' && (
              <div className="mock-card">
                <p className="mock-card-note">
                  <CreditCard size={15} /> Demo only — no real payment is processed.
                  Use any card number <strong>not ending in “1”</strong> to succeed; ending in “1” simulates a failed payment.
                </p>
                <div className="form-group">
                  <label htmlFor="co-card">Card Number</label>
                  <input
                    id="co-card"
                    className="input"
                    placeholder="4242 4242 4242 4242"
                    value={card.number}
                    onChange={(e) => setCard({ ...card, number: e.target.value })}
                  />
                  {errors.cardNumber && <span className="field-error">{errors.cardNumber}</span>}
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="co-expiry">Expiry (MM/YY)</label>
                    <input
                      id="co-expiry"
                      className="input"
                      placeholder="12/28"
                      value={card.expiry}
                      onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                    />
                    {errors.cardExpiry && <span className="field-error">{errors.cardExpiry}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="co-cvc">CVC</label>
                    <input
                      id="co-cvc"
                      className="input"
                      placeholder="123"
                      value={card.cvc}
                      onChange={(e) => setCard({ ...card, cvc: e.target.value })}
                    />
                    {errors.cardCvc && <span className="field-error">{errors.cardCvc}</span>}
                  </div>
                </div>
              </div>
            )}

            {mockResult === 'failed' && (
              <div className="payment-error">
                Payment was rejected. Card numbers ending in “1” are deliberately declined for demo purposes.
              </div>
            )}
          </section>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? (<><Loader2 size={18} className="spin" /> Placing order…</>) : (<><ShoppingBag size={18} /> Place Order · {formatCurrency(total)}</>)}
          </button>
        </form>

        {/* Summary */}
        <aside className="checkout-summary">
          <h3>Your Order</h3>
          <div className="checkout-summary-items">
            {items.map((item) => (
              <div key={item.menuItem} className="summary-item">
                <img src={imageUrl(item.image)} alt={item.name} />
                <div>
                  <strong>{item.name}</strong>
                  <small>×{item.quantity}</small>
                </div>
                <span>{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="summary-row"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="summary-row"><span>Tax (8%)</span><span>{formatCurrency(tax)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>{orderType === 'Delivery' ? formatCurrency(4.99) : '—'}</span></div>
          <div className="summary-row total"><span>Total</span><span>{formatCurrency(total)}</span></div>
          <Link to="/cart" className="btn btn-outline btn-block">Back to Cart</Link>
        </aside>
      </div>
    </div>
  );
}
