# KGMS Energy ERP – Functional Requirements Document
**Version:** 1.0  
**Date:** November 2026  
**Status:** Approved for Phase 02

---

## 1. Project Identity

| Attribute | Value |
|---|---|
| Application Name | KGMS Energy ERP Management System |
| Company | KGMS Energy Private Limited |
| Technology Stack | MERN (MongoDB · Express.js · React.js · Node.js) |
| Business Editions | Honda · Cummins · Solar |
| Build Tool | Vite |
| UI Framework | Tailwind CSS |

---

## 2. Business Context

KGMS Energy Private Limited operates across three distinct business lines:

- **Honda** – Honda generator sales, distribution and servicing
- **Cummins** – Cummins generator sales, distribution and servicing
- **Solar** – Solar product sales, installation and maintenance

All three lines share customers, employees and financial infrastructure but require independent data visibility, controlled by role and business-edition permissions.

---

## 3. High-Level Functional Requirements

### 3.1 Centralized Authentication
- Single login for all business editions and roles
- JWT-based stateless authentication with refresh token strategy
- Role-based and action-level access control
- Business-edition-level data isolation enforced at the backend query layer
- Password hashing (bcrypt), session management, login history, failed-login monitoring

### 3.2 Module Access Control
Every user is assigned:
- **Module permissions** – which modules they may open
- **Action permissions** per module – View / Create / Edit / Delete / Approve / Export / Assign / Configure
- **Business edition access** – Honda and/or Cummins and/or Solar (or All)

---

## 4. Module-Wise Functional Requirements

---

### MODULE 01 – CRM & Sales Management

**Purpose:** Manage the full customer and lead lifecycle from first contact to qualified opportunity.

| ID | Requirement |
|---|---|
| CRM-01 | Register customer enquiries with contact details, source and requirement category |
| CRM-02 | Categorize enquiries: Generator, Solar, Spare Parts, Service |
| CRM-03 | Assign enquiries to salespersons |
| CRM-04 | Record and schedule follow-ups with dates and notes |
| CRM-05 | Log all customer interactions with timestamps |
| CRM-06 | Track enquiry status through a defined pipeline |
| CRM-07 | Qualify an opportunity and initiate quotation creation |
| CRM-08 | Record customer acceptance or rejection per opportunity |
| CRM-09 | Convert a qualified opportunity into a sales order reference |
| CRM-10 | Provide a 360-degree customer profile view |
| CRM-11 | Capture GSTIN for GST-registered business customers |
| CRM-12 | Search, filter and paginate all records |

**Enquiry Status Flow:** New → Assigned → In Discussion → Qualified → Quotation Sent → Won → Lost → On Hold

**Key Fields:** Customer ID, name, company, mobile, email, address, GSTIN, enquiry source, enquiry type, business edition, requirement description, assigned employee, priority, follow-up date, status.

---

### MODULE 02 – Quotation Management

**Purpose:** Provide a single quotation engine across all three business editions.

| ID | Requirement |
|---|---|
| QT-01 | Create quotations linked to a customer enquiry |
| QT-02 | Select business edition per quotation |
| QT-03 | Add multiple line items (products, generators, services, accessories) |
| QT-04 | Configure quantity, unit price and discount per line |
| QT-05 | Calculate GST automatically from configurable HSN codes and tax rates |
| QT-06 | Add payment terms, delivery terms and validity period |
| QT-07 | Submit quotation for internal approval where required |
| QT-08 | Generate a branded PDF quotation |
| QT-09 | Record customer response: Accepted / Rejected / Negotiation Requested / Revised |
| QT-10 | Create a revision preserving the full previous version |
| QT-11 | Convert an accepted and approved quotation to a sales order |
| QT-12 | Maintain complete version and approval history |
| QT-13 | GST rates and HSN codes must be configurable via admin settings, never hardcoded |

**Quotation Status Flow:** Draft → Submitted → Under Approval → Approved → Sent to Customer → Accepted → Rejected → Revised → Converted → Expired → Cancelled

---

### MODULE 03 – Generator Sales Management

**Purpose:** Manage the complete generator sales lifecycle from order confirmation to customer handover.

| ID | Requirement |
|---|---|
| GS-01 | Create sales orders from accepted quotations |
| GS-02 | Capture generator model, kVA rating, serial number and configuration |
| GS-03 | Allocate specific generator units from inventory |
| GS-04 | Record delivery scheduling and actual delivery date |
| GS-05 | Schedule and record installation with technician assignment |
| GS-06 | Record commissioning checklist and results |
| GS-07 | Capture customer handover confirmation |
| GS-08 | Register warranty information on handover |
| GS-09 | Register all installed components per generator at handover |
| GS-10 | Support AMC initiation from sales order completion |
| GS-11 | Each generator must carry a unique internal equipment ID |
| GS-12 | Maintain complete history per generator unit |

**Sales Order Status Flow:** Confirmed → Allocated → Delivery Scheduled → Delivered → Installation Scheduled → Installation In Progress → Commissioning → Handed Over → Closed

---

### MODULE 04 – Inventory Management

**Purpose:** Manage products, spare parts, stock levels, purchases and all stock movements.

| ID | Requirement |
|---|---|
| INV-01 | Maintain configurable product categories and subcategories |
| INV-02 | Create products with SKU, HSN, GST rate, unit of measure, purchase price and selling price |
| INV-03 | Support custom product attributes per category |
| INV-04 | Maintain supplier records |
| INV-05 | Record stock inward against purchase orders or direct GRN |
| INV-06 | Record stock outward against approved sales or service orders |
| INV-07 | Support stock adjustments with reason code and approver |
| INV-08 | Support stock transfers between locations or warehouses |
| INV-09 | Configure minimum stock levels and generate reorder alerts |
| INV-10 | Track expiry dates for eligible stock items held in warehouse |
| INV-11 | Prevent negative stock without an explicit override permission |
| INV-12 | Maintain a complete stock transaction ledger per product |
| INV-13 | Provide stock valuation and movement reports |

**Critical distinction:** Warehouse stock expiry (INV-10) is entirely separate from customer-installed generator component lifecycle tracking (Module 07).

---

### MODULE 05 – Service Management

**Purpose:** Register, assign, schedule and execute service requests for all supported equipment.

| ID | Requirement |
|---|---|
| SVC-01 | Register service requests linked to a customer and equipment unit |
| SVC-02 | Classify service type: Preventive / Breakdown / AMC Visit / Warranty Claim / Paid Service |
| SVC-03 | Validate AMC or warranty coverage at registration time |
| SVC-04 | Assign technicians to service requests |
| SVC-05 | Schedule service visits with date and time slot |
| SVC-06 | Record diagnosis, work performed and observations |
| SVC-07 | Record spare parts consumed with quantity and price |
| SVC-08 | Calculate service charges where applicable |
| SVC-09 | Generate a detailed service report |
| SVC-10 | Capture customer digital signature on service completion |
| SVC-11 | Maintain complete service history per generator unit |
| SVC-12 | Generate follow-up reminders and next service notifications |

**Service Status Flow:** New → Under Review → Assigned → Scheduled → In Progress → Waiting for Parts → On Hold → Completed → Cancelled

---

### MODULE 06 – AMC & Warranty Management

**Purpose:** Manage warranty coverage, AMC contracts, preventive maintenance schedules and renewal workflows.

| ID | Requirement |
|---|---|
| AMC-01 | Register warranty for each purchased generator with start and end dates |
| AMC-02 | Define warranty coverage scope and exclusions |
| AMC-03 | Register AMC contracts with separate coverage rules from warranty |
| AMC-04 | Configure contract duration, service frequency and coverage inclusions |
| AMC-05 | Auto-generate preventive maintenance visit schedules |
| AMC-06 | Track each scheduled maintenance visit status |
| AMC-07 | Process warranty claims with approval and rejection workflow |
| AMC-08 | Monitor contract and warranty expiry |
| AMC-09 | Generate renewal reminders at configurable intervals before expiry |
| AMC-10 | Record customer renewal decision and process renewal contracts |
| AMC-11 | Maintain full contract and claim history |

**AMC Contract Status Flow:** Draft → Active → Suspended → Renewed → Expired → Terminated  
**Warranty Status Flow:** Active → Claimed → Expired → Voided

---

### MODULE 07 – Component Lifecycle Management

**Purpose:** Track each component installed inside a customer's generator independently through its full service life.

| ID | Requirement |
|---|---|
| CLM-01 | Register components installed in a specific customer generator |
| CLM-02 | Record component serial number, installation date and technician |
| CLM-03 | Configure service interval per component type (e.g. 250 hours / 6 months) |
| CLM-04 | Configure expected lifecycle or expiry period per component |
| CLM-05 | Calculate next service due date per component independently |
| CLM-06 | Monitor component status and generate due-service alerts |
| CLM-07 | Notify the responsible employee when a component is due |
| CLM-08 | Record service or replacement activity per component |
| CLM-09 | Servicing one component must never reset another component's schedule |
| CLM-10 | Maintain complete history per component including replacements |
| CLM-11 | Support obsolete component workflow with outcome classification |
| CLM-12 | Recommend alternative components for obsolete items |

**Component Types (configurable):** Engine Oil · Oil Filter · Fuel Filter · Air Filter · Coolant · Battery · Belt · Injector · others

**Component Status:** Active → Due for Service → Overdue → Replaced → Expired → Obsolete

**Critical rule:** Every component has an independent lifecycle. No shared reset logic.

---

### MODULE 08 – Billing & Finance Management

**Purpose:** Provide centralized financial visibility by integrating with the company's existing external billing software.

| ID | Requirement |
|---|---|
| BF-01 | Import or synchronize invoice records from external billing software |
| BF-02 | Link imported invoices to customers and sales orders where possible |
| BF-03 | Retrieve and display payment records |
| BF-04 | Track paid, partially paid and outstanding amounts per customer |
| BF-05 | Monitor customer receivables |
| BF-06 | Monitor vendor payables where data is available |
| BF-07 | Reconcile imported financial records against ERP transactions |
| BF-08 | Generate financial summaries and reports |
| BF-09 | Export management finance reports |
| BF-10 | Provide GST summary reports usable for return filing |

**Critical rule:** The ERP does not generate invoices. Invoice generation remains in the external billing software. The ERP only receives and displays billing data via an integration adapter.

**Integration approach:** Build a modular billing adapter. Until actual API credentials are provided, the adapter uses mock data clearly labelled as such.

---

### MODULE 09 – Reports & Analytics Management

**Purpose:** Provide centralized business intelligence using data from all ERP modules plus the external billing integration.

| ID | Requirement |
|---|---|
| RPT-01 | Executive dashboard with live KPI metrics |
| RPT-02 | Sales reports: revenue, generators sold, by edition, by salesperson |
| RPT-03 | Enquiry and quotation conversion reports |
| RPT-04 | Inventory reports: stock levels, valuation, movement, low-stock |
| RPT-05 | Service reports: open requests, completed, SLA, technician performance |
| RPT-06 | AMC reports: active contracts, renewals due, revenue |
| RPT-07 | Warranty reports: active, claimed, expiring |
| RPT-08 | Component lifecycle reports: due, overdue, replaced |
| RPT-09 | Financial reports sourced from billing integration |
| RPT-10 | Custom report builder with filter and date range selection |
| RPT-11 | Export reports to PDF and Excel |
| RPT-12 | Scheduled report generation and distribution |
| RPT-13 | Drill-down from summary to source records |
| RPT-14 | All metrics calculated from live database records – no hardcoded values |

**Dashboard KPIs:** Total Revenue (YTD) · Generators Sold · Enquiries · Quotation Conversion Rate · Active Service Requests · Completed Services · Active AMC Contracts · Upcoming Renewals · Inventory Value · Low Stock Count · Component Service Due · Outstanding Payments

---

### MODULE 10 – User & System Administration

**Purpose:** Centralized system administration, user lifecycle management, access control and audit management.

| ID | Requirement |
|---|---|
| ADM-01 | Create, edit, activate and deactivate user accounts |
| ADM-02 | Define and manage roles with customizable permission sets |
| ADM-03 | Assign module, action and business-edition permissions per role |
| ADM-04 | Assign department and role to each user |
| ADM-05 | Manage business-edition access per user |
| ADM-06 | Configure system-wide settings (GST rates, HSN codes, units, etc.) |
| ADM-07 | Configure workflow settings (approval requirements, escalation rules) |
| ADM-08 | Maintain audit logs for all sensitive operations |
| ADM-09 | Monitor login history and failed login attempts |
| ADM-10 | Manage departments and organizational structure |
| ADM-11 | Configure notification templates and delivery settings |
| ADM-12 | Monitor background job status and integration sync logs |
| ADM-13 | Support future SSO integration via configurable adapter |

---

## 5. Non-Functional Requirements

| Attribute | Requirement |
|---|---|
| Security | OWASP Top 10 mitigations, bcrypt, JWT, rate limiting, NoSQL injection protection |
| Performance | API responses under 300 ms for standard queries; pagination on all list endpoints |
| Scalability | Modular architecture, stateless backend, horizontally scalable |
| Availability | Architecture supports 99.5% uptime target |
| Maintainability | Module isolation, consistent patterns, documented APIs |
| Auditability | All create/update/delete on critical entities logged with actor and timestamp |
| Data Integrity | Mongoose schema validation + Joi/Zod application-layer validation |
| Browser Support | Chrome, Edge, Firefox (latest two major versions) |
| Responsiveness | Desktop primary; tablet and mobile layouts supported |

---

## 6. External Integration Points

| Integration | Status | Notes |
|---|---|---|
| External Billing Software | Pending – adapter built as mock | API docs and credentials required from business owner |
| Email Notifications | Pending | SMTP credentials required |
| SMS Notifications | Pending | Provider and credentials required |
| WhatsApp Notifications | Pending | Provider and credentials required |
| Cloud File Storage | Pending | Local storage used in development; adapter abstraction in place |
| SSO Provider | Future scope | Architecture supports it; not active until provider is configured |

---

## 7. Data Governance Rules

1. Every business record must carry a `businessEdition` field (HONDA / CUMMINS / SOLAR).
2. Backend queries must enforce edition-level filtering based on the authenticated user's access.
3. Users must not be able to access another edition's records by modifying request parameters.
4. Soft deletion must be used for customers, products, users, contracts and generator records.
5. All critical collections must carry `createdAt`, `updatedAt`, `createdBy` and `updatedBy` fields.
6. Audit logs must be append-only and must not be editable by any role.
