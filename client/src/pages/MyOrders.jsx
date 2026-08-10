import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageOpen, Eye } from 'lucide-react';
import { getMyOrders } from '../services/orderService';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency } from '../utils/helpers';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then(({ data }) => setOrders(data.orders))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><Spinner text="Loading your orders…" /></div>;

  return (
    <div className="page page-my-orders">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">Your table history</span>
          <h1>My Orders</h1>
          <p>Track the status of every order you've placed.</p>
        </div>
      </div>

      <div className="container">
        {orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            message="When you place an order it will appear here."
            action={<Link to="/menu" className="btn btn-primary">Browse the Menu</Link>}
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Type</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td><strong>{order.orderNumber}</strong></td>
                    <td>{formatDateTime(order.createdAt)}</td>
                    <td>{order.items.reduce((s, i) => s + i.quantity, 0)} item(s)</td>
                    <td>{order.orderType}</td>
                    <td><strong>{formatCurrency(order.totalAmount)}</strong></td>
                    <td><StatusBadge status={order.paymentStatus} /></td>
                    <td><StatusBadge status={order.orderStatus} /></td>
                    <td>
                      <Link to={`/my-orders/${order._id}`} className="btn btn-ghost btn-sm">
                        <Eye size={15} /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
