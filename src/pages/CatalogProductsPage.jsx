import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

export default function CatalogProductsPage() {
  const { catalogId } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nameFilter, setNameFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [assignLoading, setAssignLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = { page: 0, size: 100 };
      if (nameFilter.trim()) params.name = nameFilter.trim();
      if (statusFilter) params.status = statusFilter;
      const data = await api.listProductsByCatalog(catalogId, params);
      setProducts(data.content || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [catalogId, statusFilter]);

  const openAssign = async () => {
    setError('');
    setSelectedIds([]);
    setShowAssignModal(true);
    try {
      const data = await api.listProducts({ page: 0, size: 100 });
      const inCatalog = new Set(products.map((p) => p.id));
      setAllProducts((data.content || []).filter((p) => !inCatalog.has(p.id)));
    } catch (err) {
      setError(err.data?.message || err.message);
      setAllProducts([]);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setError('Selecione ao menos um produto.');
      return;
    }
    setAssignLoading(true);
    setError('');
    try {
      await api.assignProductsToCatalog(catalogId, selectedIds);
      setShowAssignModal(false);
      load();
    } catch (err) {
      setError(err.data?.message || err.message);
    } finally {
      setAssignLoading(false);
    }
  };

  const handleUnassign = async (product) => {
    if (!window.confirm(`Remover "${product.name}" deste catálogo?`)) return;
    setError('');
    try {
      await api.unassignProductFromCatalog(catalogId, product.id);
      await load();
    } catch (err) {
      const msg = err.data?.message || err.message || 'Falha ao desassociar produto';
      setError(msg);
      window.alert(msg);
    }
  };

  return (
    <>
      <p style={{ marginBottom: 16 }}>
        <Link to="/catalogs">← Voltar para catálogos</Link>
        {' · '}
        <Link to="/products">Gerenciar todos os produtos</Link>
      </p>

      <section className="admin__page-section">
        <div className="admin__page-section-title">
          <span>Produtos no catálogo #{catalogId}</span>
          <button type="button" className="action-primary" onClick={openAssign}>
            Associar produtos
          </button>
        </div>
        <div className="admin__page-section-content">
          {error && <div className="message message-error" style={{ marginBottom: 12 }}>{error}</div>}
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
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      Nenhum produto neste catálogo. Associe produtos existentes ou crie em Produtos.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id}>
                      <td>{p.sku}</td>
                      <td>{p.name}</td>
                      <td>{formatMoney(p.price)}</td>
                      <td>{p.status}</td>
                      <td className="col-actions">
                        <button
                          type="button"
                          className="action-default"
                          style={{ padding: '4px 10px', color: 'var(--mp-danger)' }}
                          onClick={() => handleUnassign(p)}
                        >
                          Desassociar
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

      {showAssignModal && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)} role="presentation">
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" style={{ maxWidth: 520 }}>
            <div className="modal-header">Associar produtos ao catálogo</div>
            <form onSubmit={handleAssign}>
              <div className="modal-body">
                {error && <div className="message message-error">{error}</div>}
                {allProducts.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>
                    Não há produtos disponíveis para associar. Crie produtos em{' '}
                    <Link to="/products">Produtos</Link>.
                  </p>
                ) : (
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: 280, overflow: 'auto' }}>
                    {allProducts.map((p) => (
                      <li key={p.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(p.id)}
                            onChange={() => toggleSelect(p.id)}
                          />
                          <span>
                            <strong>{p.sku}</strong> — {p.name} ({p.status})
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="action-default" onClick={() => setShowAssignModal(false)}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="action-primary"
                  disabled={assignLoading || allProducts.length === 0}
                >
                  {assignLoading ? 'Associando…' : 'Associar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
