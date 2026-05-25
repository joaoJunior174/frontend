import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function SecurityPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [testModal, setTestModal] = useState(null);
  const [testSecret, setTestSecret] = useState('');
  const [tokenResult, setTokenResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.listApiClients();
      setClients(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await api.createApiClient({
        name,
        scopes: ['BUYER_MESSAGING'],
      });
      setShowCreateModal(false);
      setName('');
      setCreatedCredentials({
        clientKey: created.clientKey,
        clientSecret: created.clientSecret,
        name: created.name,
      });
      load();
    } catch (err) {
      setError(err.data?.message || err.message);
    }
  };

  const handleDelete = async (client) => {
    if (!window.confirm(`Excluir o client "${client.name}"?`)) return;
    try {
      await api.deleteApiClient(client.id);
      load();
    } catch (err) {
      window.alert(err.data?.message || err.message);
    }
  };

  const openTest = (client, presetSecret = '') => {
    setTestModal(client);
    setTestSecret(presetSecret);
    setTokenResult(null);
    setError('');
  };

  const runTokenTest = async (e) => {
    e.preventDefault();
    if (!testModal || !testSecret.trim()) {
      setError('Informe o client secret para testar.');
      return;
    }
    setTesting(true);
    setError('');
    setTokenResult(null);
    try {
      const result = await api.issueClientToken(testModal.clientKey, testSecret.trim());
      setTokenResult(result);
    } catch (err) {
      setError(err.data?.message || err.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <>
      <section className="admin__page-section">
        <div className="admin__page-section-title">
          <span>Segurança — API clients</span>
          <button type="button" className="action-primary" onClick={() => setShowCreateModal(true)}>
            Novo API client
          </button>
        </div>
        <div className="admin__page-section-content" style={{ padding: 0 }}>
          <p style={{ padding: '16px 20px 0', margin: 0, color: 'var(--text-muted)' }}>
            Clients com escopo <strong>BUYER_MESSAGING</strong> para integrações de mensagens do comprador.
            O secret é exibido apenas na criação.
          </p>

          {loading ? (
            <div className="loading">Carregando…</div>
          ) : (
            <table className="data-grid">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Client key</th>
                  <th>Escopos</th>
                  <th>Ativo</th>
                  <th className="col-actions">Ações</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>
                      <code>{c.clientKey}</code>
                    </td>
                    <td>{(c.scopes || []).join(', ')}</td>
                    <td>{c.active ? 'Sim' : 'Não'}</td>
                    <td className="col-actions">
                      <button
                        type="button"
                        className="action-default"
                        style={{ padding: '4px 10px', marginRight: 6 }}
                        onClick={() => openTest(c)}
                      >
                        Testar token
                      </button>
                      <button
                        type="button"
                        className="action-default"
                        style={{ padding: '4px 10px', color: 'var(--mp-danger)' }}
                        onClick={() => handleDelete(c)}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {createdCredentials && (
        <div className="modal-overlay" role="presentation">
          <div className="modal" role="dialog">
            <div className="modal-header">Credenciais — exibidas uma única vez</div>
            <div className="modal-body">
              <div className="message message-success" style={{ marginBottom: 16 }}>
                Guarde o <strong>client secret</strong> agora. Não será possível recuperá-lo depois.
              </div>
              <div className="admin__field">
                <label className="admin__field-label">Nome</label>
                <input className="admin__control-text" readOnly value={createdCredentials.name} />
              </div>
              <div className="admin__field">
                <label className="admin__field-label">Client key</label>
                <input className="admin__control-text" readOnly value={createdCredentials.clientKey} />
              </div>
              <div className="admin__field">
                <label className="admin__field-label">Client secret</label>
                <input className="admin__control-text" readOnly value={createdCredentials.clientSecret} />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="action-default"
                onClick={() =>
                  openTest(
                    { clientKey: createdCredentials.clientKey, name: createdCredentials.name },
                    createdCredentials.clientSecret,
                  )
                }
              >
                Testar token
              </button>
              <button
                type="button"
                className="action-primary"
                onClick={() => setCreatedCredentials(null)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)} role="presentation">
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="modal-header">Novo API client</div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {error && <div className="message message-error">{error}</div>}
                <div className="admin__field">
                  <label className="admin__field-label required">Nome</label>
                  <input
                    className="admin__control-text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="admin__field">
                  <label className="admin__field-label">Escopo</label>
                  <input className="admin__control-text" readOnly value="BUYER_MESSAGING" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-default" onClick={() => setShowCreateModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="action-primary">
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {testModal && (
        <div className="modal-overlay" onClick={() => setTestModal(null)} role="presentation">
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="modal-header">Testar token — {testModal.name || testModal.clientKey}</div>
            <form onSubmit={runTokenTest}>
              <div className="modal-body">
                {error && <div className="message message-error">{error}</div>}
                <div className="admin__field">
                  <label className="admin__field-label">Client key</label>
                  <input className="admin__control-text" readOnly value={testModal.clientKey} />
                </div>
                <div className="admin__field">
                  <label className="admin__field-label required">Client secret</label>
                  <input
                    type="password"
                    className="admin__control-text"
                    value={testSecret}
                    onChange={(e) => setTestSecret(e.target.value)}
                    placeholder="Cole o secret (só disponível na criação)"
                    required
                  />
                </div>
                {tokenResult && (
                  <div className="message message-success">
                    <div>
                      <strong>Token obtido</strong> (expira em {tokenResult.expiresIn}s)
                    </div>
                    <textarea
                      className="admin__control-textarea"
                      readOnly
                      rows={4}
                      value={tokenResult.accessToken}
                      style={{ marginTop: 8, fontFamily: 'monospace', fontSize: 12 }}
                    />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="action-default" onClick={() => setTestModal(null)}>
                  Fechar
                </button>
                <button type="submit" className="action-primary" disabled={testing}>
                  {testing ? 'Testando…' : 'Obter token'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
