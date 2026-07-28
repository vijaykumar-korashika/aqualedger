import React, { useEffect, useState } from "react";
import "./Reports.css";

import { getReportsSummary } from "../../services/reportService";

const Reports = () => {
  // =====================================================
  // STATE
  // =====================================================

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // FETCH REPORTS
  // =====================================================

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getReportsSummary();

      console.log("REPORT API RESPONSE:", data);

      if (data && data.status === true) {
        setReportData(data);
      } else {
        setError(
          data?.message || "Failed to load reports"
        );
      }
    } catch (error) {
      console.error("REPORT API ERROR:", error);

      setError(
        "Unable to load report data from server."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="reports-page">
        <div className="reports-loading">
          <div className="loading-spinner"></div>

          <h3>Loading Reports</h3>

          <p>
            Please wait while we fetch your report data...
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="reports-page">
        <div className="reports-error">
          <div className="error-icon">!</div>

          <h3>Unable to Load Reports</h3>

          <p>{error}</p>

          <button
            className="report-retry-btn"
            onClick={fetchReports}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =====================================================
  // SAFETY CHECK
  // =====================================================

  if (!reportData) {
    return null;
  }

  // =====================================================
  // SAFE DATA
  // =====================================================

  const customers = reportData.customers || {};
  const products = reportData.products || {};
  const sales = reportData.sales || {};
  const payments = reportData.payments || {};
  const expenses = reportData.expenses || {};
  const profit = reportData.profit || {};

  const reportDate =
    reportData.report_date || "";

  // =====================================================
  // SAFE NUMBERS
  // =====================================================

  const totalSales =
    Number(sales.total || 0);

  const paidSales =
    Number(sales.paid || 0);

  const monthlySales =
    Number(sales.this_month || 0);

  const totalPayments =
    Number(payments.total || 0);

  const totalExpenses =
    Number(expenses.total || 0);

  const netProfit =
    Number(profit.net_profit || 0);

  // =====================================================
  // PAID SALES PERCENTAGE
  // =====================================================

  const paidPercentage =
    totalSales > 0
      ? Math.min(
          Math.max(
            (paidSales / totalSales) * 100,
            0
          ),
          100
        )
      : 0;

  // =====================================================
  // MONTHLY SALES PERCENTAGE
  // =====================================================

  const monthlySalesPercentage =
    totalSales > 0
      ? Math.min(
          Math.max(
            (monthlySales / totalSales) * 100,
            0
          ),
          100
        )
      : 0;

  // =====================================================
  // FORMAT CURRENCY
  // =====================================================

  const formatCurrency = (value) => {
    const numberValue = Number(value || 0);

    return `₹ ${numberValue.toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;
  };

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <div className="reports-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="reports-header">

        <div className="reports-title-section">

          <div className="reports-icon">
            📊
          </div>

          <div>
            <h1>
              Reports & Analytics
            </h1>

            <p>
              Track your business performance
              and financial summary
            </p>
          </div>

        </div>

        <div className="reports-header-actions">

          <div className="report-date-box">

            <span className="date-label">
              Report Date
            </span>

            <strong>
              {reportDate}
            </strong>

          </div>

          <button
            className="export-btn"
            onClick={() => window.print()}
          >
            <span>⇩</span>
            Export / Print
          </button>

        </div>

      </div>


      {/* =================================================
          SUMMARY CARDS
      ================================================= */}

      <div className="report-summary-grid">

        {/* TOTAL SALES */}

        <div className="report-card sales-card">

          <div className="report-card-top">

            <div>
              <span className="report-card-label">
                Total Sales
              </span>

              <h2>
                {formatCurrency(totalSales)}
              </h2>
            </div>

            <div className="report-card-icon">
              ₹
            </div>

          </div>

          <div className="report-card-footer">

            <span>
              Paid Sales
            </span>

            <strong>
              {formatCurrency(paidSales)}
            </strong>

          </div>

        </div>


        {/* TODAY SALES */}

        <div className="report-card today-card">

          <div className="report-card-top">

            <div>
              <span className="report-card-label">
                Today's Sales
              </span>

              <h2>
                {formatCurrency(sales.today)}
              </h2>
            </div>

            <div className="report-card-icon">
              📈
            </div>

          </div>

          <div className="report-card-footer">

            <span>
              Transactions Today
            </span>

            <strong>
              {sales.today_count || 0}
            </strong>

          </div>

        </div>


        {/* PAYMENTS */}

        <div className="report-card payment-card">

          <div className="report-card-top">

            <div>
              <span className="report-card-label">
                Total Collections
              </span>

              <h2>
                {formatCurrency(totalPayments)}
              </h2>
            </div>

            <div className="report-card-icon">
              💳
            </div>

          </div>

          <div className="report-card-footer">

            <span>
              Collected Today
            </span>

            <strong>
              {formatCurrency(payments.today)}
            </strong>

          </div>

        </div>


        {/* PROFIT */}

        <div className="report-card profit-card">

          <div className="report-card-top">

            <div>
              <span className="report-card-label">
                Net Profit
              </span>

              <h2>
                {formatCurrency(netProfit)}
              </h2>
            </div>

            <div className="report-card-icon">
              ✓
            </div>

          </div>

          <div className="report-card-footer">

            <span>
              Sales - Expenses
            </span>

            <strong>
              {formatCurrency(totalExpenses)}
            </strong>

          </div>

        </div>

      </div>


      {/* =================================================
          MAIN GRID
      ================================================= */}

      <div className="reports-main-grid">


        {/* =================================================
            SALES PERFORMANCE
        ================================================= */}

        <div className="report-panel">

          <div className="panel-header">

            <div>

              <h3>
                Sales Performance
              </h3>

              <p>
                Overview of sales and collections
              </p>

            </div>

            <span className="panel-badge">
              Live Data
            </span>

          </div>


          <div className="performance-content">


            {/* TOTAL SALES */}

            <div className="performance-item">

              <div className="performance-label">

                <span>
                  Total Sales
                </span>

                <strong>
                  {formatCurrency(totalSales)}
                </strong>

              </div>

              <div className="progress-track">

                <div
                  className="progress-bar sales-progress"
                  style={{
                    width:
                      totalSales > 0
                        ? "100%"
                        : "0%",
                  }}
                />

              </div>

            </div>


            {/* PAID SALES */}

            <div className="performance-item">

              <div className="performance-label">

                <span>
                  Paid Sales
                </span>

                <strong>
                  {formatCurrency(paidSales)}
                </strong>

              </div>

              <div className="progress-track">

                <div
                  className="progress-bar paid-progress"
                  style={{
                    width:
                      paidPercentage > 0
                        ? `${paidPercentage}%`
                        : "0%",
                  }}
                />

              </div>

              <small>
                {paidPercentage.toFixed(1)}%
                {" "}of total sales collected
              </small>

            </div>


            {/* MONTHLY SALES */}

            <div className="performance-item">

              <div className="performance-label">

                <span>
                  This Month Sales
                </span>

                <strong>
                  {formatCurrency(monthlySales)}
                </strong>

              </div>

              <div className="progress-track">

                <div
                  className="progress-bar monthly-progress"
                  style={{
                    width:
                      monthlySalesPercentage > 0
                        ? `${monthlySalesPercentage}%`
                        : "0%",
                  }}
                />

              </div>

              <small>
                {monthlySalesPercentage.toFixed(1)}%
                {" "}of total sales
              </small>

            </div>

          </div>

        </div>


        {/* =================================================
            BUSINESS SUMMARY
        ================================================= */}

        <div className="report-panel">

          <div className="panel-header">

            <div>

              <h3>
                Business Summary
              </h3>

              <p>
                Financial overview
              </p>

            </div>

          </div>


          <div className="business-summary-list">

            <div className="business-row">

              <span>
                Total Sales
              </span>

              <strong>
                {formatCurrency(totalSales)}
              </strong>

            </div>


            <div className="business-row">

              <span>
                Total Payments
              </span>

              <strong>
                {formatCurrency(totalPayments)}
              </strong>

            </div>


            <div className="business-row">

              <span>
                Total Expenses
              </span>

              <strong>
                {formatCurrency(totalExpenses)}
              </strong>

            </div>


            <div className="business-row">

              <span>
                Today's Sales
              </span>

              <strong>
                {formatCurrency(sales.today)}
              </strong>

            </div>


            <div className="business-row">

              <span>
                Today's Payments
              </span>

              <strong>
                {formatCurrency(payments.today)}
              </strong>

            </div>


            <div className="business-row">

              <span>
                Today's Expenses
              </span>

              <strong>
                {formatCurrency(expenses.today)}
              </strong>

            </div>


            <div className="business-row business-total">

              <span>
                Net Profit
              </span>

              <strong>
                {formatCurrency(netProfit)}
              </strong>

            </div>

          </div>

        </div>

      </div>


      {/* =================================================
          MONTHLY PERFORMANCE
      ================================================= */}

      <div className="section-heading">

        <div>

          <h3>
            Monthly Performance
          </h3>

          <p>
            Current month financial activity
          </p>

        </div>

      </div>


      <div className="monthly-grid">


        <div className="monthly-card">

          <div className="monthly-card-icon sales-icon">
            ₹
          </div>

          <div>

            <span>
              This Month Sales
            </span>

            <h3>
              {formatCurrency(monthlySales)}
            </h3>

          </div>

        </div>


        <div className="monthly-card">

          <div className="monthly-card-icon payment-icon">
            💳
          </div>

          <div>

            <span>
              This Month Collections
            </span>

            <h3>
              {formatCurrency(payments.this_month)}
            </h3>

          </div>

        </div>


        <div className="monthly-card">

          <div className="monthly-card-icon expense-icon">
            ↓
          </div>

          <div>

            <span>
              This Month Expenses
            </span>

            <h3>
              {formatCurrency(expenses.this_month)}
            </h3>

          </div>

        </div>

      </div>


      {/* =================================================
          BUSINESS OVERVIEW
      ================================================= */}

      <div className="section-heading overview-heading">

        <div>

          <h3>
            Business Overview
          </h3>

          <p>
            Customers, products and inventory status
          </p>

        </div>

      </div>


      <div className="overview-grid">


        {/* CUSTOMERS */}

        <div className="overview-card">

          <div className="overview-card-header">

            <div className="overview-icon customer-icon">
              👥
            </div>

            <span>
              Customers
            </span>

          </div>

          <h2>
            {customers.total || 0}
          </h2>

          <div className="overview-details">

            <span>
              Active

              <strong>
                {customers.active || 0}
              </strong>
            </span>

            <span>
              Inactive

              <strong>
                {customers.inactive || 0}
              </strong>
            </span>

          </div>

        </div>


        {/* OUTSTANDING */}

        <div className="overview-card">

          <div className="overview-card-header">

            <div className="overview-icon outstanding-icon">
              ₹
            </div>

            <span>
              Outstanding
            </span>

          </div>

          <h2>
            {formatCurrency(
              customers.outstanding
            )}
          </h2>

          <p>
            Pending customer balance
          </p>

        </div>


        {/* PRODUCTS */}

        <div className="overview-card">

          <div className="overview-card-header">

            <div className="overview-icon product-icon">
              📦
            </div>

            <span>
              Products
            </span>

          </div>

          <h2>
            {products.total || 0}
          </h2>

          <p>
            Active products:{" "}
            <strong>
              {products.active || 0}
            </strong>
          </p>

        </div>


        {/* LOW STOCK */}

        <div className="overview-card low-stock-card">

          <div className="overview-card-header">

            <div className="overview-icon stock-icon">
              !
            </div>

            <span>
              Low Stock
            </span>

          </div>

          <h2>
            {products.low_stock || 0}
          </h2>

          <p>
            Products need restocking
          </p>

        </div>

      </div>

    </div>
  );
};

export default Reports; 