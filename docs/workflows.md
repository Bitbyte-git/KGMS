# KGMS Energy ERP – End-to-End Business Workflow Document
**Version:** 1.0  
**Date:** November 2026  
**Status:** Approved for Phase 02

---

## Overview

This document describes each of the ten end-to-end business workflows that connect the ERP modules into a continuous operational lifecycle. Each workflow shows the triggering event, the steps performed, the actors involved, the data passed between modules and the resulting records created.

---

## WORKFLOW 01 – Customer Acquisition

**Trigger:** A potential customer contacts KGMS or an employee identifies a new lead.  
**Actor:** Sales Executive, Sales Manager

```
Step 1  Sales Executive opens CRM > New Enquiry
Step 2  Captures: customer name, company, mobile, email, address, GSTIN (if applicable)
Step 3  Selects enquiry source (Walk-in / Reference / Campaign / Cold Call / Online)
Step 4  Selects enquiry type (Generator / Solar / Spare Parts / Service)
Step 5  Selects business edition (Honda / Cummins / Solar)
Step 6  Describes the customer requirement
Step 7  System assigns a unique Customer ID and Enquiry ID
Step 8  Sales Manager reviews and assigns the enquiry to a salesperson
Step 9  Salesperson records initial contact notes
Step 10 Salesperson sets follow-up date
Step 11 Enquiry status advances: New → Assigned → In Discussion
Step 12 Follow-up reminders are generated for the assigned salesperson
Step 13 Salesperson qualifies the opportunity
Step 14 Enquiry status advances: In Discussion → Qualified
Step 15 System enables "Create Quotation" action on the enquiry
```

**Records Created:**
- `customers` document (if new customer)
- `enquiries` document
- `customerInteractions` document (initial contact note)
- `followUps` document

**Data Passed to Next Workflow:** Customer ID + Enquiry ID → Quotation Management

---

## WORKFLOW 02 – Quotation

**Trigger:** Enquiry reaches Qualified status and salesperson initiates quotation.  
**Actor:** Sales Executive, Sales Manager, Management (approver)

```
Step 1  Salesperson opens Quotation > New Quotation, linked to Enquiry ID
Step 2  Business edition is pre-filled from the enquiry (editable)
Step 3  Salesperson adds line items:
           - Products selected from product master (Inventory module)
           - Generator models with kVA rating
           - Accessories and spare parts
           - Service items
Step 4  For each line: quantity, unit price and discount are entered
Step 5  System calculates: line total, applicable GST (from configured HSN + rate), grand total
Step 6  Salesperson adds payment terms, delivery terms and validity period
Step 7  If approval is required (configurable per edition or amount threshold):
           Status → Submitted → Under Approval
           Approver receives notification
Step 8  Approver reviews and approves or returns with comments
Step 9  Status → Approved
Step 10 Salesperson generates branded PDF quotation
Step 11 PDF is shared with customer (manual or via notification adapter)
Step 12 Customer response is recorded:
           Accepted → Status → Accepted
           Rejected → Status → Rejected (reason recorded)
           Revision requested → Status → Revised, new revision created
Step 13 All previous revision versions are preserved in quotationRevisions
Step 14 On acceptance: "Convert to Sales Order" action becomes available
```

**Records Created:**
- `quotations` document
- `quotationItems` documents
- `quotationApprovals` document (if approval required)
- `quotationRevisions` documents (for each revision)

**Data Passed to Next Workflow:** Quotation ID + line items + customer ID → Generator Sales Management

---

## WORKFLOW 03 – Generator Sales

**Trigger:** Quotation is accepted and converted to a sales order.  
**Actor:** Sales Executive, Inventory Manager, Installation Technician, Sales Manager

```
Step 1  Sales Executive converts accepted quotation to Sales Order
Step 2  Sales Order is created pre-filled with quotation data
Step 3  Inventory Manager reviews stock availability for the ordered generator model
Step 4  If stock is available:
           Specific generator unit is allocated (serial number recorded)
           Stock status updated in Inventory module
           Sales Order status → Allocated
Step 5  If stock is not available:
           Procurement is triggered (outside ERP scope unless extended)
           Sales Order status → Pending Allocation
Step 6  Delivery is scheduled: date, delivery address, logistics notes
Step 7  Sales Order status → Delivery Scheduled
Step 8  Delivery is executed. Actual delivery date is recorded
Step 9  Sales Order status → Delivered
Step 10 Installation is scheduled: date, time, assigned technician
Step 11 Sales Order status → Installation Scheduled
Step 12 Technician performs installation
Step 13 Installation details recorded: technician, date, site notes, photos
Step 14 Sales Order status → Installation In Progress → Commissioning
Step 15 Commissioning checklist completed and results recorded
Step 16 Customer handover performed. Customer confirmation captured
Step 17 Sales Order status → Handed Over
Step 18 System triggers:
           Warranty registration (pre-filled with generator + customer data)
           Component registration screen
           AMC initiation prompt (if applicable)
Step 19 Sales Order status → Closed
```

**Records Created:**
- `salesOrders` document
- `generators` document (unique equipment record)
- `generatorDeliveries` document
- `installations` document
- `commissioningRecords` document

**Data Passed to Next Workflows:**
- Generator ID + Customer ID → Component Lifecycle Management
- Generator ID + Customer ID → AMC & Warranty Management
- Generator ID + Customer ID → Service Management

---

## WORKFLOW 04 – Component Registration & Lifecycle Tracking

**Trigger:** Generator has been handed over and commissioned.  
**Actor:** Installation Technician, Service Manager

```
Step 1  Open Component Lifecycle > Register Components for Generator ID
Step 2  For each component type (Oil, Filter, Coolant, Battery, etc.):
           Select component type from master list
           Record part number and supplier (optional)
           Enter serial number if applicable
           Enter installation date
           Configure service interval (e.g. 250 running hours or 6 months, whichever first)
           Configure expected lifecycle duration
Step 3  System calculates next service due date per component independently
Step 4  Each component record is stored independently – no shared lifecycle
Step 5  Component status set to: Active
Step 6  System begins monitoring each component due date in background jobs
Step 7  When a component reaches its due date:
           Background job creates a notification
           Responsible employee receives an alert
           Component status → Due for Service
Step 8  Employee contacts the customer to arrange service
Step 9  Service Request is created (linked to this component and generator)
Step 10 After service is performed:
           Component service record is created with date, technician and notes
           If serviced in place: component due date is recalculated from service date
           If replaced: old component record closed with end date, new component registered
           Each other component's schedule remains completely unchanged
Step 11 Full history of every service and replacement is preserved per component
```

**Critical Rule:** Completing or replacing Component A must never alter the schedule of Component B.

**Records Created:**
- `installedComponents` documents (one per component per generator)
- `componentServiceRecords` documents
- `componentReplacements` documents

---

## WORKFLOW 05 – AMC & Warranty Management

**Trigger:** Generator is handed over to the customer.  
**Actor:** Sales Executive, Service Manager, Management (approver for claims)

```
Step 1  Open AMC & Warranty > Register Warranty
           Generator ID, Customer ID pre-filled
           Enter warranty start date and end date
           Define coverage scope (what is covered, what is excluded)
           Status → Active

Step 2  If customer opts for AMC:
           Open AMC & Warranty > New AMC Contract
           Link to Customer ID and Generator ID
           Select contract type, duration and service inclusions
           Configure number of preventive maintenance visits per year
           System generates a preventive maintenance schedule
           Status → Active

Step 3  Preventive maintenance visits tracked and updated as each visit is completed

Step 4  For warranty claims:
           Service request is raised
           Coverage validation checks whether the issue is within warranty scope and dates
           If covered: claim approved, service proceeds at no charge
           If not covered: claim rejected with reason, standard service charge applies

Step 5  Expiry monitoring:
           Background job checks expiry dates
           Reminder notifications sent at configurable intervals (e.g. 90, 60, 30 days before expiry)
           Sales Executive contacts customer
           Renewal decision recorded

Step 6  On renewal:
           New AMC contract created linked to previous one
           Previous contract closed
           History preserved

Step 7  On non-renewal: status → Expired
```

**Records Created:**
- `warrantyRecords` document
- `amcContracts` document
- `amcSchedules` documents
- `warrantyClaims` documents
- `renewalRecords` documents

---

## WORKFLOW 06 – Service Operations

**Trigger:** Service request raised by customer call, component due alert or AMC schedule.  
**Actor:** Service Manager, Service Technician, Inventory Manager

```
Step 1  Service Manager opens Service > New Service Request
           Links to Customer ID and Generator ID
           Selects service type: Preventive / Breakdown / AMC Visit / Warranty Claim / Paid
           Records reported issue / reason for visit
           System checks AMC and warranty coverage
           Displays coverage status to Service Manager

Step 2  Service Manager assigns a technician
           Status → Assigned

Step 3  Service visit is scheduled
           Status → Scheduled
           Technician receives notification

Step 4  Technician performs service visit
           Status → In Progress
           Technician records:
             Diagnosis and root cause
             Work performed
             Observations and recommendations

Step 5  Parts consumed during service are recorded:
           Technician selects parts from product master
           Quantities recorded
           Stock outward automatically created in Inventory module
           Parts costs added to service record

Step 6  Service charges calculated (zero if AMC or warranty, otherwise per rate card)

Step 7  Service report generated with all details

Step 8  Customer reviews and signs digitally

Step 9  Status → Completed

Step 10 Service history updated for the generator

Step 11 If a component was serviced:
            Component lifecycle record updated
            New due date calculated

Step 12 Follow-up reminder scheduled for next service date
```

**Records Created:**
- `serviceRequests` document
- `serviceAssignments` document
- `serviceVisits` document
- `serviceReports` document
- `serviceParts` documents
- `stockTransactions` documents (via Inventory module)

---

## WORKFLOW 07 – Inventory Operations

**Trigger:** Purchase receipt, sales allocation, service parts consumption, or adjustment need.  
**Actor:** Inventory Manager, Purchase Manager, Service Technician

```
Stock Inward:
Step 1  Raise Purchase Order (or receive direct GRN)
Step 2  Record supplier, invoice number, items received and quantities
Step 3  Stock quantities incremented in stockBalances
Step 4  Transaction recorded in stockTransactions

Stock Outward (Sales):
Step 1  Sales Order triggers generator allocation
Step 2  Inventory Manager allocates the specific unit
Step 3  Stock quantity decremented on allocation confirmation
Step 4  Transaction linked to Sales Order ID

Stock Outward (Service Parts):
Step 1  Technician records parts consumed during service
Step 2  System checks available quantity
Step 3  If available: stock decremented, transaction linked to Service Request ID
Step 4  If not available and emergency: override with approval creates adjustment record
Step 5  If reorder level breached: alert generated for Inventory Manager

Stock Adjustment:
Step 1  Inventory Manager identifies discrepancy
Step 2  Records adjustment with reason code (Damage / Loss / Count Error / Return)
Step 3  Adjustment requires approver sign-off for significant quantities
Step 4  Transaction recorded with before and after quantities
```

**Records Created:**
- `stockTransactions` documents
- `stockBalances` updated
- `purchaseRecords` documents

---

## WORKFLOW 08 – Billing & Finance

**Trigger:** Sales or service transaction completed; billing sync scheduled job runs.  
**Actor:** Finance Manager, Accounts Executive

```
Step 1  External billing software generates invoices for sales/service transactions
Step 2  Billing adapter sync job runs (configurable interval)
Step 3  Invoices imported into externalInvoices collection
Step 4  System attempts to auto-link invoices to ERP records (Customer ID, Sales Order ID)
Step 5  Unmatched invoices are flagged for manual reconciliation
Step 6  Payment records synced from external system
Step 7  Receivables and payables positions calculated
Step 8  Finance Manager reviews reconciliation dashboard
Step 9  Manual adjustments applied where needed with notes
Step 10 Finance reports generated for management
Step 11 GST summary report available for return filing
```

**Note:** No invoice is generated inside the ERP. All billing originates in the external system.

---

## WORKFLOW 09 – Customer Follow-up

**Trigger:** Service completion, upcoming component due date, AMC/warranty expiry approaching.  
**Actor:** Sales Executive, Service Manager

```
Step 1  Background job detects upcoming event (component due / contract expiry / next service due)
Step 2  Notification created in notifications collection
Step 3  Responsible employee receives alert in ERP notification center
Step 4  Employee contacts customer
Step 5  Interaction is logged in customerInteractions
Step 6  If service needed: new service request created (links back to Workflow 06)
Step 7  If renewal needed: renewal workflow triggered (links back to Workflow 05)
Step 8  Follow-up outcome recorded: Scheduled / No Response / Not Interested / Renewed
```

---

## WORKFLOW 10 – Management Reporting

**Trigger:** Management opens Reports module or scheduled report delivery runs.  
**Actor:** Management, Reports Viewer

```
Step 1  Open Reports > Dashboard
Step 2  Select filters: date range, business edition, department, salesperson
Step 3  System queries all relevant collections and billing integration
Step 4  KPI metrics calculated from live data
Step 5  Charts rendered (revenue trend, service performance, pipeline)
Step 6  Management drills down into KPI → opens filtered module records
Step 7  Custom report built using Custom Report Builder
Step 8  Report exported to PDF or Excel
Step 9  Scheduled reports run at configured times and are available in report history
```

---

## Status Transition Summary

| Entity | Status Sequence |
|---|---|
| Enquiry | New → Assigned → In Discussion → Qualified → Quotation Sent → Won / Lost / On Hold |
| Quotation | Draft → Submitted → Under Approval → Approved → Sent → Accepted / Rejected / Revised → Converted / Expired / Cancelled |
| Sales Order | Confirmed → Allocated → Delivery Scheduled → Delivered → Installation Scheduled → In Progress → Commissioning → Handed Over → Closed |
| Service Request | New → Under Review → Assigned → Scheduled → In Progress → Waiting for Parts → On Hold → Completed → Cancelled |
| AMC Contract | Draft → Active → Suspended → Renewed → Expired → Terminated |
| Warranty | Active → Claimed → Expired → Voided |
| Component | Active → Due for Service → Overdue → Replaced / Expired / Obsolete |
| User Account | Pending Activation → Active → Suspended → Deactivated |
