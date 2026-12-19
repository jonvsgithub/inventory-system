# Inventory Management System

A web app to manage products and track stock, with automatic stock updates on sales, protection against overselling, and low-stock alerts.

**Live app:** https://inventory-system-snowy-three.vercel.app/
**API:** https://inventory-api-03dj.onrender.com/api/health

> The API runs on a free plan and sleeps after about 15 minutes without visits. The first request after a pause can take 30 to 60 seconds. Please wait for the first load.

## Features

- Dashboard with statistics: total products, in stock, low stock, out of stock
- Product table with category, stock, minimum stock, price, sales, and status
- Add, edit, and delete products, with product images
- Sell a product: stock goes down automatically and a sales record is saved
- Overselling is blocked
- Low-stock alert banner, and a warning message after a sale that makes a product low or out of stock
- Search by product name
- Form validation on the frontend and backend, clear error messages
- Responsive layout (phone, tablet, desktop)

## Technology choices

| Part | Choice | Why |
|---|---|---|
| Frontend | React + TypeScript (Vite) | Component model fits a dashboard made of reusable parts (cards, table, popups). TypeScript checks the shape of API data before the app runs. Vite gives a fast dev setup |
| Backend | Node.js + Express + TypeScript | Same language as the frontend, simple to structure in layers, and well suited to a JSON API |
| Database | PostgreSQL | Inventory data is relational (products, categories, sales). Transactions and constraints keep stock correct |
| DB access | `pg` with plain SQL | Full control over the sale transaction, and the SQL can be explained line by line |
| Images | Cloudinary | Hosting servers can delete local files on restart, so images live in a service made for them. The database only stores the image link |
| Hosting | Vercel (frontend), Render (API), Neon (database) | Free plans with a simple GitHub deploy |

## Project structure

```
backend/
  db/schema.sql          Database tables
  src/
    routes/              Which URL goes to which function
    controllers/         Read the request, send the response
    services/            Business rules and SQL
    validators/          Input checks
    middleware/          Error handling, file upload
    utils/               AppError class
frontend/
  src/
    api/                 All calls to the backend
    components/          Screen pieces (table, form, popups)
    utils/ types.ts      Helpers and data types
```

## Database

Three tables (see `backend/db/schema.sql`):

- **categories**: `id`, `name` (unique)
- **products**: `id`, `name`, `price`, `quantity`, `min_stock`, `category_id` (foreign key), `image_url`, `created_at`
- **sales**: `id`, `product_id` (foreign key), `quantity`, `unit_price`, `sold_at`

Design decisions:
- Categories are a separate table, so a category name is stored once and typos can't create duplicates.
- `CHECK (quantity >= 0)` makes the database refuse negative stock, even if the code has a bug.
- A sale stores `unit_price`, so changing a product's price later doesn't change old sales.
- Product status (In Stock, Low Stock, Out of Stock) is **calculated** when reading, never stored, so it can't become outdated.

## Business logic

1. **Stock updates automatically on sale.** `POST /api/products/:id/sell` lowers the quantity and records the sale.
2. **Overselling is blocked.** The sale runs in one database transaction. The product row is locked (`SELECT ... FOR UPDATE`), the stock is checked, then the quantity is reduced and the sale is inserted. If stock is too low, the transaction is rolled back and the API returns `409`. Locking prevents two simultaneous sales from selling the last item twice.
3. **Low-stock alerts.** A product is `low_stock` when `quantity < min_stock`, and `out_of_stock` when `quantity = 0`. The dashboard shows an alert banner, and a sale response includes `low_stock_alert`.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server and database check |
| GET | `/api/products?search=` | List products (optional search by name) |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products` | Add a product |
| PUT | `/api/products/:id` | Edit a product |
| DELETE | `/api/products/:id` | Delete a product |
| POST | `/api/products/:id/sell` | Sell units. Body: `{ "quantity": 2 }` |
| GET | `/api/categories` | List categories |
| GET | `/api/stats` | Dashboard numbers and stock alerts |
| POST | `/api/uploads` | Upload an image (form-data, key `image`). Returns `{ "url": "..." }` |

Status codes: `200`/`201` success, `400` validation error, `404` not found, `409` conflict (not enough stock, or a product with sales cannot be deleted), `500` server error.

Example product body:

```json
{
  "name": "Nike ZoomX",
  "price": 250,
  "quantity": 33,
  "min_stock": 10,
  "category_id": 1,
  "image_url": null
}
```

## Validation and error handling

- **Frontend:** the form checks required fields, number ranges, and image type and size (JPG, PNG, or WebP, max 2 MB) before sending.
- **Backend:** the same rules run again, because the frontend can be bypassed. Errors return as `{ "message": "...", "errors": { "field": "..." } }`.
- All SQL uses parameters (`$1`, `$2`), which prevents SQL injection.
- One central error handler turns errors into safe JSON responses.
- CORS only allows the frontend address (`CORS_ORIGIN`).

## Run locally

**Requirements:** Node.js 20+, PostgreSQL, a free Cloudinary account.

1. Clone the repo:
   ```
   git clone https://github.com/jonvsgithub/inventory-system.git
   cd inventory-system
   ```
2. Create a database and load the schema:
   ```
   createdb inventory_db
   psql -d inventory_db -f backend/db/schema.sql
   ```
   (Or paste `backend/db/schema.sql` into pgAdmin's Query Tool.)
3. Backend:
   ```
   cd backend
   cp .env.example .env     # on Windows: copy .env.example .env
   # fill in .env with your database and Cloudinary values
   npm install
   npm run dev
   ```
   The API runs on http://localhost:5000
4. Frontend (new terminal):
   ```
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
   The app runs on http://localhost:5173

## Environment variables

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Local database |
| `DATABASE_URL` | Hosted database. When set, it is used instead of the `DB_*` values |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image uploads |
| `CORS_ORIGIN` | Allowed frontend address |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | API address, for example `http://localhost:5000/api` |

## Deployment

- Database: Neon (PostgreSQL), schema loaded from `backend/db/schema.sql`
- Backend: Render (root directory `backend`, build `npm install --include=dev && npm run build`, start `npm start`)
- Frontend: Vercel (root directory `frontend`, variable `VITE_API_URL`)

## Possible improvements

- User login and roles
- Soft delete for products, so sales history is never lost
- Pagination for large product lists
- Automated tests for the sale logic