import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';
import { getOrderById } from '../services/orderService';
import Spinner from '../components/Spinner';
import { formatDateTime, formatCurrency, imageUrl } from '../utils/helpers';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrderById(id)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><Spinner text="Confirming your order…" /></div>;

  return (
    <div className="page">
      <div className="container order-success">
        <span className="success-icon"><CheckCircle2 size={52} /></span>
        <h1>Thank You! Order Placed</h1>
        <p className="success-sub">
          Your order has been received. Our kitchen will start preparing it shortly.
        </p>

        {order && (
          <div className="success-card">
            <div className="success-row">
              <span>Order ID</span>
              <strong>{order.orderNumber}</strong>
            </div>
            <div className="success-row">
              <span>Placed at</span>
              <strong>{formatDateTime(order.createdAt)}</strong>
            </div>
            <div className="success-row">
              <span>Order type</span>
              <strong>{order.orderType}</strong>
            </div>
            <div className="success-row">
              <span>Payment</span>
              <strong>{order.paymentMethod} · {order.paymentStatus}</strong>
            </div>
            <div className="success-row">
              <span>Total</span>
              <strong className="success-total">{formatCurrency(order.totalAmount)}</strong>
            </div>
          </div>
        )}

        <div className="success-actions">
          <Link to="/my-orders" className="btn btn-primary">
            <Package size={17} /> Track My Orders
          </Link>
          <Link to="/menu" className="btn btn-outline">Back to Menu</Link>
        </div>
      </div>
    </div>
  );
}
