import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

const EMPTY_FORM = { name: '', status: 'ENABLED' };

export default function CatalogsPage() {
  const [catalogs, setCatalogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [importResult, setImportResult] = useState(null);
  const [importLoading, setImportLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page: 0, size: 50 };
      if (statusFilter) params.status = statusFilter;
      const data = await api.listCatalogs(params);
      setCatalogs(data.content || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowModal(true);
  };

  const openEdit = (catalog) => {
    setEditing(catalog);
    setForm({ name: catalog.name, status: catalog.status || 'ENABLED' });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const body = { name: form.name, status: form.status };
    try {
      if (editing) {
        await api.updateCatalog(editing.id, body);
      } else {
        await api.createCatalog(body);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCsvImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportLoading(true);
    setImportResult(null);
    setError('');
    try {
      const result = await api.importCatalogsCsv(file);
      setImportResult(result);
      load();
    } catch (err) {
      setError(err.data?.message || err.message);
    } finally {
      setImportLoading(false);
    }
  };

  const handleDelete = async (catalog) => {
    if (!window.confirm(`Excluir o catálogo "${catalog.name}"?`)) return;
    try {
      await api.deleteCatalog(catalog.id);
      load();
    } catch (err) {
      window.alert(err.data?.message || err.message);
    }
  };

  return (
    <>
      <section className="admin__page-section">
        <div className="admin__page-section-title">
          <span>Catálogos</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label className="action-default" style={{ cursor: 'pointer', margin: 0 }}>
              {importLoading ? 'Importando…' : 'Importar CSV'}
              <input
                type="file"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                disabled={importLoading}
                onChange={handleCsvImport}
              />
            </label>
            <button type="button" className="action-primary" onClick={openCreate}>
              Adicionar catálogo
            </button>
          </div>
        </div>
        <div className="admin__page-section-content">
          {error && <div className="message message-error" style={{ marginBottom: 12 }}>{error}</div>}
          {importResult && (
            <div className="message message-success" style={{ marginBottom: 12 }}>
              Importação: {importResult.created} criados, {importResult.updated} atualizados,{' '}
              {importResult.skipped} ignorados.
              {importResult.errors?.length > 0 &&
                ` Erros: ${importResult.errors.map((e) => `linha ${e.line}: ${e.message}`).join('; ')}`}
            </div>
          )}
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
            CSV: colunas <code>name</code>, <code>status</code> (ENABLED ou DISABLED). Cabeçalho obrigatório.
          </p>
          <div className="filters-bar">
            <div className="admin__field">
              <label className="admin__field-label">Status</label>
              <select
                className="admin__control-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">Todos</option>
                <option value="ENABLED">ENABLED</option>
                <option value="DISABLED">DISABLED</option>
              </select>
            </div>
            <button type="button" className="action-default" onClick={load}>
              Atualizar
            </button>
          </div>

          {loading ? (
            <div className="loading">Carregando…</div>
          ) : (
            <table className="data-grid" style={{ marginTop: 16 }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Status</th>
                  <th className="col-actions">Ações</th>
                </tr>
              </thead>
              <tbody>
                {catalogs.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{c.name}</td>
                    <td>
                      <span className={`status-badge status-${c.status?.toLowerCase()}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="col-actions">
                      <Link
                        to={`/catalogs/${c.id}/products`}
                        className="action-primary"
                        style={{ padding: '4px 10px', display: 'inline-block', marginRight: 6 }}
                      >
                        Produtos
                      </Link>
                      <button
                        type="button"
                        className="action-default"
                        style={{ padding: '4px 10px', marginRight: 6 }}
                        onClick={() => openEdit(c)}
                      >
                        Editar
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

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)} role="presentation">
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="modal-header">{editing ? 'Editar catálogo' : 'Novo catálogo'}</div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="message message-error">{error}</div>}
                <div className="admin__field">
                  <label className="admin__field-label required">Nome</label>
                  <input
                    className="admin__control-text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="admin__field">
                  <label className="admin__field-label">Status</label>
                  <select
                    className="admin__control-select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="ENABLED">ENABLED</option>
                    <option value="DISABLED">DISABLED</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-default" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="action-primary">
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
