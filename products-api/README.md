# Products CRUD API

A production-ready, highly-structured Node.js Express REST API for managing a "Products" inventory resource, featuring MongoDB storage via Mongoose, strict validations, central error mapping, and structured logging.

---

## 🚀 Key Features

* **Complete RESTful CRUD**: Standard endpoints for Listing, Fetching, Creating, fully replacing (PUT), partially updating (PATCH), and deleting products.
* **Premium Query Capabilities**: Built-in support for search filtering, category filtering, sorting, and cursor-based pagination.
* **Mongoose Schema & Custom Validations**: Strict type enforcement, bounds checking, string trimming, enumeration limits, and customized regular expression checking for SKU numbers.
* **Centralized Error-Mapping Middleware**: Intercepts Mongoose validations, CastErrors, and MongoDB duplicate key conflicts to send beautiful, unified JSON error responses with appropriate HTTP codes.
* **Professional Logging Stack**: Integration of Morgan (HTTP request logs) and Winston (structured, colorized terminal outputs & permanent file persistence in `logs/combined.log` and `logs/error.log`).
* **Automated Postman Collection**: Ready-to-use testing file with post-response variables for smooth chaining.

---

## 🛠️ Technology Stack

* **Runtime**: [Node.js](https://nodejs.org/) (ES Modules configuration)
* **Framework**: [Express.js](https://expressjs.com/) (REST routing, body parsing)
* **Database Object Modeling**: [Mongoose](https://mongoosejs.com/) (MongoDB ODM)
* **Security & Utility**: [Helmet.js](https://helmetjs.github.io/) (HTTP security headers), [CORS](https://github.com/expressjs/cors) (Cross-Origin Resource Sharing)
* **Logging**: [Winston](https://github.com/winstonjs/winston), [Morgan](https://github.com/expressjs/morgan)
* **Development**: [Nodemon](https://nodemon.io/) (auto-restart)

---

## 📁 Project Structure

```text
products-api/
├── src/
│   ├── config/
│   │   ├── db.js             # Database connection & graceful lifecycles
│   │   └── logger.js         # Winston logger configuration
│   ├── controllers/
│   │   └── product.controller.js # Business logic for CRUD endpoints
│   ├── middlewares/
│   │   └── errorHandler.js   # Central error capture & formatter
│   ├── models/
│   │   └── product.model.js  # Product Mongoose Schema & pre-save hooks
│   ├── routes/
│   │   └── product.routes.js # Endpoint mapping
│   ├── app.js                # Express app setup and middleware stack
│   └── server.js             # Application runner and process safety
├── logs/                     # Log files directory (auto-created)
│   ├── combined.log          # All application logs
│   └── error.log             # Application error traces
├── .env                      # Local environment values (git ignored)
├── .env.example              # Environment variables template
├── package.json              # Dependencies and scripts
└── products-api.postman_collection.json # Ready-to-import Postman tests
```

---

## ⚙️ Prerequisites & Setup

### 1. Requirements
* [Node.js](https://nodejs.org/) (version 16 or higher)
* [MongoDB](https://www.mongodb.com/) (running locally on port `27017` or a MongoDB Atlas connection string)

### 2. Installation
Clone or navigate to the directory and install dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root of the project (or copy the example file):
```bash
cp .env.example .env
```
Ensure the configurations in `.env` match your environment:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/products-db
NODE_ENV=development
```

### 4. Running the Server

* **For Development (with hot reloading via Nodemon)**:
  ```bash
  npm run dev
  ```
* **For Production**:
  ```bash
  npm start
  ```

---

## 📋 API Route Specifications

| Method | Endpoint | Description | Query Parameters (Optional) |
|:---|:---|:---|:---|
| **GET** | `/health` | Server status and uptime monitoring | None |
| **POST** | `/api/products` | Create a new product | None |
| **GET** | `/api/products` | Retrieve all products (paginated) | `category`, `search`, `page`, `limit`, `sortBy`, `order` |
| **GET** | `/api/products/:id` | Fetch a single product details by ID | None |
| **PUT** | `/api/products/:id` | Replace all fields of a product by ID | None |
| **PATCH**| `/api/products/:id` | Update select fields of a product by ID | None |
| **DELETE**| `/api/products/:id` | Remove a product from the database | None |

---

## 📦 Product Data Schema

Products are structured in MongoDB using the following Mongoose attributes:

| Field | Type | Rules & Validations | Example |
|:---|:---|:---|:---|
| `name` | **String** | Required, Unique, Trimmed, Max 100 characters | `Premium Wireless Headphones` |
| `description`| **String** | Required, Trimmed, Max 1000 characters | `Noise-cancelling over-ear...` |
| `price` | **Number** | Required, Minimum value `0` (cannot be negative) | `199.99` |
| `category` | **String** | Required, Trimmed, Strict Enum (`Electronics`, `Clothing`, `Books`, `Home & Kitchen`, `Beauty`, `Sports & Outdoors`, `Other`) | `Electronics` |
| `stock` | **Number** | Required, Minimum `0`, Must be an **Integer** | `50` |
| `sku` | **String** | Required, Unique, Uppercased, Custom Regex Format: `XXX-YYYYY-ZZZ` (where X=Letters/Numbers, Y=5 Digits, Z=Letters/Numbers) | `ELE-98765-WHD` |
| `isActive` | **Boolean**| Optional, Defaults to `true` | `true` |
| `createdAt`| **Date** | Automatically generated timestamp | `2026-06-01T12:00:00.000Z` |
| `updatedAt`| **Date** | Automatically updated timestamp | `2026-06-01T12:15:00.000Z` |

---

## 🛡️ Error Response System

All request failures return formatted, human-readable JSON payloads carrying an HTTP status code, error type, and relevant failure descriptors.

### Example 1: Validation Error (Missing fields & Negative Price)
**Trigger**: Sending a POST request missing `description` and containing a negative `price`.
**Response (`HTTP 400 Bad Request`)**:
```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "Product description is required, Price cannot be negative"
  }
}
```

### Example 2: Duplicate Key Error
**Trigger**: Registering two products with the same unique `sku` or `name`.
**Response (`HTTP 400 Bad Request`)**:
```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "Duplicate field value entered: sku = 'ELE-98765-WHD'. Please use another value!"
  }
}
```

### Example 3: Resource Not Found / Invalid Format
**Trigger**: Calling `GET /api/products/invalid-id`
**Response (`HTTP 400 Bad Request` or `404 Not Found`)**:
```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "Resource not found with id of invalid-id"
  }
}
```

---

## 🧪 Testing with Postman

1. **Import the collection**: Import `products-api.postman_collection.json` directly into Postman.
2. **Variable management**: The collection defines:
   * `{{base_url}}`: Points to `http://localhost:5000` by default.
   * `{{product_id}}`: Empty by default.
3. **Execution Chaining**:
   * Run the **"Create Product (Valid)"** request.
   * The response script will parse the database `_id` and save it to `{{product_id}}`.
   * Subsequent GET, PUT, PATCH, and DELETE requests will run instantly on that new product without needing manual copying!
