import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// =========================
// Authentication
// =========================
import Login from "./pages/Login/Login";
import Register from "./pages/Register/register";

// =========================
// Layout
// =========================
import Sidebar from "./components/sidebar";

// =========================
// Pages
// =========================
import Products from "./pages/products/products";
import Customers from "./pages/customers/customers";
import CustomerDetails from "./pages/CustomerDetails/customerdetails";
import Sale from "./pages/sale/sale";
import Payments from "./pages/payment/payment";
import Expenses from "./pages/Expenses/expenses";
import Reports from "./pages/Reports/reports";
import Dashboard from "./pages/Dashboard/dashboard";

function App() {
  return (
    <Router>
      <Routes>
        {/* DEFAULT ROUTE */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* LOGIN */}
        <Route path="/login" element={<Login />} />

        {/* REGISTER */}
        <Route path="/register" element={<Register />} />

        {/* MAIN APPLICATION */}
        <Route
          path="/*"
          element={
            <div style={{ display: "flex" }}>
              <Sidebar />

              <div
                style={{
                  flex: 1,
                  marginLeft: "250px",
                  minHeight: "100vh",
                  backgroundColor: "#f5f8f9",
                  padding: "20px",
                }}
              >
                <Routes>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/customers" element={<Customers />} />
                  <Route path="/customers/:id" element={<CustomerDetails />} />
                  <Route path="/sale" element={<Sale />} />
                  <Route path="/payments" element={<Payments />} />
                  <Route path="/expenses" element={<Expenses />} />
                  <Route path="/reports" element={<Reports />} />
                </Routes>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;