import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Truck, Store, UtensilsCrossed, CreditCard, Banknote } from 'lucide-react';
import { getOrderById } from '../services/orderService';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency, imageUrl } from '../utils/helpers';

const TYPE_ICONS = { 'Dine In': UtensilsCrossed, Takeaway: Store, Delivery: Truck };

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrderById(id)
      .then(({ data }) => setOrder(data.order))
      .catch((err) => setError(err.response?.data?.message || 'Order not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><Spinner text="Loading order…" /></div>;

  if (error || !order) {
    return (
      <div className="page">
        <div className="container detail-error">
          <h2>{error || 'Order not found.'}</h2>
          <Link to="/my-orders" className="btn btn-primary">Back to My Orders</Link>
        </div>
      </div>
    );
  }

  const TypeIcon = TYPE_ICONS[order.orderType] || Store;
  const PayIcon = order.paymentMethod === 'Mock Card Payment' ? CreditCard : Banknote;

  return (
    <div className="page page-order-details">
      <div className="container">
        <button type="button" className="btn btn-ghost btn-back" onClick={() => window.history.back()}>
          <ChevronLeft size={16} /> Back
        </button>

        <div className="order-details-head">
          <div>
            <span className="section-eyebrow">Order</span>
            <h1>{order.orderNumber}</h1>
            <p>{formatDateTime(order.createdAt)}</p>
          </div>
          <StatusBadge status={order.orderStatus} />
        </div>

        <div className="order-details-grid">
          <div className="card-block">
            <h3>Items</h3>
            <div className="order-details-items">
              {order.items.map((item, idx) => (
                <div key={idx} className="order-detail-item">
                  <img src={imageUrl(item.image)} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <small>×{item.quantity}</small>
                  </div>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="summary-row total"><span>Total</span><span>{formatCurrency(order.totalAmount)}</span></div>
          </div>

          <div>
            <div className="card-block">
              <h3>Order Details</h3>
              <div className="details-list">
                <div><span>Order type</span><strong><TypeIcon size={16} /> {order.orderType}</strong></div>
                <div><span>Payment method</span><strong><PayIcon size={16} /> {order.paymentMethod}</strong></div>
                <div><span>Payment status</span><StatusBadge status={order.paymentStatus} /></div>
                <div><span>Order status</span><StatusBadge status={order.orderStatus} /></div>
              </div>
            </div>

            {order.orderType === 'Delivery' && (
              <div className="card-block">
                <h3>Delivery Address</h3>
                <p>
                  {order.deliveryAddress.street}<br />
                  {order.deliveryAddress.city} {order.deliveryAddress.postalCode}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
