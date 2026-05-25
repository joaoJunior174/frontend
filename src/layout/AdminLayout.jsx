import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  FolderTree,
  Package,
  MessageCircle,
  Shield,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MERCADO_PAGO_LOGO_URL } from '../constants/branding';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Painel' },
  { to: '/orders', icon: ShoppingCart, label: 'Pedidos' },
  { to: '/catalogs', icon: FolderTree, label: 'Catálogos' },
  { to: '/products', icon: Package, label: 'Produtos' },
  { to: '/questions', icon: MessageCircle, label: 'Perguntas' },
  { to: '/security', icon: Shield, label: 'Segurança' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-wrapper">
      <aside className="admin-menu">
        <div className="menu-logo">
          <img
            className="logo-icon"
            src={MERCADO_PAGO_LOGO_URL}
            alt=""
            width="52"
            height="52"
            aria-hidden
          />
          <img
            className="logo-full"
            src={MERCADO_PAGO_LOGO_URL}
            alt="Mercado Pago"
            width="200"
            height="auto"
          />
        </div>
        <nav className="menu-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              title={label}
              className={({ isActive }) => `menu-item${isActive ? ' active' : ''}`}
            >
              <span className="menu-item-icon" aria-hidden>
                <Icon size={22} strokeWidth={1.75} />
              </span>
              <span className="label">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="page-header">
          <h1 className="page-title">Seller Dashboard</h1>
          <div className="page-header-actions">
            <div className="user-menu">
              <span>Seller #{user?.sellerId}</span>
              <span>·</span>
              <strong>{user?.username}</strong>
            </div>
            <button type="button" className="action-default" onClick={handleLogout} title="Sair">
              <LogOut size={16} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Sair
            </button>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
