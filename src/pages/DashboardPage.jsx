import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingCart, MessageCircle, Package } from 'lucide-react';
import { api } from '../api/client';

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [openQuestions, setOpenQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setError('');
      try {
        const [ordersPage, questionsPage, catalogsPage] = await Promise.all([
          api.listOrders({ page: 0, size: 100, sort: ['createdAt,desc'] }),
          api.listOpenQuestions({ page: 0, size: 5 }),
          api.listCatalogs({ page: 0, size: 1 }),
        ]);

        const orders = ordersPage.content || [];
        const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        const processing = orders.filter((o) => o.status === 'processing').length;
        const complete = orders.filter((o) => o.status === 'complete').length;

        setStats({
          totalOrders: ordersPage.totalElements ?? orders.length,
          totalRevenue,
          processing,
          complete,
          openQuestions: questionsPage.totalElements ?? (questionsPage.content?.length || 0),
          catalogs: catalogsPage.totalElements ?? 0,
        });
        setRecentOrders(orders.slice(0, 8));
        setOpenQuestions(questionsPage.content || []);
      } catch (err) {
        setStats({
          totalOrders: 0,
          totalRevenue: 0,
          processing: 0,
          complete: 0,
          openQuestions: 0,
          catalogs: 0,
        });
        setError(err.data?.message || err.message || 'Não foi possível carregar o painel.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div className="loading">Carregando painel…</div>;

  return (
    <>
      {error && <div className="message message-error">{error}</div>}
      <div className="dashboard-tiles">
        <div className="dashboard-tile">
          <div className="tile-value">{formatMoney(stats?.totalRevenue)}</div>
          <div className="tile-label">Receita (pedidos listados)</div>
          <DollarSign className="tile-icon" size={64} />
        </div>
        <div className="dashboard-tile">
          <div className="tile-value">{stats?.totalOrders ?? 0}</div>
          <div className="tile-label">Total de pedidos</div>
          <ShoppingCart className="tile-icon" size={64} />
        </div>
        <div className="dashboard-tile">
          <div className="tile-value">{stats?.processing ?? 0}</div>
          <div className="tile-label">Em processamento</div>
          <Package className="tile-icon" size={64} />
        </div>
        <div className="dashboard-tile">
          <div className="tile-value">{stats?.openQuestions ?? 0}</div>
          <div className="tile-label">Perguntas abertas</div>
          <MessageCircle className="tile-icon" size={64} />
        </div>
      </div>

      <div className="dashboard-columns">
        <section className="admin__page-section">
          <div className="admin__page-section-title">
            <span>Pedidos recentes</span>
            <Link to="/orders" className="action-default" style={{ padding: '4px 12px', fontSize: 12 }}>
              Ver todos
            </Link>
          </div>
          <div className="admin__page-section-content" style={{ padding: 0 }}>
            <table className="data-grid">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link to={`/orders/${o.id}`}>{o.incrementId}</Link>
                    </td>
                    <td>{o.buyer?.name}</td>
                    <td>
                      <span className={`status-badge status-${o.status}`}>{o.status}</span>
                    </td>
                    <td>{formatMoney(o.totalAmount)}</td>
                    <td>{o.createdAt ? new Date(o.createdAt).toLocaleDateString('pt-BR') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin__page-section">
          <div className="admin__page-section-title">
            <span>Perguntas prioritárias</span>
            <Link to="/questions" className="action-default" style={{ padding: '4px 12px', fontSize: 12 }}>
              Ver fila
            </Link>
          </div>
          <div className="admin__page-section-content" style={{ padding: 0 }}>
            <table className="data-grid">
              <thead>
                <tr>
                  <th>Prior.</th>
                  <th>Tipo</th>
                  <th>Pedido</th>
                  <th>Resumo</th>
                </tr>
              </thead>
              <tbody>
                {openQuestions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="empty-state">
                      Nenhuma pergunta aberta
                    </td>
                  </tr>
                ) : (
                  openQuestions.map((q) => (
                    <tr key={q.id}>
                      <td className={q.priority === 1 ? 'priority-1' : ''}>{q.priority}</td>
                      <td>{q.problemType}</td>
                      <td>
                        <Link to={`/orders/${q.orderId}`}>#{q.orderId}</Link>
                      </td>
                      <td>{q.text?.slice(0, 60)}…</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
