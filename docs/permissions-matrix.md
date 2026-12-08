# KGMS Energy ERP – Roles & Permissions Matrix
**Version:** 1.0  
**Date:** November 2026  
**Status:** Approved for Phase 02

---

## 1. Role Definitions

These are the default roles pre-seeded in the system. Super Admin may create additional custom roles.

| Role | Description |
|---|---|
| Super Admin | Full unrestricted access to all modules, editions and system settings |
| Administrator | Full access to all modules; cannot change Super Admin accounts |
| Management | Read access to all modules; view-only on admin and finance |
| Sales Manager | Full CRM, Quotation, Generator Sales access; can approve quotations |
| Sales Executive | CRM create/edit, Quotation create; cannot approve |
| Inventory Manager | Full inventory access; view-only on other modules |
| Service Manager | Full service access; can assign and approve service reports |
| Service Technician | Service execution only; view customer and generator data |
| Finance Manager | Full billing and finance access; view-only on other modules |
| Accounts Executive | Billing view and reconciliation; no delete |
| Reports Viewer | Read-only access to Reports & Analytics only |

---

## 2. Action Codes

| Code | Action |
|---|---|
| V | View (read list and detail) |
| C | Create |
| E | Edit / Update |
| D | Delete (soft) |
| A | Approve |
| X | Export (PDF / Excel) |
| S | Assign (to user / technician) |
| CF | Configure (system settings) |

---

## 3. Module-Level Permissions Matrix

Legend: ✓ = Full access to that action | – = No access | Letter = specific actions only

### MODULE 01 – CRM & Sales Management

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | V | – | – | – |
| Create | ✓ | ✓ | – | ✓ | ✓ | – | – | – | – | – | – |
| Edit | ✓ | ✓ | – | ✓ | ✓ | – | – | – | – | – | – |
| Delete | ✓ | ✓ | – | ✓ | – | – | – | – | – | – | – |
| Approve | ✓ | ✓ | – | ✓ | – | – | – | – | – | – | – |
| Export | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | – | – | – | – |
| Assign | ✓ | ✓ | – | ✓ | – | – | – | – | – | – | – |

---

### MODULE 02 – Quotation Management

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | – | ✓ | – | – |
| Create | ✓ | ✓ | – | ✓ | ✓ | – | – | – | – | – | – |
| Edit | ✓ | ✓ | – | ✓ | ✓ | – | – | – | – | – | – |
| Delete | ✓ | ✓ | – | ✓ | – | – | – | – | – | – | – |
| Approve | ✓ | ✓ | ✓ | ✓ | – | – | – | – | – | – | – |
| Export | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | – | ✓ | – | – |

---

### MODULE 03 – Generator Sales Management

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | V | ✓ | – | – |
| Create | ✓ | ✓ | – | ✓ | ✓ | – | – | – | – | – | – |
| Edit | ✓ | ✓ | – | ✓ | ✓ | ✓ | – | – | – | – | – |
| Delete | ✓ | ✓ | – | ✓ | – | – | – | – | – | – | – |
| Approve | ✓ | ✓ | ✓ | ✓ | – | – | – | – | – | – | – |
| Export | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | – | ✓ | – | – |
| Assign | ✓ | ✓ | – | ✓ | – | ✓ | ✓ | – | – | – | – |

---

### MODULE 04 – Inventory Management

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | ✓ | V | ✓ | ✓ | V | ✓ | – | – |
| Create | ✓ | ✓ | – | – | – | ✓ | – | – | – | – | – |
| Edit | ✓ | ✓ | – | – | – | ✓ | – | – | – | – | – |
| Delete | ✓ | ✓ | – | – | – | ✓ | – | – | – | – | – |
| Approve | ✓ | ✓ | – | – | – | ✓ | – | – | – | – | – |
| Export | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | ✓ | – | – |
| Configure | ✓ | ✓ | – | – | – | ✓ | – | – | – | – | – |

---

### MODULE 05 – Service Management

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | ✓ | V | V | ✓ | ✓ | ✓ | – | – |
| Create | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | – | – | – | – |
| Edit | ✓ | ✓ | – | ✓ | – | – | ✓ | ✓ | – | – | – |
| Delete | ✓ | ✓ | – | – | – | – | ✓ | – | – | – | – |
| Approve | ✓ | ✓ | – | – | – | – | ✓ | – | – | – | – |
| Export | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | – | ✓ | – | – |
| Assign | ✓ | ✓ | – | – | – | – | ✓ | – | – | – | – |

---

### MODULE 06 – AMC & Warranty Management

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | V | ✓ | – | – |
| Create | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | – | – | – | – |
| Edit | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | – | – | – | – |
| Delete | ✓ | ✓ | – | ✓ | – | – | – | – | – | – | – |
| Approve | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | – | – | – | – |
| Export | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | ✓ | – | – |

---

### MODULE 07 – Component Lifecycle Management

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | V | V | – | ✓ | ✓ | – | – | – |
| Create | ✓ | ✓ | – | – | – | – | ✓ | ✓ | – | – | – |
| Edit | ✓ | ✓ | – | – | – | – | ✓ | ✓ | – | – | – |
| Delete | ✓ | ✓ | – | – | – | – | ✓ | – | – | – | – |
| Configure | ✓ | ✓ | – | – | – | – | ✓ | – | – | – | – |
| Export | ✓ | ✓ | ✓ | – | – | – | ✓ | – | – | – | – |

---

### MODULE 08 – Billing & Finance Management

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | V | – | – | – | – | ✓ | ✓ | – |
| Edit | ✓ | ✓ | – | – | – | – | – | – | ✓ | V | – |
| Delete | ✓ | ✓ | – | – | – | – | – | – | ✓ | – | – |
| Approve | ✓ | ✓ | ✓ | – | – | – | – | – | ✓ | – | – |
| Export | ✓ | ✓ | ✓ | – | – | – | – | – | ✓ | ✓ | – |
| Configure | ✓ | ✓ | – | – | – | – | – | – | ✓ | – | – |

---

### MODULE 09 – Reports & Analytics

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | ✓ | ✓ | V | V | V | – | ✓ | V | ✓ |
| Create | ✓ | ✓ | ✓ | ✓ | – | – | – | – | ✓ | – | – |
| Export | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ | ✓ |
| Configure | ✓ | ✓ | – | – | – | – | – | – | – | – | – |

---

### MODULE 10 – User & System Administration

| Action | Super Admin | Admin | Management | Sales Mgr | Sales Exec | Inv Mgr | Svc Mgr | Svc Tech | Finance Mgr | Accts Exec | Reports Viewer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| View | ✓ | ✓ | V | – | – | – | – | – | – | – | – |
| Create | ✓ | ✓ | – | – | – | – | – | – | – | – | – |
| Edit | ✓ | ✓ | – | – | – | – | – | – | – | – | – |
| Delete | ✓ | – | – | – | – | – | – | – | – | – | – |
| Configure | ✓ | ✓ | – | – | – | – | – | – | – | – | – |

---

## 4. Business Edition Access Matrix

| Role | Honda | Cummins | Solar |
|---|---|---|---|
| Super Admin | ✓ | ✓ | ✓ |
| Administrator | ✓ | ✓ | ✓ |
| Management | ✓ | ✓ | ✓ |
| Sales Manager | Configurable | Configurable | Configurable |
| Sales Executive | Configurable | Configurable | Configurable |
| Inventory Manager | Configurable | Configurable | Configurable |
| Service Manager | Configurable | Configurable | Configurable |
| Service Technician | Configurable | Configurable | Configurable |
| Finance Manager | ✓ | ✓ | ✓ |
| Accounts Executive | ✓ | ✓ | ✓ |
| Reports Viewer | Configurable | Configurable | Configurable |

"Configurable" means the Super Admin or Administrator assigns specific edition access per individual user at account creation or edit time.

---

## 5. Permission Enforcement Rules

1. **Frontend enforcement:** Navigation items, action buttons and form fields hidden or disabled based on the authenticated user's permission token.
2. **Backend enforcement:** Every API route verifies the JWT, checks the permission claim, and checks the edition filter. Frontend-only hiding is not considered sufficient security.
3. **Edition isolation:** The `businessEdition` filter is injected by backend middleware. Users cannot access another edition's records by modifying API request parameters.
4. **Approval gate:** Converting a quotation to a sales order requires the quotation to be in `Accepted` status AND the authenticated user to have the `Approve` permission on the Quotation module (or the quotation to have already been approved by an authorized user).
5. **Stock protection:** Negative stock is prevented at the service layer. Only a user with the Inventory Approve permission may override this for adjustments.
6. **Audit immutability:** Audit log records cannot be edited or deleted by any role, including Super Admin.

---

## 6. Example: Composite User Permission Object

```json
{
  "userId": "USR-00042",
  "role": "Sales Executive",
  "allowedEditions": ["HONDA", "CUMMINS"],
  "permissions": {
    "crm":               ["view", "create", "edit"],
    "quotations":        ["view", "create", "edit"],
    "generatorSales":    ["view"],
    "inventory":         ["view"],
    "service":           ["view", "create"],
    "amcWarranty":       ["view"],
    "componentLifecycle":["view"],
    "finance":           [],
    "reports":           ["view"],
    "administration":    []
  }
}
```

This object is encoded in the JWT and re-verified on every protected API call.
