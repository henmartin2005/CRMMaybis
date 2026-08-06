import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import RequireAuth from "./components/RequireAuth";

import StaffLayout from "./layouts/StaffLayout";
import PortalLayout from "./layouts/PortalLayout";

import StaffLogin from "./pages/staff/Login";
import Dashboard from "./pages/staff/Dashboard";
import CRM from "./pages/staff/CRM";
import CompanyDetail from "./pages/staff/CompanyDetail";
import Tasks from "./pages/staff/Tasks";
import Files from "./pages/staff/Files";
import Messages from "./pages/staff/Messages";
import Invoices from "./pages/staff/Invoices";

import PortalLogin from "./pages/portal/PortalLogin";
import PortalHome from "./pages/portal/PortalHome";
import PortalFiles from "./pages/portal/PortalFiles";
import PortalMessages from "./pages/portal/PortalMessages";
import PortalInvoices from "./pages/portal/PortalInvoices";

function StaffScope() {
  return (
    <AuthProvider kind="staff">
      <Outlet />
    </AuthProvider>
  );
}

function ClientScope() {
  return (
    <AuthProvider kind="client">
      <Outlet />
    </AuthProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* --- Panel interno (staff) --- */}
        <Route element={<StaffScope />}>
          <Route path="/login" element={<StaffLogin />} />
          <Route
            element={
              <RequireAuth redirectTo="/login">
                <StaffLayout />
              </RequireAuth>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/crm" element={<CRM />} />
            <Route path="/crm/companies/:id" element={<CompanyDetail />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/files" element={<Files />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/invoices" element={<Invoices />} />
          </Route>
        </Route>

        {/* --- Portal de cliente --- */}
        <Route element={<ClientScope />}>
          <Route path="/portal/login" element={<PortalLogin />} />
          <Route
            element={
              <RequireAuth redirectTo="/portal/login">
                <PortalLayout />
              </RequireAuth>
            }
          >
            <Route path="/portal/home" element={<PortalHome />} />
            <Route path="/portal/files" element={<PortalFiles />} />
            <Route path="/portal/messages" element={<PortalMessages />} />
            <Route path="/portal/invoices" element={<PortalInvoices />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
