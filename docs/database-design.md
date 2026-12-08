# KGMS Energy ERP – Database Design
**Version:** 1.0  
**Date:** November 2026  
**Status:** Approved for Phase 03

---

## 1. Collection Index

| # | Collection | Domain |
|---|---|---|
| 1 | users | Auth & Admin |
| 2 | roles | Auth & Admin |
| 3 | permissions | Auth & Admin |
| 4 | departments | Auth & Admin |
| 5 | sessions | Auth & Admin |
| 6 | auditLogs | Auth & Admin |
| 7 | systemSettings | Auth & Admin |
| 8 | notifications | Auth & Admin |
| 9 | customers | CRM |
| 10 | enquiries | CRM |
| 11 | customerInteractions | CRM |
| 12 | followUps | CRM |
| 13 | quotations | Quotation |
| 14 | quotationItems | Quotation |
| 15 | quotationRevisions | Quotation |
| 16 | quotationApprovals | Quotation |
| 17 | salesOrders | Generator Sales |
| 18 | generators | Generator Sales |
| 19 | generatorDeliveries | Generator Sales |
| 20 | installations | Generator Sales |
| 21 | commissioningRecords | Generator Sales |
| 22 | categories | Inventory |
| 23 | products | Inventory |
| 24 | suppliers | Inventory |
| 25 | warehouses | Inventory |
| 26 | stockBalances | Inventory |
| 27 | stockTransactions | Inventory |
| 28 | purchaseRecords | Inventory |
| 29 | serviceRequests | Service |
| 30 | serviceAssignments | Service |
| 31 | serviceVisits | Service |
| 32 | serviceReports | Service |
| 33 | serviceParts | Service |
| 34 | warrantyRecords | AMC & Warranty |
| 35 | warrantyClaims | AMC & Warranty |
| 36 | amcContracts | AMC & Warranty |
| 37 | amcSchedules | AMC & Warranty |
| 38 | renewalRecords | AMC & Warranty |
| 39 | componentMasters | Component Lifecycle |
| 40 | installedComponents | Component Lifecycle |
| 41 | componentServiceRecords | Component Lifecycle |
| 42 | componentReplacements | Component Lifecycle |
| 43 | externalInvoices | Finance |
| 44 | paymentRecords | Finance |
| 45 | reconciliationRecords | Finance |
| 46 | billingSyncLogs | Finance |
| 47 | reportConfigurations | Reports |
| 48 | scheduledReports | Reports |
| 49 | jobLogs | System |

---

## 2. Collection Relationship Diagram

```
users ─────────── roles ─────────── permissions
  │                  │
  │                  └── departments
  │
  ├──── enquiries ──────────────── customers
  │         │
  │         └──── quotations ───── quotationItems
  │                   │             quotationRevisions
  │                   │             quotationApprovals
  │                   │
  │                   └──── salesOrders ─────── generators
  │                               │                 │
  │                               │                 ├─── installedComponents
  │                               │                 │          │
  │                               │                 │          └─── componentServiceRecords
  │                               │                 │               componentReplacements
  │                               │                 │
  │                               │                 ├─── warrantyRecords
  │                               │                 │          └─── warrantyClaims
  │                               │                 │
  │                               │                 └─── amcContracts
  │                               │                          └─── amcSchedules
  │                               │                               renewalRecords
  │                               │
  │                               ├─── generatorDeliveries
  │                               ├─── installations
  │                               └─── commissioningRecords
  │
  └──── serviceRequests ─── serviceAssignments
            │                serviceVisits
            │                serviceReports
            └──── serviceParts ──── products
                                       │
                                  stockTransactions
                                  stockBalances
                                  purchaseRecords
                                  suppliers
                                  warehouses
                                  categories
```

---

## 3. Schema Definitions

### 3.1 users

```javascript
{
  _id:              ObjectId,
  employeeId:       String,         // unique, e.g. EMP-00001
  firstName:        String,
  lastName:         String,
  email:            String,         // unique, lowercase
  passwordHash:     String,         // bcrypt
  mobile:           String,
  role:             ObjectId,       // → roles
  department:       ObjectId,       // → departments
  allowedEditions:  [String],       // ['HONDA','CUMMINS','SOLAR']
  permissions:      {               // overrides on top of role defaults
    crm:              [String],
    quotations:       [String],
    generatorSales:   [String],
    inventory:        [String],
    service:          [String],
    amcWarranty:      [String],
    componentLifecycle:[String],
    finance:          [String],
    reports:          [String],
    administration:   [String]
  },
  isActive:         Boolean,        // default true
  isDeleted:        Boolean,        // soft delete
  lastLoginAt:      Date,
  passwordChangedAt:Date,
  profilePhoto:     String,         // storage key
  createdAt:        Date,
  updatedAt:        Date,
  createdBy:        ObjectId,       // → users
  updatedBy:        ObjectId
}
```

**Indexes:** `email` (unique), `employeeId` (unique), `role`, `isActive`

---

### 3.2 roles

```javascript
{
  _id:          ObjectId,
  name:         String,         // unique, e.g. 'Sales Manager'
  description:  String,
  isSystemRole: Boolean,        // system roles cannot be deleted
  defaultPermissions: {
    crm:              [String],
    quotations:       [String],
    generatorSales:   [String],
    inventory:        [String],
    service:          [String],
    amcWarranty:      [String],
    componentLifecycle:[String],
    finance:          [String],
    reports:          [String],
    administration:   [String]
  },
  createdAt:    Date,
  updatedAt:    Date,
  createdBy:    ObjectId
}
```

---

### 3.3 departments

```javascript
{
  _id:        ObjectId,
  name:       String,       // unique
  code:       String,       // unique, e.g. 'SALES'
  isActive:   Boolean,
  createdAt:  Date,
  updatedAt:  Date
}
```

---

### 3.4 sessions

```javascript
{
  _id:            ObjectId,
  user:           ObjectId,     // → users
  refreshToken:   String,       // hashed
  ipAddress:      String,
  userAgent:      String,
  isRevoked:      Boolean,
  expiresAt:      Date,
  createdAt:      Date
}
```

**Indexes:** `user`, `expiresAt` (TTL), `isRevoked`

---

### 3.5 auditLogs

```javascript
{
  _id:            ObjectId,
  actor:          ObjectId,     // → users (who performed the action)
  actorEmail:     String,       // denormalized for log integrity
  action:         String,       // 'CREATE' | 'UPDATE' | 'DELETE' | 'APPROVE' | 'LOGIN' | 'LOGOUT'
  module:         String,       // 'CRM' | 'QUOTATION' | etc.
  entityType:     String,       // collection name
  entityId:       ObjectId,
  previousValue:  Mixed,        // snapshot before change
  newValue:       Mixed,        // snapshot after change
  ipAddress:      String,
  userAgent:      String,
  businessEdition:String,
  timestamp:      Date
}
```

**Indexes:** `actor`, `module`, `entityType`, `entityId`, `timestamp`  
**Rule:** This collection is append-only. No update or delete operations permitted.

---

### 3.6 systemSettings

```javascript
{
  _id:        ObjectId,
  key:        String,       // unique, e.g. 'GST_RATES', 'HSN_CODES'
  value:      Mixed,
  group:      String,       // 'TAX' | 'INVENTORY' | 'SERVICE' | 'NOTIFICATION' | 'SYSTEM'
  label:      String,
  updatedAt:  Date,
  updatedBy:  ObjectId
}
```

**Seed entries:**
```
key: 'GST_RATES'       value: [{ rate: 5, label: '5% GST' }, { rate: 18, label: '18% GST' }]
key: 'CURRENCY'        value: { code: 'INR', symbol: '₹', locale: 'en-IN' }
key: 'TIMEZONE'        value: 'Asia/Kolkata'
key: 'PASSWORD_POLICY' value: { minLength: 8, requireUpper: true, requireNumber: true, requireSpecial: true }
key: 'SESSION_POLICY'  value: { singleSession: true, accessTokenExpiry: '15m', refreshTokenExpiry: '7d' }
key: 'AMC_REMINDER_DAYS' value: [90, 30]
key: 'LOW_STOCK_CHECK_HOUR' value: 2   // 2 AM IST
```

---

### 3.7 notifications

```javascript
{
  _id:            ObjectId,
  recipient:      ObjectId,       // → users
  type:           String,         // 'COMPONENT_DUE' | 'AMC_RENEWAL' | 'SERVICE_ASSIGNED' | ...
  title:          String,
  body:           String,
  relatedEntity:  String,         // collection name
  relatedId:      ObjectId,
  businessEdition:String,
  isRead:         Boolean,        // default false
  deliveredVia:   [String],       // ['IN_APP','EMAIL','SMS','WHATSAPP']
  createdAt:      Date,
  readAt:         Date
}
```

**Indexes:** `recipient`, `isRead`, `createdAt`

---

### 3.8 customers

```javascript
{
  _id:            ObjectId,
  customerId:     String,         // unique, e.g. CUST-00001
  firstName:      String,
  lastName:       String,
  companyName:    String,
  mobile:         String,
  alternateMobile:String,
  email:          String,
  address: {
    line1:        String,
    line2:        String,
    city:         String,
    state:        String,
    pincode:      String,
    country:      String
  },
  gstin:          String,
  businessEditions:[String],      // editions this customer has dealings in
  source:         String,         // 'WALK_IN' | 'REFERENCE' | 'ONLINE' | 'CAMPAIGN' | 'COLD_CALL'
  assignedTo:     ObjectId,       // → users (primary salesperson)
  tags:           [String],
  notes:          String,
  isActive:       Boolean,
  isDeleted:      Boolean,
  totalGenerators:Number,         // denormalized counter
  createdAt:      Date,
  updatedAt:      Date,
  createdBy:      ObjectId,
  updatedBy:      ObjectId
}
```

**Indexes:** `customerId` (unique), `mobile`, `email`, `gstin`, `assignedTo`, `businessEditions`

---

### 3.9 enquiries

```javascript
{
  _id:            ObjectId,
  enquiryId:      String,         // unique, e.g. ENQ-00001
  customer:       ObjectId,       // → customers
  businessEdition:String,         // 'HONDA' | 'CUMMINS' | 'SOLAR'
  enquiryType:    String,         // 'GENERATOR' | 'SOLAR' | 'SPARE_PARTS' | 'SERVICE'
  source:         String,
  priority:       String,         // 'LOW' | 'MEDIUM' | 'HIGH'
  requirementDescription: String,
  estimatedValue: Number,
  assignedTo:     ObjectId,       // → users
  status:         String,         // 'NEW' | 'ASSIGNED' | 'IN_DISCUSSION' | 'QUALIFIED' | 'QUOTATION_SENT' | 'WON' | 'LOST' | 'ON_HOLD'
  lostReason:     String,
  nextFollowUpDate:Date,
  qualifiedAt:    Date,
  convertedQuotation: ObjectId,   // → quotations (once created)
  convertedOrder: ObjectId,       // → salesOrders (once converted)
  isDeleted:      Boolean,
  createdAt:      Date,
  updatedAt:      Date,
  createdBy:      ObjectId,
  updatedBy:      ObjectId
}
```

**Indexes:** `enquiryId` (unique), `customer`, `assignedTo`, `status`, `businessEdition`, `nextFollowUpDate`

---

### 3.10 customerInteractions

```javascript
{
  _id:            ObjectId,
  customer:       ObjectId,
  enquiry:        ObjectId,       // optional
  interactionType:String,         // 'CALL' | 'EMAIL' | 'VISIT' | 'WHATSAPP' | 'NOTE'
  subject:        String,
  notes:          String,
  outcome:        String,
  nextAction:     String,
  nextActionDate: Date,
  recordedBy:     ObjectId,
  createdAt:      Date
}
```

---

### 3.11 quotations

```javascript
{
  _id:            ObjectId,
  quotationNumber:String,         // unique, e.g. QT-HONDA-2026-0001
  enquiry:        ObjectId,       // → enquiries
  customer:       ObjectId,       // → customers
  businessEdition:String,
  version:        Number,         // 1, 2, 3... (revision counter)
  parentQuotation:ObjectId,       // → quotations (if this is a revision)
  status:         String,         // 'DRAFT'|'SUBMITTED'|'UNDER_APPROVAL'|'APPROVED'|'SENT'|'ACCEPTED'|'REJECTED'|'REVISED'|'CONVERTED'|'EXPIRED'|'CANCELLED'
  validUntil:     Date,
  paymentTerms:   String,
  deliveryTerms:  String,
  notes:          String,
  subtotal:       Number,
  totalDiscount:  Number,
  totalTax:       Number,
  grandTotal:     Number,
  currency:       String,         // default 'INR'
  requiresApproval:Boolean,
  approvedBy:     ObjectId,
  approvedAt:     Date,
  sentAt:         Date,
  customerResponse: String,       // 'ACCEPTED'|'REJECTED'|'NEGOTIATION'
  customerResponseAt: Date,
  customerResponseNotes: String,
  convertedOrder: ObjectId,       // → salesOrders
  pdfStorageKey:  String,
  isDeleted:      Boolean,
  createdAt:      Date,
  updatedAt:      Date,
  createdBy:      ObjectId,
  updatedBy:      ObjectId
}
```

**Indexes:** `quotationNumber` (unique), `customer`, `enquiry`, `status`, `businessEdition`

---

### 3.12 quotationItems

```javascript
{
  _id:            ObjectId,
  quotation:      ObjectId,       // → quotations
  lineNumber:     Number,
  itemType:       String,         // 'PRODUCT'|'GENERATOR'|'SERVICE'|'ACCESSORY'
  product:        ObjectId,       // → products (optional for custom items)
  description:    String,
  hsnCode:        String,
  unit:           String,
  quantity:       Number,
  unitPrice:      Number,
  discountPercent:Number,
  discountAmount: Number,
  taxRate:        Number,         // GST %
  taxAmount:      Number,
  lineTotal:      Number,
  createdAt:      Date
}
```

---

### 3.13 quotationApprovals

```javascript
{
  _id:          ObjectId,
  quotation:    ObjectId,
  requestedBy:  ObjectId,
  requestedAt:  Date,
  approver:     ObjectId,
  action:       String,     // 'APPROVED'|'REJECTED'|'RETURNED'
  comments:     String,
  actedAt:      Date
}
```

---

### 3.14 salesOrders

```javascript
{
  _id:            ObjectId,
  orderNumber:    String,         // unique, e.g. SO-HONDA-2026-0001
  quotation:      ObjectId,       // → quotations
  customer:       ObjectId,       // → customers
  businessEdition:String,
  status:         String,         // 'CONFIRMED'|'ALLOCATED'|'DELIVERY_SCHEDULED'|'DELIVERED'|'INSTALLATION_SCHEDULED'|'INSTALLATION_IN_PROGRESS'|'COMMISSIONING'|'HANDED_OVER'|'CLOSED'
  orderedItems:   [{ product: ObjectId, description: String, quantity: Number, unitPrice: Number }],
  totalAmount:    Number,
  deliveryAddress:{},             // copied from customer at time of order
  expectedDeliveryDate: Date,
  actualDeliveryDate:   Date,
  installedBy:    ObjectId,       // → users (technician)
  installationDate:Date,
  handoverDate:   Date,
  handoverSignatureKey: String,   // storage key for digital signature
  notes:          String,
  isDeleted:      Boolean,
  createdAt:      Date,
  updatedAt:      Date,
  createdBy:      ObjectId,
  updatedBy:      ObjectId
}
```

**Indexes:** `orderNumber` (unique), `customer`, `quotation`, `status`, `businessEdition`

---

### 3.15 generators

```javascript
{
  _id:            ObjectId,
  equipmentId:    String,         // unique, e.g. GEN-HONDA-2026-0001
  serialNumber:   String,         // unique, manufacturer serial
  salesOrder:     ObjectId,       // → salesOrders
  customer:       ObjectId,       // → customers
  businessEdition:String,
  brand:          String,         // 'Honda'|'Cummins'
  model:          String,
  kvaRating:      Number,
  engineModel:    String,
  alternatorModel:String,
  panelType:      String,
  fuelType:       String,         // 'DIESEL'|'PETROL'|'GAS'
  color:          String,
  manufacturingYear: Number,
  installationAddress: {},
  installationDate:    Date,
  status:         String,         // 'ACTIVE'|'UNDER_SERVICE'|'DECOMMISSIONED'
  warrantyRecord: ObjectId,       // → warrantyRecords
  amcContract:    ObjectId,       // → amcContracts
  isDeleted:      Boolean,
  createdAt:      Date,
  updatedAt:      Date,
  createdBy:      ObjectId,
  updatedBy:      ObjectId
}
```

**Indexes:** `equipmentId` (unique), `serialNumber` (unique), `customer`, `salesOrder`, `businessEdition`

---

### 3.16 categories

```javascript
{
  _id:        ObjectId,
  name:       String,
  code:       String,         // unique
  parent:     ObjectId,       // → categories (null for top-level)
  level:      Number,         // 1 = category, 2 = subcategory
  attributes: [{ key: String, label: String, type: String, required: Boolean }],
  businessEditions: [String],
  isActive:   Boolean,
  createdAt:  Date,
  updatedAt:  Date
}
```

---

### 3.17 products

```javascript
{
  _id:            ObjectId,
  sku:            String,         // unique
  name:           String,
  description:    String,
  category:       ObjectId,       // → categories
  brand:          String,
  unit:           String,         // 'NOS'|'SET'|'MTR'|'KG'|'LTR'
  hsnCode:        String,
  gstRate:        Number,
  purchasePrice:  Number,
  sellingPrice:   Number,
  minimumStock:   Number,
  reorderQuantity:Number,
  imageKey:       String,
  businessEditions:[String],
  customAttributes:{},
  hasExpiry:      Boolean,
  isActive:       Boolean,
  isDeleted:      Boolean,
  createdAt:      Date,
  updatedAt:      Date,
  createdBy:      ObjectId,
  updatedBy:      ObjectId
}
```

**Indexes:** `sku` (unique), `category`, `businessEditions`, `isActive`

---

### 3.18 stockBalances

```javascript
{
  _id:        ObjectId,
  product:    ObjectId,     // → products
  warehouse:  ObjectId,     // → warehouses
  quantity:   Number,
  reservedQty:Number,       // allocated to confirmed orders, not yet dispatched
  updatedAt:  Date
}
```

**Indexes:** `product + warehouse` (unique compound)

---

### 3.19 stockTransactions

```javascript
{
  _id:            ObjectId,
  product:        ObjectId,
  warehouse:      ObjectId,
  transactionType:String,     // 'INWARD'|'OUTWARD'|'ADJUSTMENT'|'TRANSFER_IN'|'TRANSFER_OUT'
  quantity:       Number,
  balanceAfter:   Number,
  referenceType:  String,     // 'PURCHASE'|'SALES_ORDER'|'SERVICE_REQUEST'|'ADJUSTMENT'
  referenceId:    ObjectId,
  reason:         String,
  businessEdition:String,
  createdAt:      Date,
  createdBy:      ObjectId
}
```

**Indexes:** `product`, `warehouse`, `transactionType`, `createdAt`, `referenceId`

---

### 3.20 serviceRequests

```javascript
{
  _id:              ObjectId,
  serviceNumber:    String,         // unique, e.g. SVC-2026-0001
  customer:         ObjectId,
  generator:        ObjectId,       // → generators
  businessEdition:  String,
  serviceType:      String,         // 'PREVENTIVE'|'BREAKDOWN'|'AMC_VISIT'|'WARRANTY_CLAIM'|'PAID'
  reportedIssue:    String,
  priority:         String,         // 'LOW'|'MEDIUM'|'HIGH'|'CRITICAL'
  status:           String,         // 'NEW'|'UNDER_REVIEW'|'ASSIGNED'|'SCHEDULED'|'IN_PROGRESS'|'WAITING_FOR_PARTS'|'ON_HOLD'|'COMPLETED'|'CANCELLED'
  amcContract:      ObjectId,       // → amcContracts (if covered)
  warrantyRecord:   ObjectId,       // → warrantyRecords (if covered)
  coverageStatus:   String,         // 'AMC'|'WARRANTY'|'PAID'|'PENDING_VALIDATION'
  scheduledDate:    Date,
  completedAt:      Date,
  totalCharges:     Number,
  notes:            String,
  isDeleted:        Boolean,
  createdAt:        Date,
  updatedAt:        Date,
  createdBy:        ObjectId,
  updatedBy:        ObjectId
}
```

**Indexes:** `serviceNumber` (unique), `customer`, `generator`, `status`, `businessEdition`, `scheduledDate`

---

### 3.21 warrantyRecords

```javascript
{
  _id:            ObjectId,
  warrantyNumber: String,       // unique
  generator:      ObjectId,     // → generators
  customer:       ObjectId,
  businessEdition:String,
  startDate:      Date,
  endDate:        Date,
  coverageScope:  String,
  exclusions:     String,
  status:         String,       // 'ACTIVE'|'CLAIMED'|'EXPIRED'|'VOIDED'
  documentKey:    String,
  createdAt:      Date,
  updatedAt:      Date,
  createdBy:      ObjectId
}
```

---

### 3.22 amcContracts

```javascript
{
  _id:              ObjectId,
  contractNumber:   String,         // unique
  generator:        ObjectId,
  customer:         ObjectId,
  businessEdition:  String,
  contractType:     String,
  startDate:        Date,
  endDate:          Date,
  visitsPerYear:    Number,
  partsIncluded:    Boolean,
  labourIncluded:   Boolean,
  coverageDetails:  String,
  contractValue:    Number,
  status:           String,         // 'DRAFT'|'ACTIVE'|'SUSPENDED'|'RENEWED'|'EXPIRED'|'TERMINATED'
  previousContract: ObjectId,       // → amcContracts (renewal chain)
  documentKey:      String,
  remindersSent:    [{ daysBeforeExpiry: Number, sentAt: Date }],
  createdAt:        Date,
  updatedAt:        Date,
  createdBy:        ObjectId
}
```

---

### 3.23 componentMasters

```javascript
{
  _id:            ObjectId,
  name:           String,       // unique, e.g. 'Engine Oil'
  code:           String,       // unique
  description:    String,
  applicableEditions:[String],
  defaultServiceIntervalDays: Number,
  defaultLifecycleDays:       Number,
  isActive:       Boolean,
  createdAt:      Date,
  createdBy:      ObjectId
}
```

**Seed data:** Engine Oil, Oil Filter, Fuel Filter, Air Filter, Coolant, Battery, Drive Belt, Injector

---

### 3.24 installedComponents

```javascript
{
  _id:                ObjectId,
  componentMaster:    ObjectId,     // → componentMasters
  generator:          ObjectId,     // → generators
  customer:           ObjectId,
  businessEdition:    String,
  serialNumber:       String,
  partNumber:         String,
  brand:              String,
  installationDate:   Date,
  installedBy:        ObjectId,     // → users
  serviceIntervalDays:Number,       // per-instance override
  lifecycleDays:      Number,
  nextServiceDueDate: Date,         // calculated field
  expiryDate:         Date,         // installationDate + lifecycleDays
  status:             String,       // 'ACTIVE'|'DUE_FOR_SERVICE'|'OVERDUE'|'REPLACED'|'EXPIRED'|'OBSOLETE'
  lastServicedAt:     Date,
  replacedBy:         ObjectId,     // → installedComponents (successor)
  notes:              String,
  createdAt:          Date,
  updatedAt:          Date,
  createdBy:          ObjectId,
  updatedBy:          ObjectId
}
```

**Indexes:** `generator`, `customer`, `status`, `nextServiceDueDate`, `businessEdition`  
**Critical rule:** No cascade update logic. Each document is independent.

---

### 3.25 externalInvoices

```javascript
{
  _id:              ObjectId,
  externalId:       String,         // ID from billing software
  invoiceNumber:    String,
  customer:         ObjectId,       // → customers (linked if matched)
  salesOrder:       ObjectId,       // → salesOrders (linked if matched)
  businessEdition:  String,
  invoiceDate:      Date,
  dueDate:          Date,
  subtotal:         Number,
  taxAmount:        Number,
  totalAmount:      Number,
  paidAmount:       Number,
  outstandingAmount:Number,
  status:           String,         // 'UNPAID'|'PARTIAL'|'PAID'|'OVERDUE'|'CANCELLED'
  isMockData:       Boolean,        // true when adapter is in mock mode
  syncedAt:         Date,
  rawPayload:       Mixed,          // original data from billing system
  createdAt:        Date
}
```

---

## 4. Indexing Strategy

| Collection | Index Fields | Type |
|---|---|---|
| users | email | unique |
| users | employeeId | unique |
| sessions | expiresAt | TTL (auto-delete expired) |
| enquiries | customer, status, businessEdition | compound |
| enquiries | nextFollowUpDate | single (for job queries) |
| quotations | customer, status, businessEdition | compound |
| salesOrders | customer, status, businessEdition | compound |
| generators | serialNumber | unique |
| generators | customer, businessEdition | compound |
| installedComponents | generator, status | compound |
| installedComponents | nextServiceDueDate | single (for job queries) |
| serviceRequests | generator, status | compound |
| serviceRequests | scheduledDate | single |
| amcContracts | endDate, status | compound (for expiry jobs) |
| warrantyRecords | endDate, status | compound |
| stockBalances | product, warehouse | unique compound |
| stockTransactions | product, createdAt | compound |
| auditLogs | entityType, entityId | compound |
| notifications | recipient, isRead | compound |

---

## 5. Soft Deletion Strategy

Collections that use soft delete (`isDeleted: true`):
- users, customers, enquiries, quotations, salesOrders, generators, products, suppliers, serviceRequests, amcContracts, warrantyRecords, installedComponents

All queries in the service layer must include `{ isDeleted: { $ne: true } }` by default.  
Hard delete is never permitted via the API for any of these entities.

---

## 6. Auto-Increment ID Strategy

Human-readable IDs (e.g. `CUST-00001`, `ENQ-00001`) are generated by a utility function that:
1. Queries the collection for the highest existing numbered ID
2. Increments by 1
3. Zero-pads to 5 digits
4. Prefixes with the collection code and business-edition code where applicable

This avoids a separate counters collection while keeping IDs readable.

---

## 7. Business Edition Field Enforcement

Every collection that holds business data includes `businessEdition: String` with an enum validator:
```javascript
businessEdition: {
  type: String,
  enum: ['HONDA', 'CUMMINS', 'SOLAR'],
  required: true
}
```

The edition middleware injects a filter from the authenticated user's `allowedEditions` into every list/get query at the service layer.
