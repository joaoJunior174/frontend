import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = { page: 0, size: 50, sort: ['createdAt,desc'] };
      const data = await api.listOrders(params);
      let list = data.content || [];
      if (statusFilter) list = list.filter((o) => o.status === statusFilter);
      setOrders(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  return (
    <section className="admin__page-section">
      <div className="admin__page-section-title">
        <span>Pedidos</span>
      </div>
      <div className="admin__page-section-content">
        <div className="filters-bar">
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
          <button type="button" className="action-default" onClick={load}>
            Atualizar
          </button>
        </div>

        {loading ? (
          <div className="loading">Carregando…</div>
        ) : (
          <table className="data-grid">
            <thead>
              <tr>
                <th>Increment ID</th>
                <th>Cliente</th>
                <th>E-mail</th>
                <th>Status</th>
                <th>State</th>
                <th>Total</th>
                <th className="col-actions">Ação</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.incrementId}</td>
                  <td>{o.buyer?.name}</td>
                  <td>{o.buyer?.email}</td>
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
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
