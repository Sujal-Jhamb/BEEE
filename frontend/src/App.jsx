import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Register from "./pages/Register.jsx";
import VerifyOtp from "./pages/VerifyOtp.jsx";
import Login from "./pages/Login.jsx";
import VoterDashboard from "./pages/VoterDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import ElectionDetails from "./pages/ElectionDetails.jsx";

export default function App() {
  return (
    <div className="app-wrapper">
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <div className="card">
              <h1 className="page-title">Secure E-Voting Portal</h1>
              <p className="small">
                A MERN-based online voting platform with Aadhaar/Voter-ID verification and
                OTP-based mobile authentication.
              </p>
            </div>
          }
        />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="voter">
              <VoterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/elections/:id"
          element={
            <ProtectedRoute role="voter">
              <ElectionDetails />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}
