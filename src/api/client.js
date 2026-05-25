const API_BASE = import.meta.env.VITE_API_BASE || '/api/v1';



export function getToken() {

  return localStorage.getItem('accessToken');

}



export function setSession({ accessToken, sellerId, username }) {

  localStorage.setItem('accessToken', accessToken);

  localStorage.setItem('sellerId', String(sellerId));

  if (username) localStorage.setItem('username', username);

}



export function clearSession() {

  localStorage.removeItem('accessToken');

  localStorage.removeItem('sellerId');

  localStorage.removeItem('username');

}



function buildQuery(params) {

  const q = new URLSearchParams();

  if (params.page != null) q.set('page', params.page);

  if (params.size != null) q.set('size', params.size);

  if (params.sort) params.sort.forEach((s) => q.append('sort', s));

  if (params.name) q.set('name', params.name);

  if (params.sku) q.set('sku', params.sku);

  if (params.status) q.set('status', params.status);

  return q;

}



export async function apiRequest(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };
  const token = getToken();
  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body
      ? isFormData
        ? options.body
        : JSON.stringify(options.body)
      : undefined,
  });



  const text = await response.text();

  let data = null;

  if (text) {

    try {

      data = JSON.parse(text);

    } catch {

      data = text;

    }

  }



  if (!response.ok) {

    const error = new Error(data?.message || 'Request failed');

    error.status = response.status;

    error.data = data;

    throw error;

  }



  return data;

}



export const api = {

  login: (username, password) =>

    apiRequest('/auth/login', {

      method: 'POST',

      body: { username, password },

      skipAuth: true,

    }),



  listOrders: (params = {}) => {
    const q = new URLSearchParams();
    if (params.page != null) q.set('page', params.page);
    if (params.size != null) q.set('size', params.size);
    if (params.sort) params.sort.forEach((s) => q.append('sort', s));
    if (params.status) {
      const statuses = Array.isArray(params.status) ? params.status : [params.status];
      statuses.filter(Boolean).forEach((s) => q.append('status', s));
    }
    if (params.buyer) q.set('buyer', params.buyer);
    if (params.buyerEmail) q.set('buyerEmail', params.buyerEmail);
    if (params.createdFrom) q.set('createdFrom', params.createdFrom);
    if (params.createdTo) q.set('createdTo', params.createdTo);
    if (params.incrementId) q.set('incrementId', params.incrementId);
    return apiRequest(`/orders?${q}`);
  },



  getOrder: (id) => apiRequest(`/orders/${id}`),



  listCatalogs: (params = {}) => apiRequest(`/catalogs?${buildQuery(params)}`),



  createCatalog: (body) => apiRequest('/catalogs', { method: 'POST', body }),



  updateCatalog: (id, body) => apiRequest(`/catalogs/${id}`, { method: 'PUT', body }),



  deleteCatalog: (id) => apiRequest(`/catalogs/${id}`, { method: 'DELETE' }),



  listProducts: (params = {}) => apiRequest(`/products?${buildQuery(params)}`),



  listProductsByCatalog: (catalogId, params = {}) =>

    apiRequest(`/catalogs/${catalogId}/products?${buildQuery(params)}`),



  createProduct: (body) => apiRequest('/products', { method: 'POST', body }),



  updateProduct: (id, body) => apiRequest(`/products/${id}`, { method: 'PUT', body }),



  deleteProduct: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),



  assignProductsToCatalog: (catalogId, productIds) => {
    const catalogIdNum = Number(catalogId);
    const ids = productIds
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id));
    if (!Number.isFinite(catalogIdNum)) {
      return Promise.reject(Object.assign(new Error('Catálogo inválido'), { status: 400 }));
    }
    if (ids.length === 0) {
      return Promise.reject(Object.assign(new Error('Nenhum produto válido selecionado'), { status: 400 }));
    }
    return apiRequest(`/catalogs/${catalogIdNum}/products`, {
      method: 'POST',
      body: { productIds: ids },
    });
  },

  importCatalogsCsv: (file) => {
    const form = new FormData();
    form.append('file', file);
    return apiRequest('/catalogs/import', { method: 'POST', body: form });
  },

  importProductsCsv: (file) => {
    const form = new FormData();
    form.append('file', file);
    return apiRequest('/products/import', { method: 'POST', body: form });
  },



  unassignProductFromCatalog: (catalogId, productId) => {
    const catalogIdNum = Number(catalogId);
    const productIdNum = Number(productId);
    if (!Number.isFinite(catalogIdNum) || !Number.isFinite(productIdNum)) {
      return Promise.reject(Object.assign(new Error('Catálogo ou produto inválido'), { status: 400 }));
    }
    return apiRequest(`/catalogs/${catalogIdNum}/products/${productIdNum}`, { method: 'DELETE' });
  },



  listOpenQuestions: (params = {}) => {

    const q = new URLSearchParams();

    q.set('page', params.page ?? 0);

    q.set('size', params.size ?? 50);

    return apiRequest(`/questions/open?${q}`);

  },



  listQuestionsByOrder: (orderId, params = {}) => {

    const q = new URLSearchParams();

    q.set('page', params.page ?? 0);

    q.set('size', params.size ?? 50);

    if (params.status) q.set('status', params.status);

    return apiRequest(`/orders/${orderId}/questions?${q}`);

  },



  createQuestion: (orderId, body) =>

    apiRequest(`/orders/${orderId}/questions`, { method: 'POST', body }),



  answerQuestion: (questionId, text) =>

    apiRequest(`/questions/${questionId}/answers`, { method: 'POST', body: { text } }),



  addBuyerMessage: (questionId, text) =>

    apiRequest(`/questions/${questionId}/buyer-messages`, { method: 'POST', body: { text } }),



  resolveOrderQuestions: (orderId) =>

    apiRequest(`/orders/${orderId}/questions/resolve`, { method: 'POST' }),



  listApiClients: () => apiRequest('/security/clients'),



  createApiClient: (body) => apiRequest('/security/clients', { method: 'POST', body }),



  deleteApiClient: (clientId) => apiRequest(`/security/clients/${clientId}`, { method: 'DELETE' }),



  issueClientToken: (clientKey, clientSecret) =>

    apiRequest('/auth/token', {

      method: 'POST',

      body: { clientKey, clientSecret },

      skipAuth: true,

    }),

};


