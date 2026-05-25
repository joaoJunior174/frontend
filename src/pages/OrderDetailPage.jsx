import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import ConversationThread from '../components/ConversationThread';

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

export default function OrderDetailPage() {

  const { orderId } = useParams();

  const [order, setOrder] = useState(null);

  const [questions, setQuestions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [resolving, setResolving] = useState(false);

  const [message, setMessage] = useState('');



  const load = async () => {

    setLoading(true);

    try {

      const [orderData, questionsData] = await Promise.all([

        api.getOrder(orderId),

        api.listQuestionsByOrder(orderId),

      ]);

      setOrder(orderData);

      setQuestions(questionsData.content || []);

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    load();

  }, [orderId]);



  const openCount = questions.filter((q) => q.status === 'OPEN').length;



  const handleResolve = async () => {

    setMessage('');

    setResolving(true);

    try {

      const result = await api.resolveOrderQuestions(orderId);

      setMessage(`${result.resolvedCount} conversa(s) marcada(s) como resolvida(s).`);

      await load();

    } catch (err) {

      setMessage(err.data?.message || err.message);

    } finally {

      setResolving(false);

    }

  };



  if (loading) return <div className="loading">Carregando pedido…</div>;

  if (!order) return <div className="message message-error">Pedido não encontrado</div>;



  return (

    <>

      <p style={{ marginBottom: 16 }}>

        <Link to="/orders">← Voltar para pedidos</Link>

      </p>



      <section className="admin__page-section">

        <div className="admin__page-section-title">

          Pedido {order.incrementId}

        </div>

        <div className="admin__page-section-content">

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>

            <div>

              <strong>Cliente</strong>

              <br />

              {order.buyer?.name}

            </div>

            <div>

              <strong>E-mail</strong>

              <br />

              {order.buyer?.email}

            </div>

            <div>

              <strong>Status</strong>

              <br />

              <span className={`status-badge status-${order.status}`}>{order.status}</span>

            </div>

            <div>

              <strong>Total</strong>

              <br />

              {formatMoney(order.totalAmount)}

            </div>

          </div>

        </div>

      </section>



      <section className="admin__page-section">

        <div className="admin__page-section-title">Itens do pedido</div>

        <div className="admin__page-section-content" style={{ padding: 0 }}>

          <table className="data-grid">

            <thead>

              <tr>

                <th>SKU</th>

                <th>Produto</th>

                <th>Qtd</th>

                <th>Preço unit.</th>

                <th>Subtotal</th>

              </tr>

            </thead>

            <tbody>

              {(order.items || []).map((item, idx) => (

                <tr key={idx}>

                  <td>{item.sku}</td>

                  <td>{item.productName}</td>

                  <td>{item.quantity}</td>

                  <td>{formatMoney(item.unitPrice)}</td>

                  <td>{formatMoney(item.rowTotal)}</td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </section>



      <section className="admin__page-section">

        <div className="admin__page-section-title">

          <span>Conversas deste pedido</span>

          {openCount > 0 && (

            <button

              type="button"

              className="action-primary"

              style={{ padding: '4px 12px', fontSize: 12 }}

              disabled={resolving}

              onClick={handleResolve}

            >

              {resolving ? 'Resolvendo…' : `Marcar ${openCount} como resolvida(s)`}

            </button>

          )}

        </div>

        <div className="admin__page-section-content">

          {message && (

            <div className={`message ${message.includes('resolvida') ? 'message-success' : 'message-error'}`}>

              {message}

            </div>

          )}

          {questions.length === 0 ? (

            <p className="empty-state">Sem perguntas neste pedido</p>

          ) : (

            questions.map((q) => (

              <div key={q.id} className="conversation-block">

                <div className="conversation-block-header">

                  <span className={`status-badge status-${q.status?.toLowerCase()}`}>{q.status}</span>

                  <span>#{q.id}</span>

                  {q.resolvedAt && (

                    <span className="text-muted">

                      Resolvida em {new Date(q.resolvedAt).toLocaleString('pt-BR')}

                    </span>

                  )}

                </div>

                <ConversationThread question={q} />

              </div>

            ))

          )}

        </div>

      </section>

    </>

  );

}


