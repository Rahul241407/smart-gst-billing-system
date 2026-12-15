
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Invoice from "./pages/Invoices";
import BusinessSettings from "./pages/BusinessSettings";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route
          path="/dashboard"
          element={
            localStorage.getItem("token")
              ? <Dashboard />
              : <Navigate to="/login" />
          }
        />

        <Route
          path="/products"
          element={
            localStorage.getItem("token")
              ? <Products />
              : <Navigate to="/login" />
          }
        />

        <Route
          path="/customers"
          element={
            localStorage.getItem("token")
              ? <Customers />
              : <Navigate to="/login" />
          }
        />

        <Route
          path="/invoices"
          element={
            localStorage.getItem("token")
              ? <Invoice />
              : <Navigate to="/login" />
          }
        />

        <Route
          path="/business-settings"
          element={
            localStorage.getItem("token")
              ? <BusinessSettings />
              : <Navigate to="/login" />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
