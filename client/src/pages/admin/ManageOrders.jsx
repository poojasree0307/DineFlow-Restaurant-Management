import { useEffect, useState, useCallback } from 'react';
import { Eye, Trash2 } from 'lucide-react';
import { getAllOrders, updateOrderStatus, deleteOrder } from '../../services/orderService';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatDateTime, formatCurrency, imageUrl, getErrorMessage } from '../../utils/helpers';
import { ORDER_STATUSES, PAYMENT_STATUSES, ORDER_TYPES } from '../../utils/constants';
import { toast } from 'react-toastify';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [orderStatus, setOrderStatus] = useState('All');
  const [paymentStatus, setPaymentStatus] = useState('All');
  const [orderType, setOrderType] = useState('All');
  const [selected, setSelected] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getAllOrders({
        search: search || undefined,
        orderStatus: orderStatus === 'All' ? undefined : orderStatus,
        paymentStatus: paymentStatus === 'All' ? undefined : paymentStatus,
        orderType: orderType === 'All' ? undefined : orderType,
        page,
        limit: 8,
      });
      setOrders(data.orders);
      setPages(data.pages);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [search, orderStatus, paymentStatus, orderType, page]);

  useEffect(() => {
    load();
  }, [load]);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setSearch(debouncedSearch), 400);
    return () => clearTimeout(t);
  }, [debouncedSearch]);

  const changeStatus = async (order, key, value) => {
    setStatusLoading(true);
    try {
      const { data } = await updateOrderStatus(order._id, { [key]: value });
      setSelected(data.order);
      toast.success(`Order ${order.orderNumber} updated to "${value}".`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update order.'));
    } finally {
      setStatusLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteOrder(deleting._id);
      toast.success(`Order ${deleting.orderNumber} deleted.`);
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete order.'));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Manage Orders</h1>
          <p>Update statuses and review every order.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <SearchBar value={debouncedSearch} onChange={setDebouncedSearch} placeholder="Search order ID or customer…" />
        <select className="input input-sm" value={orderStatus} onChange={(e) => { setOrderStatus(e.target.value); setPage(1); }}>
          <option value="All">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input input-sm" value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }}>
          <option value="All">Any payment</option>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input input-sm" value={orderType} onChange={(e) => { setOrderType(e.target.value); setPage(1); }}>
          <option value="All">Any type</option>
          {ORDER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {loading ? (
        <Spinner text="Loading orders…" />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders found." message="Try adjusting your search or filters." />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Type</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td><strong>{order.orderNumber}</strong></td>
                  <td>{order.user?.name || 'Guest'}</td>
                  <td>{formatDateTime(order.createdAt)}</td>
                  <td>{order.orderType}</td>
                  <td><strong>{formatCurrency(order.totalAmount)}</strong></td>
                  <td>
                    <StatusBadge status={order.paymentStatus} />
                    <div className="table-cell-sub">{order.paymentMethod}</div>
                  </td>
                  <td>
                    <select
                      className="input input-sm status-select"
                      value={order.orderStatus}
                      onChange={(e) => changeStatus(order, 'orderStatus', e.target.value)}
                      disabled={statusLoading}
                    >
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="icon-btn" title="View" onClick={() => setSelected(order)}><Eye size={17} /></button>
                      <button type="button" className="icon-btn icon-btn-danger" title="Delete" onClick={() => setDeleting(order)}><Trash2 size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pages={pages} onPageChange={setPage} />

      {/* Order detail modal */}
      <Modal open={!!selected} title={selected ? `Order ${selected.orderNumber}` : ''} onClose={() => setSelected(null)} size="lg">
        {selected && (
          <div className="order-modal">
            <div className="order-modal-head">
              <div>
                <p><strong>Customer:</strong> {selected.user?.name || 'Guest'} · {selected.user?.email || '—'}</p>
                <p><strong>Placed:</strong> {formatDateTime(selected.createdAt)}</p>
                <p><strong>Type:</strong> {selected.orderType} · <strong>Payment:</strong> {selected.paymentMethod}</p>
              </div>
              <div className="order-modal-status">
                <span>Order status</span>
                <select className="input input-sm" value={selected.orderStatus} onChange={(e) => changeStatus(selected, 'orderStatus', e.target.value)} disabled={statusLoading}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <span>Payment status</span>
                <select className="input input-sm" value={selected.paymentStatus} onChange={(e) => changeStatus(selected, 'paymentStatus', e.target.value)} disabled={statusLoading}>
                  {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {selected.orderType === 'Delivery' && (
              <p className="order-modal-address">
                <strong>Deliver to:</strong> {selected.deliveryAddress.street}, {selected.deliveryAddress.city} {selected.deliveryAddress.postalCode}
              </p>
            )}

            <table className="data-table compact">
              <thead>
                <tr><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {selected.items.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      <span className="modal-item">
                        <img src={imageUrl(item.image)} alt={item.name} />
                        {item.name}
                      </span>
                    </td>
                    <td>×{item.quantity}</td>
                    <td>{formatCurrency(item.price)}</td>
                    <td>{formatCurrency(item.price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="order-modal-total">
              <strong>Total: {formatCurrency(selected.totalAmount)}</strong>
              <StatusBadge status={selected.paymentStatus} />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete order?"
        message={`Permanently delete order ${deleting?.orderNumber}? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        loading={deleteBusy}
      />
    </div>
  );
}
