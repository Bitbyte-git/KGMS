# KGMS Energy ERP – System Architecture
**Version:** 2.0  
**Date:** November 2026  
**Status:** Approved for Phase 03

---

## 1. Module Dependency Map

```
User & System Administration (Module 10)
        │  provides: users, roles, permissions, settings
        ▼
Authentication & Authorization
        │  provides: identity, JWT, edition filter
        ▼
CRM & Sales Management (Module 01)
        │  provides: customers, enquiries
        ▼
Quotation Management (Module 02) ◄── Inventory (products/pricing)
        │  provides: accepted quotations
        ▼
Generator Sales Management (Module 03) ◄── Inventory (stock allocation)
        │  provides: registered generators
        ├──► Component Lifecycle Management (Module 07)
        ├──► AMC & Warranty Management (Module 06)
        └──► Service Management (Module 05) ◄── Inventory (service parts)
                        │
                        ▼
               Billing & Finance Management (Module 08)
               ◄── External Billing Adapter
                        │
                        ▼
               Reports & Analytics Management (Module 09)
               ◄── all modules
```

### Build Order (Phase 06 onwards)
1. Administration + Authentication
2. CRM
3. Inventory (categories and products needed by Quotation)
4. Quotation
5. Generator Sales
6. Component Lifecycle
7. AMC & Warranty
8. Service
9. Finance
10. Reports

---

## 2. High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     BROWSER CLIENT                          │
│         React 18 + Vite + Tailwind CSS + Redux Toolkit      │
│         React Router v6 · React Hook Form · Recharts        │
│         Axios (with JWT interceptors)                       │
└──────────────────────────┬──────────────────────────────────┘
                           │  HTTPS / REST (JSON)
                           │  JWT Bearer Token
┌──────────────────────────▼──────────────────────────────────┐
│                   NODE.JS + EXPRESS.JS                      │
│   Port 5000 (dev) · Modular route/controller/service        │
│   Middleware: JWT · RBAC · Edition · Validation · Audit     │
│   Scheduled Jobs: node-cron                                 │
│   File Uploads: Multer                                      │
│   API Docs: Swagger UI (/api-docs)                          │
└──────────┬───────────────────────────┬───────────────────────┘
           │  Mongoose ODM             │  Adapters
┌──────────▼─────────┐    ┌────────────▼──────────────────────┐
│    MONGODB          │    │  External Billing Adapter          │
│  Collections: 49   │    │  File Storage Adapter              │
│  Soft delete        │    │  Notification Adapter              │
│  Audit fields       │    │  (all swappable, env-configured)   │
│  Edition indexes    │    └───────────────────────────────────┘
└────────────────────┘
```

---

## 3. Frontend Architecture

### 3.1 Folder Structure

```
client/
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── logos/
│       ├── kgms-logo.svg
│       ├── honda-logo.svg
│       ├── cummins-logo.svg
│       └── solar-logo.svg
│
├── src/
│   ├── app/
│   │   ├── store.js               # Redux store configuration
│   │   └── rootReducer.js
│   │
│   ├── assets/
│   │   └── images/
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Select.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Drawer.jsx
│   │   │   ├── Tooltip.jsx
│   │   │   ├── Spinner.jsx
│   │   │   ├── Alert.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   └── EmptyState.jsx
│   │   │
│   │   ├── tables/
│   │   │   ├── DataTable.jsx      # Sorting, pagination, search built in
│   │   │   ├── TableFilter.jsx
│   │   │   └── ExportButton.jsx
│   │   │
│   │   ├── forms/
│   │   │   ├── FormField.jsx
│   │   │   ├── DatePicker.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── SignatureCanvas.jsx
│   │   │   └── AddressForm.jsx
│   │   │
│   │   ├── charts/
│   │   │   ├── BarChart.jsx
│   │   │   ├── LineChart.jsx
│   │   │   ├── PieChart.jsx
│   │   │   └── KpiCard.jsx
│   │   │
│   │   └── layout/
│   │       ├── AppShell.jsx       # Main layout wrapper
│   │       ├── Sidebar.jsx
│   │       ├── Header.jsx
│   │       ├── Breadcrumb.jsx
│   │       ├── NotificationBell.jsx
│   │       ├── EditionSelector.jsx
│   │       ├── UserMenu.jsx
│   │       └── GlobalSearch.jsx
│   │
│   ├── layouts/
│   │   ├── AuthLayout.jsx         # Login/reset password
│   │   ├── MainLayout.jsx         # Authenticated shell
│   │   └── PrintLayout.jsx        # For PDF generation views
│   │
│   ├── navigation/
│   │   ├── routes.jsx             # All route definitions
│   │   ├── navConfig.js           # Sidebar nav items per module
│   │   └── ProtectedRoute.jsx     # Auth + permission guard
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── usePermission.js       # hasPermission(module, action)
│   │   ├── useEdition.js          # current active edition
│   │   ├── useApi.js              # generic data fetching hook
│   │   ├── useDebounce.js
│   │   └── usePagination.js
│   │
│   ├── services/                  # Axios API service layer
│   │   ├── api.js                 # Axios instance + interceptors
│   │   ├── auth.service.js
│   │   ├── crm.service.js
│   │   ├── quotation.service.js
│   │   ├── generatorSales.service.js
│   │   ├── inventory.service.js
│   │   ├── service.service.js
│   │   ├── amcWarranty.service.js
│   │   ├── componentLifecycle.service.js
│   │   ├── finance.service.js
│   │   ├── reports.service.js
│   │   └── admin.service.js
│   │
│   ├── store/
│   │   ├── slices/
│   │   │   ├── authSlice.js       # user, token, permissions
│   │   │   ├── editionSlice.js    # active edition
│   │   │   ├── notificationSlice.js
│   │   │   ├── crmSlice.js
│   │   │   ├── quotationSlice.js
│   │   │   ├── inventorySlice.js
│   │   │   ├── serviceSlice.js
│   │   │   └── uiSlice.js        # sidebar open/close, loading states
│   │   └── middleware/
│   │       └── apiMiddleware.js
│   │
│   ├── utils/
│   │   ├── formatters.js          # currency, date, number formatters
│   │   ├── idGenerator.js
│   │   ├── statusColors.js        # badge color map per status
│   │   ├── permissions.js         # permission constants
│   │   └── constants.js
│   │
│   ├── validations/
│   │   ├── auth.schema.js
│   │   ├── customer.schema.js
│   │   ├── enquiry.schema.js
│   │   ├── quotation.schema.js
│   │   └── ...                    # one per form
│   │
│   ├── modules/
│   │   ├── dashboard/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── components/
│   │   │   │   ├── KpiGrid.jsx
│   │   │   │   ├── RevenueChart.jsx
│   │   │   │   ├── ServicePerformance.jsx
│   │   │   │   ├── SalesPipeline.jsx
│   │   │   │   ├── UpcomingRenewals.jsx
│   │   │   │   ├── ComponentAlerts.jsx
│   │   │   │   └── QuickActions.jsx
│   │   │   └── hooks/
│   │   │       └── useDashboardData.js
│   │   │
│   │   ├── crm/
│   │   │   ├── pages/
│   │   │   │   ├── CustomersListPage.jsx
│   │   │   │   ├── CustomerDetailPage.jsx
│   │   │   │   ├── CustomerFormPage.jsx
│   │   │   │   ├── EnquiriesListPage.jsx
│   │   │   │   ├── EnquiryDetailPage.jsx
│   │   │   │   ├── EnquiryFormPage.jsx
│   │   │   │   └── FollowUpsPage.jsx
│   │   │   ├── components/
│   │   │   │   ├── CustomerCard.jsx
│   │   │   │   ├── Enquiry360View.jsx
│   │   │   │   ├── InteractionTimeline.jsx
│   │   │   │   └── EnquiryStatusBadge.jsx
│   │   │   └── hooks/
│   │   │       └── useCrmData.js
│   │   │
│   │   ├── quotations/
│   │   │   ├── pages/
│   │   │   │   ├── QuotationListPage.jsx
│   │   │   │   ├── QuotationDetailPage.jsx
│   │   │   │   ├── QuotationFormPage.jsx
│   │   │   │   └── QuotationPdfPage.jsx
│   │   │   └── components/
│   │   │       ├── LineItemsTable.jsx
│   │   │       ├── TaxSummary.jsx
│   │   │       ├── QuotationStatusFlow.jsx
│   │   │       └── RevisionHistory.jsx
│   │   │
│   │   ├── generator-sales/
│   │   ├── inventory/
│   │   ├── service/
│   │   ├── amc-warranty/
│   │   ├── component-lifecycle/
│   │   ├── finance/
│   │   ├── reports/
│   │   └── administration/
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                  # Tailwind base + design tokens
│
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

### 3.2 Design Token System (Tailwind config)

```javascript
// tailwind.config.js  –  color palette
colors: {
  brand: {
    porcelain:  '#F8F7F4',   // base background
    teal:       '#1A9B8C',   // primary accent (lagoon-teal)
    tealDark:   '#14786C',
    raspberry:  '#C0394B',   // danger / critical
    periwinkle: '#5B7FD4',   // info / link
    amber:      '#D97B2B',   // warning / pending
    slate:      '#374151',   // primary text
    muted:      '#6B7280',   // secondary text
    border:     '#E5E0D8',   // borders
    surface:    '#FFFFFF',   // card backgrounds
    hover:      '#F1EDE8',   // hover state
  }
}
```

### 3.3 Route Structure

```
/login                           → AuthLayout
/forgot-password                 → AuthLayout
/reset-password/:token           → AuthLayout

/ (authenticated, MainLayout)
  /dashboard                     → DashboardPage
  /crm
    /customers                   → CustomersListPage
    /customers/new               → CustomerFormPage
    /customers/:id               → CustomerDetailPage
    /customers/:id/edit          → CustomerFormPage
    /enquiries                   → EnquiriesListPage
    /enquiries/new               → EnquiryFormPage
    /enquiries/:id               → EnquiryDetailPage
    /follow-ups                  → FollowUpsPage
  /quotations
    /                            → QuotationListPage
    /new                         → QuotationFormPage
    /:id                         → QuotationDetailPage
    /:id/edit                    → QuotationFormPage
    /:id/pdf                     → QuotationPdfPage
  /sales-orders                  → (Generator Sales module)
  /generators
  /inventory
    /products
    /categories
    /stock
    /suppliers
  /services
  /amc-warranty
    /contracts
    /warranty
  /components
  /finance
  /reports
  /admin
    /users
    /roles
    /settings
    /audit-logs
```

---

## 4. Backend Architecture

### 4.1 Module Structure

```
server/
├── src/
│   ├── config/
│   │   ├── database.js            # Mongoose connection
│   │   ├── env.js                 # env validation (dotenv + joi)
│   │   ├── logger.js              # Winston logger
│   │   ├── swagger.js             # Swagger setup
│   │   └── constants.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js     # verifyAccessToken
│   │   ├── rbac.middleware.js     # checkPermission(module, action)
│   │   ├── edition.middleware.js  # injects req.editionFilter
│   │   ├── validate.middleware.js # validate(schema) factory
│   │   ├── audit.middleware.js    # writeAuditLog()
│   │   ├── rateLimiter.js
│   │   ├── upload.middleware.js   # Multer config
│   │   └── errorHandler.js
│   │
│   ├── utils/
│   │   ├── response.js            # success() / error() helpers
│   │   ├── pagination.js          # buildPaginationMeta()
│   │   ├── idGenerator.js         # generateHumanId(prefix, collection)
│   │   ├── dateHelpers.js
│   │   ├── tokenHelpers.js
│   │   └── passwordHelpers.js
│   │
│   ├── integrations/
│   │   ├── billing/
│   │   │   ├── billingAdapter.js  # interface
│   │   │   ├── mockBillingAdapter.js
│   │   │   └── index.js           # exports active adapter per env
│   │   ├── storage/
│   │   │   ├── storageAdapter.js  # interface
│   │   │   ├── localStorageAdapter.js
│   │   │   └── index.js
│   │   └── notifications/
│   │       ├── notificationAdapter.js
│   │       ├── consoleAdapter.js
│   │       ├── emailAdapter.js    # nodemailer (inactive until SMTP configured)
│   │       └── index.js
│   │
│   ├── jobs/
│   │   ├── scheduler.js           # registers all cron jobs
│   │   ├── componentDue.job.js    # daily at 06:00 IST
│   │   ├── amcExpiry.job.js       # daily at 06:30 IST
│   │   ├── warrantyExpiry.job.js  # daily at 07:00 IST
│   │   ├── lowStock.job.js        # daily at 02:00 IST
│   │   ├── followUpDue.job.js     # daily at 07:30 IST
│   │   └── billingSync.job.js     # every 6 hours
│   │
│   ├── database/
│   │   └── seeds/
│   │       ├── roles.seed.js
│   │       ├── permissions.seed.js
│   │       ├── departments.seed.js
│   │       ├── systemSettings.seed.js
│   │       ├── componentMasters.seed.js
│   │       └── superAdmin.seed.js
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   ├── auth.validation.js
│   │   │   └── auth.test.js
│   │   │
│   │   ├── users/
│   │   │   ├── user.routes.js
│   │   │   ├── user.controller.js
│   │   │   ├── user.service.js
│   │   │   ├── user.model.js
│   │   │   ├── role.model.js
│   │   │   ├── department.model.js
│   │   │   ├── session.model.js
│   │   │   ├── auditLog.model.js
│   │   │   ├── systemSetting.model.js
│   │   │   ├── notification.model.js
│   │   │   ├── user.validation.js
│   │   │   └── user.test.js
│   │   │
│   │   ├── crm/
│   │   │   ├── crm.routes.js
│   │   │   ├── crm.controller.js
│   │   │   ├── crm.service.js
│   │   │   ├── customer.model.js
│   │   │   ├── enquiry.model.js
│   │   │   ├── interaction.model.js
│   │   │   ├── followUp.model.js
│   │   │   ├── crm.validation.js
│   │   │   └── crm.test.js
│   │   │
│   │   ├── quotations/
│   │   ├── generator-sales/
│   │   ├── inventory/
│   │   ├── service/
│   │   ├── amc-warranty/
│   │   ├── component-lifecycle/
│   │   ├── finance/
│   │   ├── reports/
│   │   └── administration/
│   │
│   ├── app.js                     # Express app setup, middleware registration, route mounting
│   └── server.js                  # HTTP server bootstrap
│
├── .env.example
├── .gitignore
└── package.json
```

### 4.2 app.js Structure

```javascript
// 1. Security middleware (helmet, cors, rateLimiter)
// 2. Body parsers
// 3. Request logger
// 4. API versioned router (/api/v1)
//    - /auth
//    - /crm
//    - /quotations
//    - /sales-orders, /generators
//    - /inventory
//    - /services
//    - /warranty, /amc
//    - /components
//    - /finance
//    - /reports
//    - /admin
// 5. Swagger UI (/api-docs)
// 6. 404 handler
// 7. Global error handler
```

---

## 5. Authentication & Authorization Flow

```
─── LOGIN ──────────────────────────────────────────────────────
POST /api/v1/auth/login
  1. Validate email + password with Joi schema
  2. Find user by email (not deleted, not suspended)
  3. Compare password with bcrypt
  4. If failed: increment failedLoginCount, log audit
  5. If passed:
     a. Build permission object from role.defaultPermissions + user.permissions (overrides)
     b. Build JWT payload: { userId, role, permissions, allowedEditions }
     c. Sign accessToken (15 min)
     d. Sign refreshToken (7 days)
     e. Hash refreshToken, store in sessions collection
     f. Set refreshToken in httpOnly cookie
     g. Return accessToken + user profile in body
     h. Log successful login to auditLogs

─── AUTHENTICATED REQUEST ───────────────────────────────────────
Request with Bearer accessToken
  1. verifyAccessToken middleware:
     a. Extract Bearer token from Authorization header
     b. Verify JWT signature + expiry
     c. Attach decoded payload to req.user
  2. checkPermission(module, action) middleware:
     a. Check req.user.permissions[module] includes action
     b. If not: 403 Forbidden
  3. injectEditionFilter middleware (edition-scoped routes):
     a. req.editionFilter = { businessEdition: { $in: req.user.allowedEditions } }
     b. If ?edition param provided and within allowedEditions, narrow to that edition

─── TOKEN REFRESH ───────────────────────────────────────────────
POST /api/v1/auth/refresh
  1. Read refreshToken from httpOnly cookie
  2. Verify JWT signature + expiry
  3. Find matching session in sessions collection (not revoked, not expired)
  4. Issue new accessToken
  5. Optionally rotate refreshToken (re-hash and update session)
  6. Return new accessToken in body

─── LOGOUT ──────────────────────────────────────────────────────
POST /api/v1/auth/logout
  1. Read refreshToken cookie
  2. Mark session as revoked in sessions collection
  3. Clear cookie
  4. Log logout to auditLogs
```

---

## 6. Business Edition Data Isolation

```javascript
// edition.middleware.js
export const injectEditionFilter = (req, res, next) => {
  const userEditions = req.user.allowedEditions; // from JWT
  const requestedEdition = req.query.edition;

  if (requestedEdition) {
    if (!userEditions.includes(requestedEdition)) {
      return res.status(403).json({ success: false, message: 'Edition access denied' });
    }
    req.editionFilter = { businessEdition: requestedEdition };
  } else {
    req.editionFilter = { businessEdition: { $in: userEditions } };
  }
  next();
};

// Usage in service layer (every list/get method):
const records = await Enquiry.find({
  ...filters,
  ...req.editionFilter,    // ← always appended
  isDeleted: { $ne: true }
}).populate(...)
```

---

## 7. Background Jobs Schedule

| Job | Schedule (IST) | Purpose |
|---|---|---|
| `componentDue.job` | Daily 06:00 | Find components due in ≤7 days or overdue, create notifications |
| `amcExpiry.job` | Daily 06:30 | Find AMC contracts expiring in 90/30 days, create notifications |
| `warrantyExpiry.job` | Daily 07:00 | Find warranties expiring in 90/30 days, create notifications |
| `followUpDue.job` | Daily 07:30 | Find follow-ups due today, notify assigned salesperson |
| `lowStock.job` | Daily 02:00 | Find products below minimumStock, create notifications for Inventory Manager |
| `billingSync.job` | Every 6 hrs | Pull latest invoice and payment data from billing adapter |

Each job:
- Logs start and end to `jobLogs` collection
- Skips entities already notified within the notification window
- Catches and logs individual record failures without stopping the full job run

---

## 8. File Storage Abstraction

```javascript
// integrations/storage/storageAdapter.js
class StorageAdapter {
  async upload(buffer, filename, folder, mimeType) {}  // returns { key, url }
  async getSignedUrl(key, expiresIn)  {}               // returns temporary URL
  async delete(key)                   {}
}

// Active adapter selected by environment variable:
// STORAGE_ADAPTER=local  → LocalStorageAdapter  (dev)
// STORAGE_ADAPTER=s3     → S3StorageAdapter     (production)

// Files stored under folders:
// uploads/quotations/, uploads/service-reports/, uploads/signatures/
// uploads/customer-docs/, uploads/warranty-docs/, uploads/products/
```

---

## 9. Standard API Response Helpers

```javascript
// utils/response.js
export const success = (res, data, message = 'OK', statusCode = 200, meta = {}) => {
  return res.status(statusCode).json({ success: true, message, data, meta });
};

export const error = (res, message, statusCode = 400, errors = [], code = 'ERROR') => {
  return res.status(statusCode).json({ success: false, message, errors, code });
};
```

---

## 10. Package List

### Client (client/package.json)

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.26.0",
    "@reduxjs/toolkit": "^2.3.0",
    "react-redux": "^9.1.0",
    "axios": "^1.7.0",
    "react-hook-form": "^7.53.0",
    "@hookform/resolvers": "^3.9.0",
    "zod": "^3.23.0",
    "recharts": "^2.12.0",
    "date-fns": "^3.6.0",
    "react-hot-toast": "^2.4.1",
    "lucide-react": "^0.441.0"
  },
  "devDependencies": {
    "vite": "^5.4.0",
    "@vitejs/plugin-react": "^4.3.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

### Server (server/package.json)

```json
{
  "dependencies": {
    "express": "^4.21.0",
    "mongoose": "^8.7.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "joi": "^17.13.0",
    "multer": "^1.4.5",
    "node-cron": "^3.0.3",
    "helmet": "^8.0.0",
    "cors": "^2.8.5",
    "express-rate-limit": "^7.4.0",
    "morgan": "^1.10.0",
    "winston": "^3.14.0",
    "dotenv": "^16.4.0",
    "swagger-jsdoc": "^6.2.8",
    "swagger-ui-express": "^5.0.1",
    "nodemailer": "^6.9.0"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "supertest": "^7.0.0",
    "nodemon": "^3.1.0"
  }
}
```
