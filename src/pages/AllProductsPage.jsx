import { useEffect, useState } from 'react';
import { api } from '../api/client';

const EMPTY_FORM = { sku: '', name: '', price: '', description: '', status: 'ENABLED' };

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

export default function AllProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nameFilter, setNameFilter] = useState('');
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
      const params = { page: 0, size: 100 };
      if (nameFilter.trim()) params.name = nameFilter.trim();
      if (statusFilter) params.status = statusFilter;
      const data = await api.listProducts(params);
      setProducts(data.content || []);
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

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      sku: product.sku,
      name: product.name,
      price: String(product.price),
      description: product.description || '',
      status: product.status || 'ENABLED',
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      sku: form.sku,
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      status: form.status,
    };
    try {
      if (editing) {
        await api.updateProduct(editing.id, payload);
      } else {
        await api.createProduct(payload);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.data?.message || err.message);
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
      const result = await api.importProductsCsv(file);
      setImportResult(result);
      load();
    } catch (err) {
      setError(err.data?.message || err.message);
    } finally {
      setImportLoading(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Excluir o produto "${product.name}"?`)) return;
    try {
      await api.deleteProduct(product.id);
      load();
    } catch (err) {
      window.alert(err.data?.message || err.message);
    }
  };

  return (
    <section className="admin__page-section">
      <div className="admin__page-section-title">
        <span>Produtos</span>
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
            Adicionar produto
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
          CSV: <code>sku</code>, <code>name</code>, <code>price</code>, <code>status</code>,{' '}
          <code>description</code> (opcional), <code>catalog_ids</code> (opcional, IDs separados por ;).
        </p>
        <div className="filters-bar">
          <div className="admin__field">
            <label className="admin__field-label">Nome</label>
            <input
              className="admin__control-text"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              placeholder="Filtrar por nome"
            />
          </div>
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
          <table className="data-grid">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Nome</th>
                <th>Preço</th>
                <th>Status</th>
                <th className="col-actions">Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.sku}</td>
                  <td>{p.name}</td>
                  <td>{formatMoney(p.price)}</td>
                  <td>
                    <span className={`status-badge status-${p.status?.toLowerCase()}`}>{p.status}</span>
                  </td>
                  <td className="col-actions">
                    <button
                      type="button"
                      className="action-default"
                      style={{ padding: '4px 10px', marginRight: 6 }}
                      onClick={() => openEdit(p)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="action-default"
                      style={{ padding: '4px 10px', color: 'var(--mp-danger)' }}
                      onClick={() => handleDelete(p)}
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

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)} role="presentation">
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="modal-header">{editing ? 'Editar produto' : 'Novo produto'}</div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="message message-error">{error}</div>}
                <div className="admin__field">
                  <label className="admin__field-label required">SKU</label>
                  <input
                    className="admin__control-text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    required
                  />
                </div>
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
                  <label className="admin__field-label required">Preço</label>
                  <input
                    type="number"
                    step="0.01"
                    className="admin__control-text"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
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
                <div className="admin__field">
                  <label className="admin__field-label">Descrição</label>
                  <textarea
                    className="admin__control-textarea"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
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
    </section>
  );
}
