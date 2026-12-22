# AUREV — Premium Men's Fashion Store

AUREV is a premium men's fashion e-commerce storefront built to demonstrate modern web development, AI-assisted product discovery, customer interest tracking, and business analytics.

**Live Website:** https://aurev-frontend.onrender.com  
**Backend API:** https://aurev-backend.onrender.com  
**GitHub Repository:** https://github.com/devendrarongali09-jpg/AUREV

## Project Overview

AUREV provides a premium shopping experience with a curated collection of men's clothing. Customers can explore products, search using natural-language queries, and register interest in upcoming products.

The platform also includes an analytics dashboard that helps administrators understand customer demand and identify popular products.

## Key Features

- Premium, responsive men's fashion storefront.
- Product catalog containing 10 products across five categories.
- Categories: Shirts, Hoodies, Jackets, T-Shirts, and Gym Wear.
- Product information including name, category, color, price, and image.
- Coming Soon product status.
- Notify Me functionality for upcoming products.
- Customer interest tracking with duplicate prevention.
- AI-assisted natural-language product finder.
- Admin analytics dashboard with live data.
- Product-wise and category-wise interest analysis.
- Unique shopper tracking.
- Product demand ranking.
- CSV, Excel, and PDF analytics exports.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Recharts

### Backend
- Python
- Django
- Django REST Framework
- PostgreSQL
- Gunicorn

### Deployment
- Render — Frontend static site
- Render — Backend web service
- GitHub — Version control and source code hosting


### AI-Assisted Product Finder

AUREV includes a natural-language product finder that helps customers discover products using simple text queries.

The search functionality uses rule-based query parsing to identify:

- Product categories
- Product colours
- Price limits
- Relevant product attributes

**Example queries:**
- Black shirts
- Grey hoodie
- Men's jackets
- Black shirts under 1500
- White T-shirts

The parsed search criteria are matched against the product catalogue, and relevant products are returned through the Django REST API.

The current implementation uses rule-based parsing and does not require an external AI model API.

## Customer Interest Tracking

Customers can register interest in products using the Notify Me feature.

The backend stores customer interest records in the database.

Duplicate interest is prevented using a unique combination of product and shopper ID. If the same shopper registers interest in the same product again, the existing record is reused rather than creating another record.

## Analytics Dashboard

The AUREV Analytics dashboard provides:

- Total customer interests.
- Number of unique shoppers.
- Number of products receiving interest.
- Top interested products.
- Product-wise interest.
- Category-wise interest.
- Customer demand trends.
- CSV, Excel, and PDF exports.

Analytics data is retrieved from the backend API.

## API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/products/` | GET | Retrieve products |
| `/api/products/ai-search/?q=black%20shirts` | GET | Search products |
| `/api/interests/notify/` | POST | Register customer interest |
| `/api/interests/analytics/` | GET | Retrieve analytics |

**Production API Base URL:**  
https://aurev-backend.onrender.com

## Local Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/devendrarongali09-jpg/AUREV.git
cd AUREV
```

### 2. Backend setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the backend environment variables:

- `SECRET_KEY`
- `DEBUG`
- `DATABASE_URL`
- `CORS_ALLOWED_ORIGINS`
- `CSRF_TRUSTED_ORIGINS`

Use a local PostgreSQL database and configure its connection through `DATABASE_URL`.


Run database migrations:

```bash
python manage.py migrate
python manage.py seed_products
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Start the backend:

```bash
python manage.py runserver
```

Backend development URL: `http://127.0.0.1:8000`
`


### 3. Frontend Setup

Open a separate terminal from the project root:

```powershell
cd frontend
npm install
```

Create a `.env` file inside the frontend directory and add:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend development server:

```powershell
npm run dev
```

Frontend development URL: `http://localhost:5173`

For production deployment, configure this environment variable in Render:

```env
VITE_API_BASE_URL=https://aurev-backend.onrender.com
```


Start the frontend development server:

```powershell
npm run dev
```

For production deployment, set the environment variable in Render:

```env
VITE_API_BASE_URL=https://aurev-backend.onrender.com
```

```

Frontend development URL: `http://localhost:5173`

Make sure the frontend API configuration points to the local backend during local development.

## Production Deployment

The application is deployed using Render.

- Frontend: Render Static Site.
- Backend: Render Web Service.
- Database: PostgreSQL configured through the backend database connection environment variable.

### Database Configuration

AUREV supports PostgreSQL for production deployment.

The Django settings also provide SQLite as a local development fallback when `DATABASE_URL` is not configured.

For production, configure `DATABASE_URL` with your PostgreSQL connection string.


Production URLs:

- Storefront: https://aurev-frontend.onrender.com
- Backend: https://aurev-backend.onrender.com

## Sample Demonstration

1. Open the AUREV storefront.
2. Search for a product using the AI Product Finder.
3. Select a Coming Soon product.
4. Click Notify Me.
5. Open the AUREV Analytics dashboard.
6. Verify the total interests and unique shoppers.
7. Register interest in the same product again using the same shopper identity.
8. Verify that the analytics count does not increase.

## Project Objective

The objective of AUREV is to demonstrate full-stack web development, product discovery, database-backed customer interest tracking, duplicate prevention, and data-driven business analytics through a modern e-commerce experience.

---

## Notes for the Reviewer

### Design and Implementation Decisions

AUREV uses a premium, minimal visual design with responsive product cards to make the collection easy to explore on desktop and mobile.

Customer interests are stored in PostgreSQL through the Django REST API. A unique product-and-shopper constraint prevents duplicate interest records.

The product finder uses rule-based natural-language parsing to identify product category, colour, and maximum price. It uses the same product catalogue as the storefront and does not require an external AI API key.

### Known Demo Limitations

- The product finder currently uses rule-based parsing rather than an external generative AI model.
- Product images depend on their configured image-hosting URLs being available.
- The catalogue contains fictional sample products and prices for demonstration purposes.
- The Notify Me feature records interest; it does not send actual email notifications.


**AUREV — Modern Menswear. Timeless Intent.**