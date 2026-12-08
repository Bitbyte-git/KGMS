# KGMS Energy ERP Management System

**Company:** KGMS Energy Private Limited  
**Stack:** MERN (MongoDB · Express.js · React.js · Node.js)  
**Business Editions:** Honda · Cummins · Solar

---

## Project Structure

```
kgms-energy-erp/
├── client/          React frontend (Vite + Tailwind CSS)
├── server/          Node.js + Express.js backend
├── docs/            Architecture, requirements and design documents
└── README.md
```

## Documentation

| Document | Description |
|---|---|
| docs/requirements.md | Functional requirements for all 10 modules |
| docs/architecture.md | Module dependency map and system architecture |
| docs/workflows.md | End-to-end business workflows |
| docs/permissions-matrix.md | Roles and permissions matrix |
| docs/scope-and-assumptions.md | Scope, assumptions and open questions |
| docs/database-design.md | MongoDB schema and collection relationships (Phase 03) |
| docs/api-documentation.md | REST API reference (Phase 05+) |
| docs/deployment-guide.md | Production deployment guide (Phase 11) |

## Development Phases

| Phase | Description | Status |
|---|---|---|
| 01 | Business Analysis & Requirement Mapping | ✅ Complete |
| 02 | System Architecture & Dependency Map | ✅ Complete |
| 03 | Database Design (49 Collections & Seeds) | ✅ Complete |
| 04 | UI/UX Design & Frontend Foundation | ✅ Complete |
| 05 | Authentication & Action-Level RBAC | ✅ Complete |
| 06 | Core Business Modules (CRM, Quotation, Generator Sales, Inventory) | ✅ Complete |
| 07 | Service & Lifecycle Modules (Service, AMC & Warranty, Component Lifecycle) | ✅ Complete |
| 08 | Finance & Analytics (Billing Adapter & Dynamic Reporting) | ✅ Complete |
| 09 | Notifications & Automated Background Schedulers | ✅ Complete |
| 10 | Testing & Quality Assurance (16/16 Jest Tests Passed) | ✅ Complete |
| 11 | Production Deployment Preparation & Guides | ✅ Complete |

## Quick Start (Development)

> Prerequisites: Node.js 20+, MongoDB 7.x (local or Atlas)

```bash
# Install dependencies
cd server && npm install
cd ../client && npm install

# Configure environment
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secrets

# Start backend
cd server && npm run dev

# Start frontend
cd client && npm run dev
```

## Business Editions

All three editions share one authentication system and one codebase.
Edition-level data isolation is enforced at the backend query layer.

- **HONDA** – Honda generator sales, distribution and servicing
- **CUMMINS** – Cummins generator sales, distribution and servicing
- **SOLAR** – Solar product sales, installation and maintenance
"# KGMS" 
