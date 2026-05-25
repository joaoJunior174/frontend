import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import ConversationThread from '../components/ConversationThread';

export default function QuestionsPage() {

  const [questions, setQuestions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [answerModal, setAnswerModal] = useState(null);

  const [answerText, setAnswerText] = useState('');

  const [error, setError] = useState('');

  const [submitting, setSubmitting] = useState(false);



  const load = async () => {

    setLoading(true);

    try {

      const data = await api.listOpenQuestions({ page: 0, size: 50 });

      setQuestions(data.content || []);

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    load();

  }, []);



  const refreshModalQuestion = async (questionId, orderId) => {

    const data = await api.listQuestionsByOrder(orderId, { status: 'OPEN' });

    const updated = (data.content || []).find((q) => q.id === questionId);

    if (updated) setAnswerModal(updated);

  };



  const submitAnswer = async (e) => {

    e.preventDefault();

    setError('');

    setSubmitting(true);

    try {

      await api.answerQuestion(answerModal.id, answerText);

      setAnswerText('');

      await refreshModalQuestion(answerModal.id, answerModal.orderId);

      load();

    } catch (err) {

      setError(err.data?.message || err.message);

    } finally {

      setSubmitting(false);

    }

  };



  const resolveOrder = async () => {

    setError('');

    setSubmitting(true);

    try {

      await api.resolveOrderQuestions(answerModal.orderId);

      setAnswerModal(null);

      setAnswerText('');

      load();

    } catch (err) {

      setError(err.data?.message || err.message);

    } finally {

      setSubmitting(false);

    }

  };



  return (

    <>

      <section className="admin__page-section">

        <div className="admin__page-section-title">

          <span>Fila de perguntas (OPEN — por prioridade)</span>

          <button type="button" className="action-default" onClick={load}>

            Atualizar

          </button>

        </div>

        <div className="admin__page-section-content" style={{ padding: 0 }}>

          {loading ? (

            <div className="loading">Carregando…</div>

          ) : (

            <table className="data-grid">

              <thead>

                <tr>

                  <th>Prior.</th>

                  <th>Tipo</th>

                  <th>Pedido</th>

                  <th>Comprador</th>

                  <th>Pergunta</th>

                  <th>Respostas</th>

                  <th className="col-actions">Ação</th>

                </tr>

              </thead>

              <tbody>

                {questions.length === 0 ? (

                  <tr>

                    <td colSpan={7} className="empty-state">

                      Nenhuma pergunta aberta

                    </td>

                  </tr>

                ) : (

                  questions.map((q) => (

                    <tr key={q.id}>

                      <td className={q.priority === 1 ? 'priority-1' : ''}>{q.priority}</td>

                      <td>{q.problemType}</td>

                      <td>

                        <Link to={`/orders/${q.orderId}`}>#{q.orderId}</Link>

                      </td>

                      <td>{q.buyerId}</td>

                      <td>{q.text?.slice(0, 80)}{q.text?.length > 80 ? '…' : ''}</td>

                      <td>{q.answers?.length || 0}</td>

                      <td className="col-actions">

                        <button

                          type="button"

                          className="action-primary"

                          style={{ padding: '4px 10px' }}

                          onClick={() => {

                            setAnswerModal(q);

                            setAnswerText('');

                            setError('');

                          }}

                        >

                          Conversa

                        </button>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          )}

        </div>

      </section>



      {answerModal && (

        <div className="modal-overlay" onClick={() => setAnswerModal(null)} role="presentation">

          <div className="modal modal--wide" onClick={(e) => e.stopPropagation()} role="dialog">

            <div className="modal-header">

              Conversa — pergunta #{answerModal.id} · pedido{' '}

              <Link to={`/orders/${answerModal.orderId}`}>#{answerModal.orderId}</Link>

            </div>

            <form onSubmit={submitAnswer}>

              <div className="modal-body">

                <ConversationThread question={answerModal} />

                {error && <div className="message message-error">{error}</div>}

                <div className="admin__field">

                  <label className="admin__field-label">Nova resposta do seller</label>

                  <textarea

                    className="admin__control-textarea"

                    value={answerText}

                    onChange={(e) => setAnswerText(e.target.value)}

                    required

                    style={{ maxWidth: '100%' }}

                    placeholder="Digite sua mensagem…"

                  />

                </div>

              </div>

              <div className="modal-footer">

                <button type="button" className="action-default" onClick={() => setAnswerModal(null)}>

                  Fechar

                </button>

                <button

                  type="button"

                  className="action-default"

                  disabled={submitting}

                  onClick={resolveOrder}

                  title="Marca todas as perguntas OPEN deste pedido como resolvidas"

                >

                  Marcar pedido como resolvido

                </button>

                <button type="submit" className="action-primary" disabled={submitting || !answerText.trim()}>

                  {submitting ? 'Enviando…' : 'Enviar resposta'}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </>

  );

}


