import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./customerdetails.css";

const API_URL = "http://127.0.0.1:8000/api/customers/";

function CustomerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [summary, setSummary] = useState({
    current_outstanding: 0,
    total_purchases: 0,
    total_payments: 0,
    available_credit: 0,
  });
  const [ledger, setLedger] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [activeTab, setActiveTab] = useState("ledger");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  useEffect(() => {
    const getCustomerDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}${id}/`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Failed to load customer details");
        }

        setCustomer(data.customer || data);
        setSummary(data.summary || {
          current_outstanding: Number(data.outstanding || 0),
          total_purchases: 0,
          total_payments: 0,
          available_credit: 0,
        });
        setLedger(Array.isArray(data.ledger) ? data.ledger : []);
        setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
        setPayments(Array.isArray(data.payments) ? data.payments : []);
      } catch (err) {
        setError("Unable to load customer details.");
      } finally {
        setLoading(false);
      }
    };

    getCustomerDetails();
  }, [id]);

  if (loading) {
    return <div className="customer-details-page">Loading customer details...</div>;
  }

  if (error) {
    return (
      <div className="customer-details-page">
        <div className="customer-error">
          <h3>Customer Details Error</h3>
          <p>{error}</p>
          <button onClick={() => navigate("/customers")}>Back</button>
        </div>
      </div>
    );
  }

  if (!customer) {
    return <div className="customer-details-page">No customer found.</div>;
  }

  return (
    <div className="customer-details-page">
      <div className="customer-details-header">
        <div>
          <button className="back-btn" onClick={() => navigate("/customers")}>
            ← Back to Customers
          </button>
          <h2>{customer.customer_name}</h2>
          <p>
            {customer.customer_code} • {customer.phone} • {customer.village}
          </p>
        </div>

        <div className={customer.status === "Active" ? "status-active" : "status-inactive"}>
          {customer.status || "Active"}
        </div>
      </div>

      <div className="customer-summary-grid">
        <div className="summary-card">
          <span>Current Outstanding</span>
          <strong>₹{formatMoney(summary.current_outstanding)}</strong>
        </div>
        <div className="summary-card">
          <span>Total Purchases</span>
          <strong>₹{formatMoney(summary.total_purchases)}</strong>
        </div>
        <div className="summary-card">
          <span>Total Payments</span>
          <strong>₹{formatMoney(summary.total_payments)}</strong>
        </div>
        <div className="summary-card">
          <span>Available Credit</span>
          <strong>₹{formatMoney(summary.available_credit)}</strong>
        </div>
      </div>

      <div className="tabs-bar">
        <button className={activeTab === "ledger" ? "tab-btn active" : "tab-btn"} onClick={() => setActiveTab("ledger")}>
          Ledger
        </button>
        <button className={activeTab === "invoices" ? "tab-btn active" : "tab-btn"} onClick={() => setActiveTab("invoices")}>
          Invoices
        </button>
        <button className={activeTab === "payments" ? "tab-btn active" : "tab-btn"} onClick={() => setActiveTab("payments")}>
          Payments
        </button>
        <button className={activeTab === "profile" ? "tab-btn active" : "tab-btn"} onClick={() => setActiveTab("profile")}>
          Profile
        </button>
      </div>

      {activeTab === "ledger" && (
        <div className="tab-panel">
          <h3>Ledger</h3>
          {ledger.length > 0 ? (
            <div className="table-wrapper">
              <table className="details-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Reference</th>
                    <th>Description</th>
                    <th>Debit</th>
                    <th>Credit</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((item, index) => (
                    <tr key={index}>
                      <td>{String(item.date || "-")}</td>
                      <td>{item.reference || "-"}</td>
                      <td>{item.description || "-"}</td>
                      <td>₹{formatMoney(item.debit)}</td>
                      <td>₹{formatMoney(item.credit)}</td>
                      <td>₹{formatMoney(item.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No ledger entries found.</div>
          )}
        </div>
      )}

      {activeTab === "invoices" && (
        <div className="tab-panel">
          <h3>Invoices</h3>
          {invoices.length > 0 ? (
            <div className="table-wrapper">
              <table className="details-table">
                <thead>
                  <tr>
                    <th>Invoice No</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((item, index) => (
                    <tr key={index}>
                      <td>{item.invoice_no || "-"}</td>
                      <td>{String(item.date || "-")}</td>
                      <td>₹{formatMoney(item.amount)}</td>
                      <td>{item.status || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No invoices found.</div>
          )}
        </div>
      )}

      {activeTab === "payments" && (
        <div className="tab-panel">
          <h3>Payments</h3>
          {payments.length > 0 ? (
            <div className="table-wrapper">
              <table className="details-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Mode</th>
                    <th>Reference</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((item, index) => (
                    <tr key={index}>
                      <td>{String(item.date || "-")}</td>
                      <td>{item.mode || "-"}</td>
                      <td>{item.reference || "-"}</td>
                      <td>₹{formatMoney(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No payments found.</div>
          )}
        </div>
      )}

      {activeTab === "profile" && (
        <div className="tab-panel">
          <h3>Profile</h3>
          <div className="profile-box">
            <div className="profile-row">
              <span>Customer Code</span>
              <strong>{customer.customer_code || "-"}</strong>
            </div>
            <div className="profile-row">
              <span>Name</span>
              <strong>{customer.customer_name || "-"}</strong>
            </div>
            <div className="profile-row">
              <span>Phone</span>
              <strong>{customer.phone || "-"}</strong>
            </div>
            <div className="profile-row">
              <span>Village</span>
              <strong>{customer.village || "-"}</strong>
            </div>
            <div className="profile-row">
              <span>Pond</span>
              <strong>{customer.pond || "-"}</strong>
            </div>
            <div className="profile-row">
              <span>Status</span>
              <strong>{customer.status || "Active"}</strong>
            </div>
          </div>
        </div>
      )}

      <div className="customer-actions">
        <button className="primary-btn">Record Payment</button>
      </div>
    </div>
  );
}

export default CustomerDetails;