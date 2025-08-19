import './App.css';
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import PrivateRoute from "./PrivateRoute"; // Adjust path if needed

// Admin Components
import Dashboard from "./pages/admin/Dashboard";
import ClientList from "./pages/admin/ApproveClients";
import EmployeeList from "./pages/admin/ApproveEmployee";
import EmpRole from "./pages/admin/Emprole";
import AssignRole from "./pages/admin/AssignRole";
// import QuotationList from "./pages/admin/ApproveQuotation";
import ProjectAssign from "./pages/admin/ProjectAssign";
import CreateTeam from "./pages/admin/CreateTeam";
import ApproveQuotation from './pages/admin/ApproveQuotation';
import Report from './pages/admin/Report';


// Client Components
import ClientRegister from "./pages/client/Register";
import ClientProfile from "./pages/client/Profile";
import ClientDashboard from "./pages/client/Dashboard";
import Quotation from "./pages/client/Quotation";
import QuotationList from "./pages/client/QuotationList";
import ClientReport from './pages/client/ClientReport';


// Employee Components
import EmployeeRegister from "./pages/employee/Register";
import EmployeeDashboard from "./pages/employee/Dashboard";
import EmployeeDashboard1 from "./pages/employee/Dashboard1";
import EmployeeProfile from "./pages/employee/Profile";
import ProjectList from "./pages/employee/ProjectList";
import ModuleList from "./pages/employee/ModuleList";
import Chat from "./pages/employee/Chat";
import SelectChat from "./pages/employee/SelectChat";
import AssignedModules from './pages/employee/AssignedModules';
import ViewTeam from './pages/employee/ViewTeam';
import EmployeeProfile1 from './pages/employee/Profile1';
import ResetPassword from './pages/ResetPassword';


function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/admin/approve_clients" element={<PrivateRoute><ClientList /></PrivateRoute>} />
        <Route path="/admin/approve_employees" element={<PrivateRoute><EmployeeList /></PrivateRoute>} />
        <Route path="/admin/emp_role" element={<PrivateRoute><EmpRole /></PrivateRoute>} />
        <Route path="/admin/assignrole" element={<PrivateRoute><AssignRole/></PrivateRoute>} />
        <Route path="/admin/approve_quotations" element={<PrivateRoute><ApproveQuotation/></PrivateRoute>} />
        <Route path="/admin/projectassign" element={<PrivateRoute><ProjectAssign/></PrivateRoute>} />
        <Route path="/admin/createteam" element={<PrivateRoute><CreateTeam/></PrivateRoute>} />
        <Route path="/admin/report" element={<PrivateRoute><Report/></PrivateRoute>} />
        

        {/* Client Routes */}
        <Route path="/client/register" element={<PrivateRoute><ClientRegister /></PrivateRoute>} />
        <Route path="/client/profile" element={<PrivateRoute><ClientProfile /></PrivateRoute>} />
        <Route path="/client/dashboard" element={<PrivateRoute><ClientDashboard /></PrivateRoute>} />
        <Route path="/client/quotation" element={<PrivateRoute><Quotation /></PrivateRoute>} />
        <Route path="/client/quotationlist" element={<PrivateRoute><QuotationList /></PrivateRoute>} />
        <Route path="/client/clientreport" element={<PrivateRoute><ClientReport /></PrivateRoute>} />




        {/* Employee Routes */}
        <Route path="/employee/register" element={<PrivateRoute><EmployeeRegister /></PrivateRoute>} />
        <Route path="/employee/profile" element={<PrivateRoute><EmployeeProfile /></PrivateRoute>} />
        <Route path="/employee/profile1" element={<PrivateRoute><EmployeeProfile1 /></PrivateRoute>} />
        <Route path="/employee/dashboard" element={<PrivateRoute><EmployeeDashboard /></PrivateRoute>} />
        <Route path="/employee/dashboard1" element={<PrivateRoute><EmployeeDashboard1 /></PrivateRoute>} />
        <Route path="/employee/assignedmodules" element={<PrivateRoute><AssignedModules/></PrivateRoute>} />
        <Route path="/employee/viewteam" element={<PrivateRoute><ViewTeam/></PrivateRoute>} />
        <Route path="/employee/modules" element={<PrivateRoute><ModuleList/></PrivateRoute>} />
        <Route path="/employee/chat/:receiverId" element={<PrivateRoute><Chat/></PrivateRoute>} />
        <Route path="/employee/selectchat" element={<PrivateRoute><SelectChat/></PrivateRoute>} />
        <Route path="/employee/projects" element={<PrivateRoute><ProjectList/></PrivateRoute>} />

      </Routes>
    </Router>
  );
}

export default App;