# Seller Dashboard — Frontend

Painel administrativo estilo **Magento 2 Admin**, identidade visual **Mercado Pago**, consumindo a API em `backend/`.

## Stack

- React 19 + Vite
- React Router
- Lucide Icons
- CSS customizado (estrutura Magento: menu lateral, header, data-grid, action-primary)

## Subir

**1. Backend** (perfil local recomendado):

```bash
cd ../backend
./gradlew bootRun --args="--spring.profiles.active=local"
```

**2. Frontend:**

```bash
npm install
npm run dev
```

Abra http://localhost:5173

- Login demo: `seller1` / `changeme`
- O Vite faz **proxy** de `/api` → `http://localhost:8080`

## Páginas

| Rota | Função |
|------|--------|
| `/login` | Autenticação JWT |
| `/` | Dashboard de vendas (tiles + pedidos recentes + perguntas) |
| `/orders` | Listagem de pedidos |
| `/orders/:id` | Detalhe do pedido + itens + perguntas |
| `/catalogs` | Catálogos + criar |
| `/catalogs/:id/products` | Produtos do catálogo |
| `/questions` | Fila OPEN por prioridade + responder |

## Build produção

```bash
npm run build
npm run preview
```
