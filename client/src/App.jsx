import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import { RouteSkeleton } from './components/ui/Skeleton';

const Login = lazy(() => import('./modules/auth/Login'));
const Dashboard = lazy(() => import('./modules/dashboard/Dashboard'));
const CrmModule = lazy(() => import('./modules/crm/CrmModule'));
const QuotationModule = lazy(() => import('./modules/quotations/QuotationModule'));
const GeneratorSalesModule = lazy(() => import('./modules/generator-sales/GeneratorSalesModule'));
const InventoryModule = lazy(() => import('./modules/inventory/InventoryModule'));
const ServiceModule = lazy(() => import('./modules/service/ServiceModule'));
const AmcWarrantyModule = lazy(() => import('./modules/amc-warranty/AmcWarrantyModule'));
const ComponentLifecycleModule = lazy(() => import('./modules/component-lifecycle/ComponentLifecycleModule'));
const FinanceModule = lazy(() => import('./modules/finance/FinanceModule'));
const ReportsModule = lazy(() => import('./modules/reports/ReportsModule'));
const AdministrationModule = lazy(() => import('./modules/administration/AdministrationModule'));
const DigitalTwinModule = lazy(() => import('./modules/digital-twin/DigitalTwinModule'));
const OrderTrackerModule = lazy(() => import('./modules/order-tracker/OrderTrackerModule'));

const RouteLoader = () => <RouteSkeleton />;

export const App = () => {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />

      {/* Authenticated workspace */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route
          path="order-tracker/*"
          element={
            <ProtectedRoute>
              <OrderTrackerModule />
            </ProtectedRoute>
          }
        />

        {/* Module 01: CRM & Sales */}
        <Route
          path="crm/*"
          element={
            <ProtectedRoute requiredModule="crm">
              <CrmModule />
            </ProtectedRoute>
          }
        />

        {/* Module 02: Quotation Engine */}
        <Route
          path="quotations/*"
          element={
            <ProtectedRoute requiredModule="quotations">
              <QuotationModule />
            </ProtectedRoute>
          }
        />

        {/* Module 03: Generator Sales */}
        <Route
          path="generator-sales/*"
          element={
            <ProtectedRoute requiredModule="generatorSales">
              <GeneratorSalesModule />
            </ProtectedRoute>
          }
        />

        {/* Module 04: Inventory */}
        <Route
          path="inventory/*"
          element={
            <ProtectedRoute requiredModule="inventory">
              <InventoryModule />
            </ProtectedRoute>
          }
        />

        {/* Module 05: Service Management */}
        <Route
          path="service/*"
          element={
            <ProtectedRoute requiredModule="service">
              <ServiceModule />
            </ProtectedRoute>
          }
        />

        {/* Module 06: AMC & Warranty */}
        <Route
          path="amc-warranty/*"
          element={
            <ProtectedRoute requiredModule="amcWarranty">
              <AmcWarrantyModule />
            </ProtectedRoute>
          }
        />

        {/* Module 07: Component Lifecycle */}
        <Route
          path="component-lifecycle/*"
          element={
            <ProtectedRoute requiredModule="componentLifecycle">
              <ComponentLifecycleModule />
            </ProtectedRoute>
          }
        />

        {/* Module 08: Billing & Finance */}
        <Route
          path="finance/*"
          element={
            <ProtectedRoute requiredModule="finance">
              <FinanceModule />
            </ProtectedRoute>
          }
        />

        {/* Module 09: Reports & Analytics */}
        <Route
          path="reports/*"
          element={
            <ProtectedRoute requiredModule="reports">
              <ReportsModule />
            </ProtectedRoute>
          }
        />

        {/* Module 10: Administration */}
        <Route
          path="administration/*"
          element={
            <ProtectedRoute requiredModule="administration">
              <AdministrationModule />
            </ProtectedRoute>
          }
        />
        <Route path="admin/*" element={<Navigate to="/administration" replace />} />

        {/* Dedicated Module 11: 3D Digital Twin & Telemetry Studio */}
        <Route
          path="digital-twin/*"
          element={
            <ProtectedRoute>
              <DigitalTwinModule />
            </ProtectedRoute>
          }
        />

        {/* Fallback 404 in layout */}
        <Route
          path="*"
          element={
            <div className="page-container py-16 text-center">
              <h2 className="text-xl font-bold text-brand-slate mb-2">Page Not Found</h2>
              <p className="text-sm text-brand-muted">The requested screen does not exist.</p>
            </div>
          }
        />
      </Route>

      {/* Global Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};

export default App;

