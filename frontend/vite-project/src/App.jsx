
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Landing from "./pages/Landing.jsx";
import Doctors from "./pages/Doctors.jsx";
import BookAppointment from "./pages/BookAppointment.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Profile from "./pages/Profile.jsx";
import DoctorRegister from "./pages/DoctorRegister.jsx";
import HostShop from "./pages/HostShop.jsx";
import MerchantDashboard from "./pages/MerchantDashboard.jsx";
import ShopsDirectory from "./pages/ShopsDirectory.jsx";
import NotFound from "./pages/NotFound.jsx";

import { ProtectedRoute } from "./service/ProtectedRoute.jsx";
import { isAuthenticated } from "./service/session.js";

function App() {
  return (
    <>
      <div className="ambient-light ambient-light-left" aria-hidden="true" />
      <div className="ambient-light ambient-light-right" aria-hidden="true" />

      {/* PixelBlast temporarily disabled for testing */}

      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route
            path="/login"
            element={
              isAuthenticated() ? <Navigate to="/profile" replace /> : <Login />
            }
          />

          <Route
            path="/signup"
            element={
              isAuthenticated() ? <Navigate to="/profile" replace /> : <Signup />
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="/host-shop" element={<HostShop />} />
          <Route path="/shops" element={<ShopsDirectory />} />

          <Route
            path="/merchant-dashboard"
            element={
              <ProtectedRoute requiredRole="merchant">
                <MerchantDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/doctor-register"
            element={
              <ProtectedRoute requiredRole="doctor">
                <DoctorRegister />
              </ProtectedRoute>
            }
          />

          <Route
            path="/doctors"
            element={
              <ProtectedRoute>
                <Doctors />
              </ProtectedRoute>
            }
          />

          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookAppointment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assistant"
            element={<Navigate to="/doctors#assistant" replace />}
          />

          <Route
            path="/chat"
            element={<Navigate to="/doctors#assistant" replace />}
          />

          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
