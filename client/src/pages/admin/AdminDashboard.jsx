
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UtensilsCrossed,
  ShoppingBag,
  Wallet,
  CalendarDays,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  getDashboard,
  getRecentOrders,
} from '../../services/adminService';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import {
  formatCurrency,
  formatDateTime,
} from '../../utils/helpers';

const PIE_COLORS = [
  '#786582',
  '#9B8AA6',
  '#C9BBD3',
  '#E8DFEA',
  '#D9A7B0',
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [d, o] = await Promise.all([
          getDashboard(),
          getRecentOrders(),
        ]);

        setData(d.data);
        setRecentOrders(o.data.orders);
      } catch {
        setError('Could not load dashboard. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="admin-loading">
        <Spinner text="Loading dashboard..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="admin-loading">
        <p>{error || 'Dashboard unavailable.'}</p>
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Customers',
      value: data.stats.totalCustomers,
      icon: Users,
      tone: 'lavender',
    },
    {
      label: 'Total Menu Items',
      value: data.stats.totalMenuItems,
      icon: UtensilsCrossed,
      tone: 'beige',
    },
    {
      label: 'Total Orders',
      value: data.stats.totalOrders,
      icon: ShoppingBag,
      tone: 'rose',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(data.stats.totalRevenue),
      icon: Wallet,
      tone: 'sage',
    },
    {
      label: "Today's Reservations",
      value: data.stats.todaysReservations,
      icon: CalendarDays,
      tone: 'mauve',
    },
  ];

  const revenueData = data.charts.revenueByDay.map((d) => ({
    day: new Date(`${d._id}T00:00:00`).toLocaleDateString(
      'en-GB',
      { weekday: 'short' }
    ),
    revenue: d.total,
    orders: d.count,
  }));

  const orderStatusData = data.charts.orderByStatus.map((s) => ({
    name: s._id,
    value: s.count,
  }));

  const reservationData = data.charts.reservationByDay.map((d) => ({
    day: new Date(`${d._id}T00:00:00`).toLocaleDateString(
      'en-GB',
      { weekday: 'short' }
    ),
    reservations: d.count,
  }));

  return (
    <div className="admin-dashboard">
      <div className="admin-page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back — here's what's happening at DineFlow today.</p>
        </div>

        <Link to="/admin/menu/new" className="btn btn-primary">
          + Add Menu Item
        </Link>
      </div>

      {/* Dashboard statistics */}
      <div className="stat-grid">
        {stats.map((s) => {
          const Icon = s.icon;

          return (
            <div
              key={s.label}
              className={`stat-card stat-${s.tone}`}
            >
              <span className="stat-icon">
                <Icon size={22} />
              </span>

              <div>
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dashboard charts */}
      <div className="chart-grid">

        {/* Revenue overview */}
        <div className="card-block">
          <h3>Revenue Overview (last 7 days)</h3>

          <ResponsiveContainer width="100%" height={260}>
            <AreaChart
              data={revenueData}
              margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="revGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#9B8AA6"
                    stopOpacity={0.5}
                  />
                  <stop
                    offset="100%"
                    stopColor="#9B8AA6"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E8DFEA"
              />

              <XAxis
                dataKey="day"
                tick={{ fill: '#6F686D', fontSize: 12 }}
              />

              <YAxis
                tick={{ fill: '#6F686D', fontSize: 12 }}
              />

              <Tooltip formatter={(v) => formatCurrency(v)} />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#786582"
                fill="url(#revGrad)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Orders overview */}
        <div className="card-block">
          <h3>Orders Overview</h3>

          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={orderStatusData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
              >
                {orderStatusData.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={PIE_COLORS[idx % PIE_COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Reservation overview */}
        <div className="card-block chart-full">
          <h3>Reservation Overview (last 7 days)</h3>

          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={reservationData}
              margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E8DFEA"
              />

              <XAxis
                dataKey="day"
                tick={{ fill: '#6F686D', fontSize: 12 }}
              />

              <YAxis
                tick={{ fill: '#6F686D', fontSize: 12 }}
                allowDecimals={false}
              />

              <Tooltip />

              <Bar
                dataKey="reservations"
                fill="#C9BBD3"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders - Full Width */}
      <div
        className="dashboard-bottom"
        style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}
      >
        <div className="card-block">
          <div className="card-block-head">
            <h3>Recent Orders</h3>

            <Link
              to="/admin/orders"
              className="btn btn-ghost btn-sm"
            >
              View All <ArrowRight size={15} />
            </Link>
          </div>

          <div className="table-responsive">
            <table className="data-table compact">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <strong>{order.orderNumber}</strong>
                    </td>

                    <td>{order.user?.name || 'Guest'}</td>
                    <td>{formatDateTime(order.createdAt)}</td>
                    <td>{order.orderType}</td>
                    <td>{formatCurrency(order.totalAmount)}</td>

                    <td>
                      <StatusBadge status={order.paymentStatus} />
                    </td>

                    <td>
                      <StatusBadge status={order.orderStatus} />
                    </td>
                  </tr>
                ))}

                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="table-empty">
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
