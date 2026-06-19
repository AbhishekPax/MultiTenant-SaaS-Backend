# Technical Interview Q&A Prep Guide

This guide compiles critical architectural questions, design decisions, and database concepts that an interviewer is likely to ask about this project.

---

### Q1: How does your multi-tenant design work? How is tenant isolation enforced?
* **Answer**: The system uses a **Shared Database, Shared Schema** multi-tenant approach. Tenants are stored in the `Businesses` table. 
* Isolation is enforced at two levels:
  1. **HTTP Headers**: For unauthenticated endpoints (like registering or logging in a customer), the client must supply the `x-tenant-name` custom header. The controller resolves the active business ID using this header name.
  2. **JWT Claims / Database Queries**: Authenticated requests decode the customer's JWT token, which contains the `business_id`. Every single query retrieving, creating, or updating customers contains a strict SQL `WHERE business_id = :businessId` condition. Customers can never access data belonging to another tenant.

---

### Q2: Explain your dynamic schema validation engine. How does recursion help you validate complex customer profiles?
* **Answer**: Because each tenant defines their own customer fields (e.g. text, numbers, emails, phone numbers, or nested objects like `address`), we cannot use static request validations.
* We created a dynamic schema validator (`validateProfileData`) in `utils/`.
* **How the recursion works**:
  * The schema is an array of field definitions.
  * For simple types (TEXT, NUMBER, etc.), we apply regex patterns, min/max checks, or email patterns.
  * If a field type is `GROUP` (a nested JSON object), we perform recursive validation. The validator checks if the value is a valid object, then invokes `validateProfileData` again, passing the group's `sub_fields`, the nested value, and the updated path (e.g. `"address"` as the `parentPath`).
  * If validation fails inside the group, errors are returned mapped to the nested path (`"address.pincode"`), making it clear to the client exactly which sub-property failed validation.

---

### Q3: How do you handle large Excel bulk uploads without blocking the Node.js event loop?
* **Answer**: Node.js is single-threaded. If we synchronously read, parsed, validated, and saved thousands of rows from an Excel file, the server would freeze and fail to handle any other requests during that time.
* To prevent this:
  1. The controller receives the file upload request via `multer` (which streams the file to disk).
  2. It creates a `BulkUpload` log entry with the status set to `pending`.
  3. It triggers the background execution of `processFile` **without** using the `await` keyword.
  4. The controller immediately returns a `202 Accepted` response with the `upload_id`.
  5. Because the Promise is left to run asynchronously, execution control returns to Node's event loop, keeping the API responsive. The client polls the status using `/api/v1/bulk-upload/:id/status`.

---

### Q4: How does batching prevent memory exhaustion and database lockouts?
* **Answer**:
  * **Memory Exhaustion (OOM)**: Reading a massive Excel spreadsheet (e.g. 50,000 rows) can exceed Node's heap limit if we try to allocate and process all rows simultaneously. By processing rows in chunks of `100`, Node only maintains a small active memory footprint. Once each chunk completes, its references are released, allowing the Garbage Collector to free the heap.
  * **Database Lockouts**: Triggering thousands of database writes in parallel will immediately drain the Sequelize connection pool, causing query timeouts. It also creates extensive table locks, preventing other users from reading or writing. Processing in sequential batches of `100` maintains a low connection overhead, avoids deadlocks, and keeps database throughput available for real-time traffic.

---

### Q5: How do you format and return the error reports when Excel rows fail validation?
* **Answer**:
  * We process rows batch by batch. If a row has validation failures (e.g., dynamic schema validation fails or a duplicate email is found), we increment the `failed_rows` count and add the failure description to a collection.
  * Once the upload completes, if there are failures, we create a new Excel spreadsheet under `uploads/errors/error_report_<upload_id>.xlsx` using SheetJS (`xlsx`).
  * The spreadsheet contains:
    1. A calculated `row_number` representing the original physical line of the Excel sheet.
    2. All original data columns uploaded by the user so they can recognize their data.
    3. An `errors` column detailing the validation failures (e.g., `email: Email must be a valid email address | address.pincode: pincode must be exactly 6 digits`).
  * The business can download this spreadsheet directly via `/api/v1/bulk-upload/:id/errors`.

---

### Q6: Why did you place `schema-validator.ts` in the `utils/` folder instead of `validators/`?
* **Answer**:
  * Files in the `validators/` directory contain Express router-level middleware (using `express-validator`). They inspect incoming HTTP requests *before* controllers run, checking for basic route parameters or body presence.
  * `schema-validator.ts` is a core utility engine. It doesn't bind to Express request objects. Instead, it is invoked inside the service layer (like `CustomerService` and `BulkUploadService`). Placing it in `utils/` ensures separation of concerns and lets us run the validator independent of the transport layer (e.g. we could reuse the same validator in a CLI command, message broker, or cron job).

---

### Q7: If a database error or database disconnection occurs in the middle of a bulk upload, how does your system handle it?
* **Answer**: 
  * The upload processing is wrapped in a `try/catch` block for each row/batch.
  * If a query fails, the error is caught, and the database status of the bulk upload record is updated to `FAILED` or `PARTIAL` depending on when the failure occurred.
  * This prevents the background task from crashing the Node.js process and ensures the user can see that the upload failed.
