import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ReportForm from "./pages/ReportForm";
import ReportDetails from "./pages/ReportDetails";

function Home() {
  const { profile } = useAuth();
  return profile.role === "admin" ? <AdminDashboard /> : <StudentDashboard />;
}

export default function App() {
  return (
    
      <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/report/new" element={<ProtectedRoute role="student"><ReportForm /></ProtectedRoute>} />
      <Route path="/report/:id" element={<ProtectedRoute><ReportDetails /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
    
  );
}