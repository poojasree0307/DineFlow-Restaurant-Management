import { Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Spinner from './components/Spinner';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import NotFound from './pages/NotFound';

const Home = lazy(() => import('./pages/Home'));
const MenuPage = lazy(() => import('./pages/MenuPage'));
const FoodDetails = lazy(() => import('./pages/FoodDetails'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const CartPage = lazy(() => import('./pages/CartPage'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const MyOrders = lazy(() => import('./pages/MyOrders'));
const OrderDetails = lazy(() => import('./pages/OrderDetails'));
const MyReservations = lazy(() => import('./pages/MyReservations'));
const ReservationPage = lazy(() => import('./pages/ReservationPage'));
const Profile = lazy(() => import('./pages/Profile'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ManageMenu = lazy(() => import('./pages/admin/ManageMenu'));
const MenuForm = lazy(() => import('./pages/admin/MenuForm'));
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'));
const ManageReservations = lazy(() => import('./pages/admin/ManageReservations'));
const ManageCustomers = lazy(() => import('./pages/admin/ManageCustomers'));
const ActivityPage = lazy(() => import('./pages/admin/Activity'));

const PageLoader = () => (
  <div className="page-loader">
    <Spinner />
  </div>
);

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ScrollToTop />
      <Routes>
        {/* ------------------- Public + Customer (customer layout) ------------------- */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/:id" element={<FoodDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reserve" element={<ReservationPage />} />
          <Route path="/cart" element={<CartPage />} />

          {/* Protected customer routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/my-orders/:id" element={<OrderDetails />} />
            <Route path="/my-reservations" element={<MyReservations />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        {/* ------------------- Admin (protected layout) ------------------- */}
        <Route
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/menu" element={<ManageMenu />} />
          <Route path="/admin/menu/new" element={<MenuForm />} />
          <Route path="/admin/menu/:id/edit" element={<MenuForm />} />
          <Route path="/admin/orders" element={<ManageOrders />} />
          <Route path="/admin/reservations" element={<ManageReservations />} />
          <Route path="/admin/customers" element={<ManageCustomers />} />
          <Route path="/admin/activity" element={<ActivityPage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
