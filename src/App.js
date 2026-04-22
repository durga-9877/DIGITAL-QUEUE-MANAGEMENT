import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Patient/components/pages/Home";
import Login from "./Patient/components/pages/Login";
import Register from "./Patient/components/pages/Register";
import VerifyOtp from "./Patient/components/VerifyOtp";
import Dashboard from "./Patient/components/pages/Dashboard";
import Profile from "./Patient/components/pages/Profile";
import TokenHistory from "./Patient/components/pages/TokenHistory";
import PatientPayment from "./Patient/components/pages/PatientPayment";
import PaymentHistory from "./Patient/components/pages/PaymentHistory";

// Hospital components
import HospitalLogin from "./Hosptial/components/pages/HospitalLogin";
import HospitalRegister from "./Hosptial/components/pages/HospitalRegister";
import HospitalVerifyOtp from "./Hosptial/components/HospitalVerifyOtp";
import HospitalDashboard from "./Hosptial/components/pages/HospitalDashboard";
import CalledTokens from "./Hosptial/components/pages/CalledTokens";
import CompletedTokens from "./Hosptial/components/pages/CompletedTokens";
import HospitalPayments from "./Hosptial/components/pages/HospitalPayments";
import HospitalConsultations from "./Hosptial/components/pages/HospitalConsultations";

// Doctor components
import DoctorLogin from "./Doctor/components/pages/DoctorLogin";
import DoctorRegister from "./Doctor/components/pages/DoctorRegister";
import DoctorVerifyOtp from "./Doctor/components/DoctorVerifyOtp";
import DoctorDashboard from "./Doctor/components/pages/DoctorDashboard";
import DoctorConsultation from "./Doctor/components/pages/DoctorConsultation";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Patient Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/token-history" element={<TokenHistory />} />
        <Route path="/payment" element={<PatientPayment />} />
        <Route path="/payment-history" element={<PaymentHistory />} />

        {/* Hospital Routes */}
        <Route path="/hospital/login" element={<HospitalLogin />} />
        <Route path="/hospital/register" element={<HospitalRegister />} />
        <Route path="/hospital/verify-otp" element={<HospitalVerifyOtp />} />
        <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
        <Route path="/hospital/called-tokens" element={<CalledTokens />} />
        <Route path="/hospital/completed-tokens" element={<CompletedTokens />} />
        <Route path="/hospital/payments" element={<HospitalPayments />} />
        <Route path="/hospital/consultations" element={<HospitalConsultations />} />

        {/* Doctor Routes */}
        <Route path="/doctor/login" element={<DoctorLogin />} />
        <Route path="/doctor/register" element={<DoctorRegister />} />
        <Route path="/doctor/verify-otp" element={<DoctorVerifyOtp />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/doctor/consultation/:tokenNumber" element={<DoctorConsultation />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;