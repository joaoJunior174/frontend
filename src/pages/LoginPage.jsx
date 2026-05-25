import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MERCADO_PAGO_LOGO_URL } from '../constants/branding';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('seller1');
  const [password, setPassword] = useState('changeme');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.data?.message || 'Credenciais inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-panel">
        <div className="login-logo">
          <img
            src={MERCADO_PAGO_LOGO_URL}
            alt="Mercado Pago"
            width="220"
            height="auto"
            className="login-logo-img"
          />
        </div>
        <h1>Acesso Seller</h1>
        <p className="subtitle">Painel administrativo de vendas</p>
        {error && <div className="message message-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="admin__field">
            <label className="admin__field-label required" htmlFor="username">
              Usuário
            </label>
            <input
              id="username"
              className="admin__control-text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div className="admin__field">
            <label className="admin__field-label required" htmlFor="password">
              Senha
            </label>
            <input
              id="password"
              type="password"
              className="admin__control-text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div className="actions-toolbar">
            <button type="submit" className="action-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Entrando…' : 'Entrar'}
            </button>
          </div>
        </form>
        <p className="subtitle" style={{ marginTop: 20, marginBottom: 0 }}>
          Demo: seller1 / changeme
        </p>
      </div>
    </div>
  );
}
