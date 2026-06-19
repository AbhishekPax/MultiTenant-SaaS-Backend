# Multi-Tenant Customer Profile Management System

A high-performance, robust Node.js / Express backend built with TypeScript, Sequelize, and PostgreSQL. The application is designed for multi-tenant setups where different businesses can define their own custom customer profile schemas dynamically.

## 🚀 Key Features

* **Multi-Tenancy with Strict Isolation**: Tenants (businesses) are isolated using custom request headers (`x-tenant-name`). Authentication tokens bind customer/user context directly to their specific tenant.
* **Dynamic Customer Schema Engine**: Rather than using a fixed database structure, businesses define their own custom data models (types, validations, required properties, and nested group structures).
* **Deep Schema Validation Utility**: A recursive, high-performance validation utility validating nested data structures down to arrays and complex nested objects (e.g. `address.pincode`), returning detailed, path-mapped validation error messages.
* **Non-Blocking Asynchronous Bulk Uploads**:
  * Bulk uploads are handled by uploading `.xlsx` (Excel) spreadsheets.
  * The server replies instantly with `202 Accepted` and processes the file in the background, keeping the API responsive for other users.
  * Leverages sequential batch processing (`BATCH_SIZE = 100`) to avoid Node.js memory exhaustion (OOM) and database connection pool locks.
  * Automatically generates and formats Excel error reports (`error_report_<id>.xlsx`) containing the original uploaded rows alongside a calculated `row_number` and a detailed `errors` column.
* **Security & Reliability**: Configured with security headers (Helmet), Cross-Origin Resource Sharing (CORS), and API Rate Limiting to prevent denial of service (DoS) attacks.

---

## 🛠️ Tech Stack

* **Runtime & Language**: Node.js, TypeScript (Strict Typing)
* **Web Framework**: Express.js
* **ORM**: Sequelize
* **Database**: PostgreSQL
* **File Processing**: SheetJS (`xlsx`), Multer (file parsing)
* **Security**: Helmet, CORS, Express Rate Limit
* **Documentation**: Swagger UI (`swagger-jsdoc`)

---

## 📂 Project Structure

```text
src/
├── @types/          # Custom TypeScript type overrides
├── config/          # Configurations (Database, Sequelize, Multer, Swagger)
├── controllers/     # Express route controller handlers
├── middlewares/     # Middleware (CORS, Rate Limiting, Auth, Validate, Error Handlers)
├── migrations/      # Database schema migrations
├── models/          # Sequelize models (Business, Customer, BulkUpload)
├── routes/          # API route definitions
├── seeders/         # Database initial seeds
├── services/        # Core business logic layer
├── types/           # TS Interfaces & Enums (API request/response DTOs, schemas)
├── utils/           # Utility helpers (Custom Error classes, dynamic validator)
└── validators/      # HTTP Request validation middleware
```

---

## ⚙️ Getting Started

### 1. Configure Environments
Copy the environment template files and add your local configuration parameters:
```bash
cp .env.example .env
cp .env.test.example .env.test
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Migrations & Seed Database
```bash
npm run db:migrate
npm run db:seed
```

### 4. Start Development Server
```bash
npm run dev
```
The server will start on port `3000` (or the configured `PORT`). You can access the interactive Swagger documentation at `http://localhost:3000/api-docs`.

---

## 🔒 Multi-Tenant Context & Headers

Most customer operations require identifying the active business tenant. This is handled using the **`x-tenant-name`** HTTP header:

| Header Name | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `x-tenant-name` | `string` | The unique URL-friendly name of the tenant | `acme-logistics` |

If this header is missing or incorrect on tenant-dependent endpoints, the server returns a `400 Bad Request` or `404 Not Found` response.
