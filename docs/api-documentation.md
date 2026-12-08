# KGMS Energy ERP – REST API Route Map
**Version:** 1.0  
**Date:** November 2026  
**Base URL:** `/api/v1`  
**Auth:** Bearer JWT on all routes except `/auth/login` and `/auth/refresh`

---

## Conventions

**Response envelope (success):**
```json
{ "success": true, "message": "...", "data": {}, "meta": { "page": 1, "limit": 20, "total": 0, "totalPages": 0 } }
```

**Response envelope (error):**
```json
{ "success": false, "message": "...", "errors": [], "code": "ERROR_CODE" }
```

**Pagination query params:** `?page=1&limit=20`  
**Sorting:** `?sort=createdAt&order=desc`  
**Search:** `?search=<term>`  
**Edition filter:** `?edition=HONDA` (overrides to user's allowed editions if not specified)

**Permission notation:**  `[MODULE:ACTION]`  e.g. `[CRM:VIEW]`

---

## MODULE: AUTHENTICATION

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| POST | `/auth/login` | Login with email + password, returns accessToken + sets refreshToken cookie | No | — |
| POST | `/auth/logout` | Revoke refresh token, clear cookie | Yes | — |
| POST | `/auth/refresh` | Issue new accessToken using refreshToken cookie | No (cookie) | — |
| POST | `/auth/forgot-password` | Send password reset OTP/link | No | — |
| POST | `/auth/reset-password` | Reset password with token | No | — |
| POST | `/auth/change-password` | Change own password (authenticated) | Yes | — |
| GET | `/auth/me` | Get authenticated user profile + permissions | Yes | — |

---

## MODULE: CRM

### Customers

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/crm/customers` | List customers (paginated, filterable by edition/status/assignedTo) | CRM:VIEW |
| POST | `/crm/customers` | Create customer | CRM:CREATE |
| GET | `/crm/customers/:id` | Get customer detail + 360 view | CRM:VIEW |
| PUT | `/crm/customers/:id` | Update customer | CRM:EDIT |
| DELETE | `/crm/customers/:id` | Soft delete customer | CRM:DELETE |
| GET | `/crm/customers/:id/enquiries` | Get all enquiries for a customer | CRM:VIEW |
| GET | `/crm/customers/:id/generators` | Get all generators owned by customer | CRM:VIEW |
| GET | `/crm/customers/:id/interactions` | Get interaction history | CRM:VIEW |
| GET | `/crm/customers/:id/services` | Get service history | CRM:VIEW |

### Enquiries

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/crm/enquiries` | List enquiries (filterable by status/edition/assignedTo/priority) | CRM:VIEW |
| POST | `/crm/enquiries` | Create enquiry | CRM:CREATE |
| GET | `/crm/enquiries/:id` | Get enquiry detail | CRM:VIEW |
| PUT | `/crm/enquiries/:id` | Update enquiry | CRM:EDIT |
| POST | `/crm/enquiries/:id/assign` | Assign enquiry to salesperson | CRM:ASSIGN |
| POST | `/crm/enquiries/:id/qualify` | Mark enquiry as qualified | CRM:EDIT |
| POST | `/crm/enquiries/:id/close` | Close as Won/Lost with reason | CRM:EDIT |

### Interactions & Follow-ups

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| POST | `/crm/interactions` | Log customer interaction | CRM:CREATE |
| GET | `/crm/interactions/:customerId` | Get interactions for customer | CRM:VIEW |
| POST | `/crm/follow-ups` | Create follow-up reminder | CRM:CREATE |
| GET | `/crm/follow-ups/due` | Get follow-ups due today/this week | CRM:VIEW |
| PUT | `/crm/follow-ups/:id` | Update follow-up outcome | CRM:EDIT |

---

## MODULE: QUOTATION

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/quotations` | List quotations (filterable by status/edition/customer) | QUOTATION:VIEW |
| POST | `/quotations` | Create quotation from enquiry | QUOTATION:CREATE |
| GET | `/quotations/:id` | Get quotation with line items | QUOTATION:VIEW |
| PUT | `/quotations/:id` | Update draft quotation | QUOTATION:EDIT |
| DELETE | `/quotations/:id` | Soft delete draft quotation | QUOTATION:DELETE |
| POST | `/quotations/:id/submit` | Submit for approval | QUOTATION:CREATE |
| POST | `/quotations/:id/approve` | Approve quotation | QUOTATION:APPROVE |
| POST | `/quotations/:id/reject` | Reject with reason | QUOTATION:APPROVE |
| POST | `/quotations/:id/send` | Mark as sent to customer | QUOTATION:EDIT |
| POST | `/quotations/:id/response` | Record customer response | QUOTATION:EDIT |
| POST | `/quotations/:id/revise` | Create new revision (preserves current) | QUOTATION:CREATE |
| POST | `/quotations/:id/convert` | Convert accepted quotation to sales order | QUOTATION:APPROVE |
| GET | `/quotations/:id/pdf` | Generate and return PDF | QUOTATION:EXPORT |
| GET | `/quotations/:id/revisions` | Get all revisions for a quotation | QUOTATION:VIEW |

---

## MODULE: GENERATOR SALES

### Sales Orders

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/sales-orders` | List sales orders | GENERATOR_SALES:VIEW |
| POST | `/sales-orders` | Create sales order (from quotation) | GENERATOR_SALES:CREATE |
| GET | `/sales-orders/:id` | Get sales order detail | GENERATOR_SALES:VIEW |
| PUT | `/sales-orders/:id` | Update sales order | GENERATOR_SALES:EDIT |
| POST | `/sales-orders/:id/allocate` | Allocate generator unit from inventory | GENERATOR_SALES:EDIT |
| POST | `/sales-orders/:id/schedule-delivery` | Set delivery date and details | GENERATOR_SALES:EDIT |
| POST | `/sales-orders/:id/confirm-delivery` | Record actual delivery | GENERATOR_SALES:EDIT |
| POST | `/sales-orders/:id/schedule-installation` | Set installation date and technician | GENERATOR_SALES:ASSIGN |
| POST | `/sales-orders/:id/record-installation` | Record installation completion | GENERATOR_SALES:EDIT |
| POST | `/sales-orders/:id/commissioning` | Record commissioning results | GENERATOR_SALES:EDIT |
| POST | `/sales-orders/:id/handover` | Record customer handover + signature | GENERATOR_SALES:EDIT |
| POST | `/sales-orders/:id/close` | Close sales order | GENERATOR_SALES:APPROVE |

### Generators

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/generators` | List generators (filterable by customer/edition/status) | GENERATOR_SALES:VIEW |
| GET | `/generators/:id` | Get generator detail with full history | GENERATOR_SALES:VIEW |
| PUT | `/generators/:id` | Update generator details | GENERATOR_SALES:EDIT |
| GET | `/generators/:id/service-history` | Get complete service history | GENERATOR_SALES:VIEW |
| GET | `/generators/:id/components` | Get installed components | GENERATOR_SALES:VIEW |

---

## MODULE: INVENTORY

### Categories & Products

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/inventory/categories` | List all categories and subcategories | INVENTORY:VIEW |
| POST | `/inventory/categories` | Create category or subcategory | INVENTORY:CONFIGURE |
| PUT | `/inventory/categories/:id` | Update category | INVENTORY:CONFIGURE |
| GET | `/inventory/products` | List products (filterable by category/edition/active) | INVENTORY:VIEW |
| POST | `/inventory/products` | Create product | INVENTORY:CREATE |
| GET | `/inventory/products/:id` | Get product detail | INVENTORY:VIEW |
| PUT | `/inventory/products/:id` | Update product | INVENTORY:EDIT |
| DELETE | `/inventory/products/:id` | Soft delete product | INVENTORY:DELETE |

### Stock Operations

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/inventory/stock` | Get current stock balances | INVENTORY:VIEW |
| GET | `/inventory/stock/:productId` | Get stock balance for a product | INVENTORY:VIEW |
| POST | `/inventory/stock-in` | Record stock inward (GRN) | INVENTORY:CREATE |
| POST | `/inventory/stock-out` | Record stock outward | INVENTORY:EDIT |
| POST | `/inventory/adjustments` | Record stock adjustment | INVENTORY:APPROVE |
| POST | `/inventory/transfers` | Transfer stock between warehouses | INVENTORY:EDIT |
| GET | `/inventory/transactions` | Get stock transaction history | INVENTORY:VIEW |
| GET | `/inventory/low-stock` | Get products below minimum stock level | INVENTORY:VIEW |

### Suppliers & Warehouses

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/inventory/suppliers` | List suppliers | INVENTORY:VIEW |
| POST | `/inventory/suppliers` | Create supplier | INVENTORY:CREATE |
| PUT | `/inventory/suppliers/:id` | Update supplier | INVENTORY:EDIT |
| GET | `/inventory/warehouses` | List warehouses | INVENTORY:VIEW |
| POST | `/inventory/warehouses` | Create warehouse/location | INVENTORY:CONFIGURE |
| POST | `/inventory/purchase-records` | Record purchase | INVENTORY:CREATE |
| GET | `/inventory/purchase-records` | List purchase records | INVENTORY:VIEW |

---

## MODULE: SERVICE

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/services` | List service requests (filterable by status/type/technician/edition) | SERVICE:VIEW |
| POST | `/services` | Register new service request | SERVICE:CREATE |
| GET | `/services/:id` | Get service request detail | SERVICE:VIEW |
| PUT | `/services/:id` | Update service request | SERVICE:EDIT |
| POST | `/services/:id/assign` | Assign technician | SERVICE:ASSIGN |
| POST | `/services/:id/schedule` | Schedule visit with date/time | SERVICE:EDIT |
| POST | `/services/:id/start` | Mark service as In Progress | SERVICE:EDIT |
| POST | `/services/:id/add-parts` | Record parts consumed | SERVICE:EDIT |
| POST | `/services/:id/complete` | Complete service with findings | SERVICE:EDIT |
| POST | `/services/:id/report` | Generate service report | SERVICE:EDIT |
| POST | `/services/:id/signature` | Capture customer digital signature | SERVICE:EDIT |
| POST | `/services/:id/cancel` | Cancel service request | SERVICE:EDIT |
| GET | `/services/:id/report/pdf` | Download service report PDF | SERVICE:EXPORT |

---

## MODULE: AMC & WARRANTY

### Warranty

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/warranty` | List warranty records | AMC_WARRANTY:VIEW |
| POST | `/warranty` | Register warranty for generator | AMC_WARRANTY:CREATE |
| GET | `/warranty/:id` | Get warranty detail | AMC_WARRANTY:VIEW |
| PUT | `/warranty/:id` | Update warranty record | AMC_WARRANTY:EDIT |
| POST | `/warranty/claims` | Submit warranty claim | AMC_WARRANTY:CREATE |
| GET | `/warranty/claims/:id` | Get claim detail | AMC_WARRANTY:VIEW |
| POST | `/warranty/claims/:id/approve` | Approve warranty claim | AMC_WARRANTY:APPROVE |
| POST | `/warranty/claims/:id/reject` | Reject claim with reason | AMC_WARRANTY:APPROVE |
| GET | `/warranty/expiring` | Get warranties expiring within N days | AMC_WARRANTY:VIEW |

### AMC Contracts

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/amc` | List AMC contracts | AMC_WARRANTY:VIEW |
| POST | `/amc` | Create AMC contract | AMC_WARRANTY:CREATE |
| GET | `/amc/:id` | Get contract detail with schedule | AMC_WARRANTY:VIEW |
| PUT | `/amc/:id` | Update contract | AMC_WARRANTY:EDIT |
| POST | `/amc/:id/activate` | Activate contract | AMC_WARRANTY:APPROVE |
| POST | `/amc/:id/suspend` | Suspend contract | AMC_WARRANTY:APPROVE |
| POST | `/amc/:id/renew` | Create renewal contract | AMC_WARRANTY:CREATE |
| GET | `/amc/:id/schedule` | Get preventive maintenance schedule | AMC_WARRANTY:VIEW |
| PUT | `/amc/:id/schedule/:visitId` | Update visit status | AMC_WARRANTY:EDIT |
| GET | `/amc/expiring` | Get contracts expiring within N days | AMC_WARRANTY:VIEW |

---

## MODULE: COMPONENT LIFECYCLE

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/components/masters` | List component type master records | COMPONENT_LIFECYCLE:VIEW |
| POST | `/components/masters` | Create component type | COMPONENT_LIFECYCLE:CONFIGURE |
| PUT | `/components/masters/:id` | Update component type | COMPONENT_LIFECYCLE:CONFIGURE |
| GET | `/components` | List installed components (filterable by generator/status/due) | COMPONENT_LIFECYCLE:VIEW |
| POST | `/components` | Register installed component | COMPONENT_LIFECYCLE:CREATE |
| GET | `/components/:id` | Get component detail + history | COMPONENT_LIFECYCLE:VIEW |
| PUT | `/components/:id` | Update component intervals | COMPONENT_LIFECYCLE:EDIT |
| POST | `/components/:id/service` | Record service activity (resets due date) | COMPONENT_LIFECYCLE:EDIT |
| POST | `/components/:id/replace` | Replace component (closes old, opens new) | COMPONENT_LIFECYCLE:EDIT |
| POST | `/components/:id/obsolete` | Mark as obsolete with outcome | COMPONENT_LIFECYCLE:EDIT |
| GET | `/components/due` | List all components due or overdue | COMPONENT_LIFECYCLE:VIEW |
| GET | `/components/generator/:generatorId` | All components for a generator | COMPONENT_LIFECYCLE:VIEW |

---

## MODULE: BILLING & FINANCE

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/finance/invoices` | List external invoices (paginated) | FINANCE:VIEW |
| GET | `/finance/invoices/:id` | Get invoice detail | FINANCE:VIEW |
| POST | `/finance/sync` | Trigger billing data sync from external system | FINANCE:CONFIGURE |
| GET | `/finance/sync/logs` | Get billing sync history and status | FINANCE:VIEW |
| GET | `/finance/payments` | List payment records | FINANCE:VIEW |
| GET | `/finance/receivables` | Customer receivables summary | FINANCE:VIEW |
| GET | `/finance/receivables/:customerId` | Receivable detail for customer | FINANCE:VIEW |
| GET | `/finance/reconciliation` | Get reconciliation dashboard | FINANCE:VIEW |
| POST | `/finance/reconciliation/match` | Manually match invoice to ERP record | FINANCE:EDIT |
| GET | `/finance/gst-summary` | GST summary for selected period | FINANCE:EXPORT |
| GET | `/finance/reports/summary` | Financial summary report | FINANCE:EXPORT |

---

## MODULE: REPORTS & ANALYTICS

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/reports/dashboard` | Executive dashboard KPIs | REPORTS:VIEW |
| GET | `/reports/sales` | Sales report with filters | REPORTS:VIEW |
| GET | `/reports/enquiries` | Enquiry and conversion report | REPORTS:VIEW |
| GET | `/reports/quotations` | Quotation status report | REPORTS:VIEW |
| GET | `/reports/generators` | Generator sales report | REPORTS:VIEW |
| GET | `/reports/inventory` | Inventory valuation and movement | REPORTS:VIEW |
| GET | `/reports/service` | Service performance report | REPORTS:VIEW |
| GET | `/reports/amc` | AMC contract report | REPORTS:VIEW |
| GET | `/reports/warranty` | Warranty status report | REPORTS:VIEW |
| GET | `/reports/components` | Component lifecycle report | REPORTS:VIEW |
| GET | `/reports/finance` | Finance summary from billing data | REPORTS:VIEW |
| POST | `/reports/custom` | Execute custom report query | REPORTS:CREATE |
| GET | `/reports/export/:reportType` | Export report as PDF or Excel | REPORTS:EXPORT |
| GET | `/reports/configurations` | List saved report configs | REPORTS:VIEW |
| POST | `/reports/configurations` | Save report configuration | REPORTS:CREATE |
| GET | `/reports/scheduled` | List scheduled reports | REPORTS:VIEW |
| POST | `/reports/scheduled` | Create scheduled report | REPORTS:CONFIGURE |

---

## MODULE: ADMINISTRATION

### Users

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/admin/users` | List users (filterable by role/department/status) | ADMIN:VIEW |
| POST | `/admin/users` | Create user account | ADMIN:CREATE |
| GET | `/admin/users/:id` | Get user detail | ADMIN:VIEW |
| PUT | `/admin/users/:id` | Update user (role, permissions, editions) | ADMIN:EDIT |
| POST | `/admin/users/:id/activate` | Activate user | ADMIN:EDIT |
| POST | `/admin/users/:id/deactivate` | Deactivate user | ADMIN:EDIT |
| POST | `/admin/users/:id/reset-password` | Force password reset | ADMIN:EDIT |
| GET | `/admin/users/:id/login-history` | Get login history | ADMIN:VIEW |

### Roles & Departments

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/admin/roles` | List roles | ADMIN:VIEW |
| POST | `/admin/roles` | Create custom role | ADMIN:CREATE |
| PUT | `/admin/roles/:id` | Update role permissions | ADMIN:EDIT |
| DELETE | `/admin/roles/:id` | Delete non-system role | ADMIN:DELETE |
| GET | `/admin/departments` | List departments | ADMIN:VIEW |
| POST | `/admin/departments` | Create department | ADMIN:CREATE |
| PUT | `/admin/departments/:id` | Update department | ADMIN:EDIT |

### System Settings & Audit

| Method | Endpoint | Description | Permission |
|---|---|---|---|
| GET | `/admin/settings` | Get all system settings | ADMIN:VIEW |
| PUT | `/admin/settings/:key` | Update a setting | ADMIN:CONFIGURE |
| GET | `/admin/audit-logs` | Get audit log (filterable by actor/module/date) | ADMIN:VIEW |
| GET | `/admin/notifications` | Get notification log | ADMIN:VIEW |
| GET | `/admin/jobs` | Get scheduled job status | ADMIN:VIEW |
| POST | `/admin/jobs/:jobName/run` | Manually trigger a job | ADMIN:CONFIGURE |

---

## Middleware Chain (applied per route)

```
Request
  → rateLimiter
  → cors
  → helmet (security headers)
  → express.json()
  → verifyAccessToken        [all protected routes]
  → checkPermission(mod,act) [all protected routes]
  → checkEditionAccess       [all edition-scoped routes]
  → validateBody(schema)     [POST/PUT routes]
  → controller
  → auditLogger              [mutating operations]
  → responseFormatter
  → errorHandler
```
