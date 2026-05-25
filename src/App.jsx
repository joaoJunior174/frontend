import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AdminLayout from './layout/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import CatalogsPage from './pages/CatalogsPage';
import AllProductsPage from './pages/AllProductsPage';
import CatalogProductsPage from './pages/CatalogProductsPage';
import SecurityPage from './pages/SecurityPage';
import QuestionsPage from './pages/QuestionsPage';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:orderId" element={<OrderDetailPage />} />
        <Route path="catalogs" element={<CatalogsPage />} />
        <Route path="catalogs/:catalogId/products" element={<CatalogProductsPage />} />
        <Route path="products" element={<AllProductsPage />} />
        <Route path="security" element={<SecurityPage />} />
        <Route path="questions" element={<QuestionsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
