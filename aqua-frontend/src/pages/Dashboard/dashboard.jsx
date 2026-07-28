import React, { useEffect, useState, useCallback } from "react";
import "./dashboard.css";

const DASHBOARD_API_URL = "http://127.0.0.1:8000/dashboard/summary/";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ================================
  // GET DASHBOARD DATA
  // ================================
  const getDashboardData = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(DASHBOARD_API_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            "Failed to load dashboard data"
        );
      }

      setDashboardData(data);
    } catch (err) {
      console.error("Dashboard API Error:", err);

      setError(
        err.message || "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ================================
  // LOAD DASHBOARD
  // ================================
  useEffect(() => {
    getDashboardData();
  }, [getDashboardData]);

  // ================================
  // CURRENT DATE
  // ================================
  const formattedDate = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  );

  // ================================
  // FORMAT CURRENCY
  // ================================
  const formatCurrency = (amount) => {
    const value = Number(amount) || 0;

    return value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // ================================
  // LOADING
  // ================================
  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          Loading Dashboard...
        </div>
      </div>
    );
  }

  // ================================
  // ERROR
  // ================================
  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error">
          <h3>Dashboard Error</h3>

          <p>{error}</p>

          <button
            onClick={getDashboardData}
            className="retry-btn"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ================================
  // NO DATA
  // ================================
  if (!dashboardData) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          No dashboard data available.
        </div>
      </div>
    );
  }

  // ================================
  // EXTRACT DASHBOARD DATA
  // ================================

  // Today's Sales
  const todaySales =
    dashboardData.today_sales?.amount ?? 0;

  const todayInvoices =
    dashboardData.today_sales?.invoice_count ?? 0;

  // Payments Received
  const paymentsReceived =
    dashboardData.payments_received?.amount ?? 0;

  const paymentCustomers =
    dashboardData.payments_received?.customer_count ?? 0;

  // Total Outstanding
  const totalOutstanding =
    dashboardData.total_outstanding?.amount ?? 0;

  const activeCreditAccounts =
    dashboardData.total_outstanding
      ?.active_credit_accounts ?? 0;

  // Stock
  const stockValue =
    dashboardData.stock?.value ?? 0;

  const totalProducts =
    dashboardData.stock?.total_products ?? 0;

  const lowStockProducts =
    dashboardData.stock?.low_stock_products ?? 0;

  // Customers
  const totalCustomers =
    dashboardData.customers?.total ?? 0;

  const activeCustomers =
    dashboardData.customers?.active ?? 0;

  // Recent Customers
  const recentCustomers =
    dashboardData.recent_customers || [];

  return (
    <div className="dashboard-page">

      {/* ==========================================
          DASHBOARD HEADER
      ========================================== */}
      <div className="dashboard-header">

        <div>
          <h2>Dashboard</h2>
          <p>Business overview</p>
        </div>

        <div className="dashboard-date">
          <span>Owner</span>
          <span>•</span>
          <span>{formattedDate}</span>
        </div>

      </div>


      {/* ==========================================
          MAIN DASHBOARD METRIC CARDS
      ========================================== */}
      <div className="dashboard-content">

        {/* ======================================
            TODAY'S SALES
        ====================================== */}
        <div className="dashboard-card sales-card">

          <div className="card-title">
            Today's Sales
          </div>

          <div className="card-value">
            ₹{formatCurrency(todaySales)}
          </div>

          <div className="card-subtitle">
            {todayInvoices} invoices
          </div>

        </div>


        {/* ======================================
            PAYMENTS RECEIVED
        ====================================== */}
        <div className="dashboard-card payment-card">

          <div className="card-title">
            Payments Received
          </div>

          <div className="card-value">
            ₹{formatCurrency(paymentsReceived)}
          </div>

          <div className="card-subtitle">
            {paymentCustomers} customers
          </div>

        </div>


        {/* ======================================
            TOTAL OUTSTANDING
        ====================================== */}
        <div className="dashboard-card outstanding-card">

          <div className="card-title">
            Total Outstanding
          </div>

          <div className="card-value">
            ₹{formatCurrency(totalOutstanding)}
          </div>

          <div className="card-subtitle">
            {activeCreditAccounts} active credit accounts
          </div>

        </div>


        {/* ======================================
            STOCK VALUE
        ====================================== */}
        <div className="dashboard-card stock-card">

          <div className="card-title">
            Stock Value
          </div>

          <div className="card-value">
            ₹{formatCurrency(stockValue)}
          </div>

          <div className="card-subtitle">
            {totalProducts} products
          </div>

        </div>


        {/* ======================================
            LOW STOCK
        ====================================== */}
        <div className="dashboard-card low-stock-card">

          <div className="card-title">
            Low Stock
          </div>

          <div className="card-value">
            {lowStockProducts} items
          </div>

          <div className="card-subtitle">
            Need attention
          </div>

        </div>


        {/* ======================================
            TOTAL CUSTOMERS
        ====================================== */}
        <div className="dashboard-card total-customers-card">

          <div className="card-title">
            👥 Total Customers
          </div>

          <div className="card-value">
            {totalCustomers}
          </div>

          <div className="card-subtitle">
            Total registered customers
          </div>

        </div>


        {/* ======================================
            ACTIVE CUSTOMERS
        ====================================== */}
        <div className="dashboard-card active-customers-card">

          <div className="card-title">
            ✓ Active Customers
          </div>

          <div className="card-value">
            {activeCustomers}
          </div>

          <div className="card-subtitle">
            Currently active customers
          </div>

        </div>

      </div>


      {/* ==========================================
          RECENT CUSTOMERS SECTION
      ========================================== */}
      <div className="dashboard-customers-section">

        {/* Section Header */}
        <div className="customers-section-header">

          <div>
            <h3>Recent Customers</h3>

            <p>
              Latest customers added to AquaLedger360
            </p>
          </div>

          <div className="customer-count">
            {totalCustomers} Total Customers
          </div>

        </div>


        {/* ======================================
            CUSTOMER TABLE
        ====================================== */}
        {recentCustomers.length > 0 ? (

          <div className="customers-table-wrapper">

            <table className="customers-table">

              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Customer ID</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Status</th>
                </tr>
              </thead>


              <tbody>

                {recentCustomers.map(
                  (customer, index) => (

                    <tr
                      key={
                        customer.id || index
                      }
                    >

                      {/* Customer Name */}
                      <td>
                        <span className="customer-name">
                          {customer.customer_name}
                        </span>
                      </td>


                      {/* Customer ID */}
                      <td>
                        {customer.customer_code}
                      </td>


                      {/* Phone */}
                      <td>
                        {customer.phone}
                      </td>


                      {/* Email */}
                      <td>
                        {customer.email}
                      </td>


                      {/* Status */}
                      <td>

                        <span
                          className={
                            customer.status ===
                            "Active"
                              ? "status-paid"
                              : "status-pending"
                          }
                        >
                          {customer.status}
                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="no-customers">
            No customers found.
          </div>

        )}

      </div>


      {/* ==========================================
          REFRESH DASHBOARD
      ========================================== */}
      <div className="dashboard-actions">

        <button
          onClick={getDashboardData}
          className="refresh-dashboard-btn"
        >
          Refresh Dashboard
        </button>

      </div>

    </div>
  );
};

export default Dashboard;