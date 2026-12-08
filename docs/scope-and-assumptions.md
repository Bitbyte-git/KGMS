# KGMS Energy ERP – Scope, Assumptions & Open Questions
**Version:** 1.0  
**Date:** November 2026  
**Status:** Requires business owner review before Phase 06

---

## 1. Project Scope

### In Scope
- All 10 ERP modules defined in requirements.md
- Three business editions: Honda, Cummins, Solar
- MERN stack (MongoDB, Express.js, React.js, Node.js, Vite, Tailwind CSS)
- JWT authentication and role-based access control
- Business-edition-level data isolation
- Modular billing integration adapter (mock mode until live credentials provided)
- File/document storage with abstraction layer
- Scheduled background jobs for reminders and alerts
- In-app notification center
- Interactive analytics dashboard
- PDF quotation generation
- Responsive UI (desktop primary; tablet and mobile supported)
- Swagger API documentation
- Database seed scripts and deployment documentation

### Out of Scope (unless explicitly requested)
- Mobile native app (iOS / Android)
- Invoice generation inside the ERP (handled by external billing software)
- Live email/SMS/WhatsApp sending without configured provider credentials
- Live SSO integration without a configured provider
- Multi-company or multi-branch beyond three business editions
- Payroll, HR management, project accounting or job costing
- E-commerce or customer-facing portal
- IoT or generator telemetry

---

## 2. Confirmed Assumptions

| # | Assumption |
|---|---|
| A1 | Monorepo root: `c:\Projects\KGMS\kgms-energy-erp\` |
| A2 | Existing KGMS-App is a default Vite scaffold with no production content |
| A3 | Node.js 20 LTS |
| A4 | MongoDB Atlas or local MongoDB 7.x |
| A5 | GST applicable; currency is INR; timezone is IST (UTC+5:30) |
| A6 | Generator serial numbers are globally unique across all units |
| A7 | A customer can own multiple generators across different editions |
| A8 | No legacy data migration in scope initially |
| A9 | Seed data: roles, permissions, system settings, one Super Admin, sample categories |
| A10 | File uploads stored locally in development; cloud migration via adapter |
| A11 | Calendar-day service intervals only initially (no running-hour tracking) |
| A12 | Single-level quotation approval by any user with Approve permission |
| A13 | AMC renewal reminders sent at 90 days and 30 days before expiry |

---

## 3. Open Questions – Business Owner Input Required

### A – Quotation & Pricing

| # | Question | Default if Unanswered |
|---|---|---|
| Q1 | Is quotation approval always required, or only above a threshold amount? | Always required |
| Q2 | Is approval single-level or multi-level? | Single level |
| Q3 | What payment terms and delivery terms should be pre-loaded? | Will use common examples |
| Q4 | What HSN codes and GST rates apply per product type? | 5% and 18% rates pre-seeded |

### B – Generator Sales

| # | Question | Default if Unanswered |
|---|---|---|
| Q5 | At what point is a generator allocated from stock – on order confirm or delivery schedule? | Manual allocation by Inventory Manager on confirmed order |
| Q6 | Are installations done by KGMS technicians only or also third-party? | KGMS only initially |
| Q7 | What documents are required at customer handover? | Delivery challan, installation cert, acceptance form |

### C – Component Lifecycle

| # | Question | Default if Unanswered |
|---|---|---|
| Q8 | What is the standard component list for Honda generators? For Cummins? | Oil, Oil Filter, Fuel Filter, Air Filter, Coolant, Battery |
| Q9 | Are service intervals in running hours, calendar days, or both? | Calendar days only initially |
| Q10 | Who approves an "Obsolete" component classification? | Service Manager determines; Management approves closure |

### D – AMC & Warranty

| # | Question | Default if Unanswered |
|---|---|---|
| Q11 | Standard warranty period for Honda generators? For Cummins? | Configurable per model in admin settings |
| Q12 | Standard AMC structure: visits per year, parts covered or labour only? | Configurable per contract |
| Q13 | Renewal reminder intervals? | 90 days and 30 days before expiry |

### E – Service Management

| # | Question | Default if Unanswered |
|---|---|---|
| Q14 | Is there a standard rate card for paid service, or is it quoted per case? | Configurable rate card in admin settings |
| Q15 | Are there defined SLA response and resolution targets? | No SLA pre-configured; admin can set |
| Q16 | Is the digital signature drawn (canvas) or OTP/checkbox-based? | Canvas drawn signature |

### F – Billing & Finance Integration

| # | Question | Default if Unanswered |
|---|---|---|
| Q17 | Which external billing software is in use (Tally, Busy, Zoho Books, etc.)? | Mock adapter used until confirmed |
| Q18 | Does it expose a REST API or file-based export (CSV/Excel/XML)? | Mock adapter used until confirmed |
| Q19 | Which financial data should sync: invoices, payments, payables, balances? | Invoices and payments initially |
| Q20 | Should reconciliation be automated or manual? | Semi-automated with manual exception review |

### G – Notifications

| # | Question | Default if Unanswered |
|---|---|---|
| Q21 | Which notification events are highest priority for launch? | Component due, AMC renewal, service assignment, low stock, follow-up due |
| Q22 | Is WhatsApp Business API required at launch? | No; architecture supports it for later activation |

### H – Reporting

| # | Question | Default if Unanswered |
|---|---|---|
| Q23 | Are there existing report templates or formats to match? | Standard ERP report layouts used |
| Q24 | Who receives scheduled reports and by which channel? | In-app only initially; email when SMTP configured |

### I – Users & Security

| # | Question | Default if Unanswered |
|---|---|---|
| Q25 | How many users are expected at launch? | Architecture supports 50–200 concurrent users |
| Q26 | Maximum concurrent sessions per user? | One session; new login invalidates previous |
| Q27 | Password complexity policy? | Min 8 chars, 1 uppercase, 1 number, 1 special char |

---

## 4. Default Decisions Log

| # | Decision | Default Value | Module |
|---|---|---|---|
| D1 | GST rates | 5% and 18% | All |
| D2 | Quotation approval | Required for all | Quotation |
| D3 | Approval levels | Single level | Quotation |
| D4 | Generator allocation trigger | Manual by Inventory Manager | Generator Sales |
| D5 | Component interval type | Calendar days | Component Lifecycle |
| D6 | Warranty/AMC reminder intervals | 90 and 30 days before expiry | AMC & Warranty |
| D7 | Digital signature type | Canvas drawn | Service |
| D8 | Billing integration mode | Mock until credentials provided | Finance |
| D9 | File storage | Local in development | All |
| D10 | Notifications channel at launch | In-app only | Notifications |
| D11 | Session policy | Single active session per user | Auth |
| D12 | Password policy | Min 8 chars, 1 upper, 1 number, 1 special | Auth |
