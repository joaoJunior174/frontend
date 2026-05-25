import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

function toStartOfDay(dateStr) {
  if (!dateStr) return undefined;
  return `${dateStr}T00:00:00`;
}

function toEndOfDay(dateStr) {
  if (!dateStr) return undefined;
  return `${dateStr}T23:59:59`;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [buyerFilter, setBuyerFilter] = useState('');
  const [createdFrom, setCreatedFrom] = useState('');
  const [createdTo, setCreatedTo] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: 0,
        size: 50,
        sort: ['createdAt,desc'],
      };
      if (statusFilter) params.status = statusFilter;
      if (buyerFilter.trim()) params.buyer = buyerFilter.trim();
      const from = toStartOfDay(createdFrom);
      const to = toEndOfDay(createdTo);
      if (from) params.createdFrom = from;
      if (to) params.createdTo = to;
      const data = await api.listOrders(params);
      setOrders(data.content || []);
    } catch (err) {
      setError(err.data?.message || err.message);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    load();
  };

  const handleClear = async () => {
    setStatusFilter('');
    setBuyerFilter('');
    setCreatedFrom('');
    setCreatedTo('');
    setLoading(true);
    setError('');
    try {
      const data = await api.listOrders({ page: 0, size: 50, sort: ['createdAt,desc'] });
      setOrders(data.content || []);
    } catch (err) {
      setError(err.data?.message || err.message);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="admin__page-section">
      <div className="admin__page-section-title">
        <span>Pedidos</span>
      </div>
      <div className="admin__page-section-content">
        <form className="filters-bar" onSubmit={handleFilter}>
          <div className="admin__field">
            <label className="admin__field-label">Status</label>
            <select
              className="admin__control-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="pending">pending</option>
              <option value="processing">processing</option>
              <option value="complete">complete</option>
              <option value="canceled">canceled</option>
            </select>
          </div>
          <div className="admin__field">
            <label className="admin__field-label">Comprador</label>
            <input
              className="admin__control-text"
              value={buyerFilter}
              onChange={(e) => setBuyerFilter(e.target.value)}
              placeholder="Nome ou e-mail"
            />
          </div>
          <div className="admin__field">
            <label className="admin__field-label">Criado de</label>
            <input
              type="date"
              className="admin__control-text"
              value={createdFrom}
              onChange={(e) => setCreatedFrom(e.target.value)}
            />
          </div>
          <div className="admin__field">
            <label className="admin__field-label">Criado até</label>
            <input
              type="date"
              className="admin__control-text"
              value={createdTo}
              onChange={(e) => setCreatedTo(e.target.value)}
            />
          </div>
          <button type="submit" className="action-primary">
            Filtrar
          </button>
          <button type="button" className="action-default" onClick={handleClear}>
            Limpar
          </button>
        </form>

        {error && <div className="message message-error" style={{ marginBottom: 12 }}>{error}</div>}

        {loading ? (
          <div className="loading">Carregando…</div>
        ) : (
          <table className="data-grid">
            <thead>
              <tr>
                <th>Increment ID</th>
                <th>Cliente</th>
                <th>E-mail</th>
                <th>Criado em</th>
                <th>Status</th>
                <th>State</th>
                <th>Total</th>
                <th className="col-actions">Ação</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhum pedido encontrado com os filtros informados.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.incrementId}</td>
                    <td>{o.buyer?.name}</td>
                    <td>{o.buyer?.email}</td>
                    <td>{formatDateTime(o.createdAt)}</td>
                    <td>
                      <span className={`status-badge status-${o.status}`}>{o.status}</span>
                    </td>
                    <td>{o.state}</td>
                    <td>{formatMoney(o.totalAmount)}</td>
                    <td className="col-actions">
                      <Link to={`/orders/${o.id}`} className="action-default" style={{ padding: '4px 10px' }}>
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
