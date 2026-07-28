import React, { useEffect, useState } from "react";
import "./payment.css";


// ==================================================
// API URLs
// ==================================================

const CUSTOMER_API_URL =
  "http://127.0.0.1:8000/api/customers/";

const PAYMENT_API_URL =
  "http://127.0.0.1:8000/payments/payments/";


// ==================================================
// Payments Component
// ==================================================

const Payments = () => {

  // ==================================================
  // State
  // ==================================================

  const [customers, setCustomers] = useState([]);

  const [searchText, setSearchText] = useState("");

  const [selectedCustomer, setSelectedCustomer] =
    useState(null);

  const [loading, setLoading] = useState(false);

  const [loadingCustomers, setLoadingCustomers] =
    useState(false);


  // ==================================================
  // Payment Form State
  // ==================================================

  const [payment, setPayment] = useState({

    amount: "",

    payment_mode: "UPI",

    reference_number: "",

    notes: "",

  });


  // ==================================================
  // Load Customers When Page Opens
  // ==================================================

  useEffect(() => {

    getCustomers();

  }, []);


  // ==================================================
  // Get Customers From Django
  // ==================================================

  const getCustomers = async () => {

    try {

      setLoadingCustomers(true);

      const response = await fetch(
        CUSTOMER_API_URL
      );

      const data = await response.json();

      console.log(
        "Customer API Status:",
        response.status
      );

      console.log(
        "Customer API Response:",
        data
      );


      if (response.ok) {

        const customerList =
          Array.isArray(data)
            ? data
            : [];

        setCustomers(customerList);

        return customerList;

      }


      console.error(
        "Failed to load customers:",
        data
      );

      return [];

    } catch (error) {

      console.error(
        "Get Customers Error:",
        error
      );

      return [];

    } finally {

      setLoadingCustomers(false);

    }

  };


  // ==================================================
  // Search Customer
  // ==================================================

  const handleSearch = (event) => {

    const value =
      event.target.value;

    setSearchText(value);


    // Clear selected customer
    // if search box is empty

    if (!value.trim()) {

      setSelectedCustomer(null);

      return;

    }


    const searchValue =
      value.toLowerCase().trim();


    // Find customer by:
    // 1. Customer Code
    // 2. Customer Name
    // 3. Phone

    const customer =
      customers.find(
        (item) =>

          item.customer_code
            ?.toLowerCase()
            .includes(searchValue)

          ||

          item.customer_name
            ?.toLowerCase()
            .includes(searchValue)

          ||

          item.phone
            ?.toLowerCase()
            .includes(searchValue)
      );


    setSelectedCustomer(
      customer || null
    );

  };


  // ==================================================
  // Payment Input Change
  // ==================================================

  const handlePaymentChange = (
    event
  ) => {

    const {
      name,
      value
    } = event.target;


    setPayment(
      (previousPayment) => ({

        ...previousPayment,

        [name]: value,

      })
    );

  };


  // ==================================================
  // Payment Amount
  // ==================================================

  const paymentAmount =
    Number(payment.amount) || 0;


  // ==================================================
  // Current Outstanding
  // ==================================================

  const currentOutstanding =
    selectedCustomer
      ? Number(
          selectedCustomer.outstanding
        ) || 0
      : 0;


  // ==================================================
  // Outstanding After Payment
  // ==================================================

  const outstandingAfterPayment =
    selectedCustomer
      ? Math.max(
          currentOutstanding -
            paymentAmount,
          0
        )
      : 0;


  // ==================================================
  // Reset Payment Form
  // ==================================================

  const resetPaymentForm = () => {

    setPayment({

      amount: "",

      payment_mode: "UPI",

      reference_number: "",

      notes: "",

    });

  };


  // ==================================================
  // Save Payment
  // ==================================================

  const savePayment = async () => {

    // ----------------------------------------------
    // Validate Customer
    // ----------------------------------------------

    if (!selectedCustomer) {

      alert(
        "Please search and select a customer."
      );

      return;

    }


    // ----------------------------------------------
    // Validate Amount
    // ----------------------------------------------

    if (
      !payment.amount ||
      paymentAmount <= 0
    ) {

      alert(
        "Please enter a valid payment amount."
      );

      return;

    }


    // ----------------------------------------------
    // Check Outstanding
    // ----------------------------------------------

    if (
      paymentAmount >
      currentOutstanding
    ) {

      alert(
        "Payment amount cannot be greater than outstanding amount."
      );

      return;

    }


    // ----------------------------------------------
    // Reference Number
    // ----------------------------------------------

    if (
      payment.payment_mode !== "Cash" &&
      !payment.reference_number.trim()
    ) {

      alert(
        "Please enter a reference number for this payment."
      );

      return;

    }


    // ----------------------------------------------
    // Payment Data
    // ----------------------------------------------

    const paymentData = {

      customer:
        selectedCustomer.id,

      amount:
        paymentAmount,

      payment_mode:
        payment.payment_mode,

      reference_number:
        payment.reference_number.trim(),

      notes:
        payment.notes.trim(),

    };


    console.log(
      "Sending Payment Data:",
      paymentData
    );


    try {

      setLoading(true);


      // --------------------------------------------
      // POST Payment To Django
      // --------------------------------------------

      const response = await fetch(
        PAYMENT_API_URL,
        {

          method: "POST",

          headers: {

            "Content-Type":
              "application/json",

          },

          body:
            JSON.stringify(
              paymentData
            ),

        }
      );


      const data =
        await response.json();


      console.log(
        "Payment Status:",
        response.status
      );

      console.log(
        "Payment Response:",
        data
      );


      // --------------------------------------------
      // Payment Success
      // --------------------------------------------

      if (response.ok) {

        alert(
          "Payment Saved Successfully!"
        );


        // Get updated customer list

        const updatedCustomers =
          await getCustomers();


        // Find updated customer

        const updatedCustomer =
          updatedCustomers.find(
            (item) =>
              item.id ===
              selectedCustomer.id
          );


        // Update account details

        if (updatedCustomer) {

          setSelectedCustomer(
            updatedCustomer
          );

        }


        // Clear payment form

        resetPaymentForm();


        return;

      }


      // --------------------------------------------
      // Django Validation Error
      // --------------------------------------------

      console.error(
        "Payment Creation Error:",
        data
      );


      if (
        data &&
        typeof data === "object"
      ) {

        const errorMessages =
          Object.entries(data)
            .map(
              ([field, errors]) => {

                if (
                  Array.isArray(errors)
                ) {

                  return (
                    `${field}: ${errors.join(", ")}`
                  );

                }

                return (
                  `${field}: ${errors}`
                );

              }
            )
            .join("\n");


        alert(
          errorMessages ||
          "Failed to save payment."
        );

      } else {

        alert(
          "Failed to save payment."
        );

      }

    } catch (error) {

      console.error(
        "Save Payment Error:",
        error
      );


      alert(
        "Server Error. Please check Django server."
      );

    } finally {

      setLoading(false);

    }

  };


  // ==================================================
  // JSX
  // ==================================================

  return (

    <div className="payments-page">


      {/* ==================================================
          PAGE HEADER
      ================================================== */}

      <div className="payments-header">

        <div>

          <h2>
            Payments
          </h2>

          <p>
            Record and manage customer payments
          </p>

        </div>


        <div className="user-info">

          Owner • Today

        </div>

      </div>



      {/* ==================================================
          CUSTOMER SEARCH
      ================================================== */}

      <div className="customer-search-section">

        <label>
          Customer
        </label>


        <input

          type="text"

          placeholder="Search Customer ID, Name or Phone"

          value={searchText}

          onChange={handleSearch}

          className="customer-search-input"

        />

      </div>



      {/* ==================================================
          LOADING CUSTOMERS
      ================================================== */}

      {loadingCustomers && (

        <div className="loading-message">

          Loading customers...

        </div>

      )}



      {/* ==================================================
          NO CUSTOMER FOUND
      ================================================== */}

      {searchText &&
        !selectedCustomer &&
        !loadingCustomers && (

          <div className="no-customer">

            No customer found.

          </div>

        )}



      {/* ==================================================
          SELECTED CUSTOMER
      ================================================== */}

      {selectedCustomer && (

        <div className="payment-layout">


          {/* ==================================================
              CUSTOMER ACCOUNT
          ================================================== */}

          <div className="customer-account card-box">

            <h3>
              Customer Account
            </h3>


            <h2>

              {
                selectedCustomer.customer_name
              }

            </h2>


            <div className="account-details">


              {/* Customer Code */}

              <div className="detail-item">

                <span>
                  Customer ID
                </span>

                <strong>

                  {
                    selectedCustomer.customer_code
                  }

                </strong>

              </div>



              {/* Phone */}

              <div className="detail-item">

                <span>
                  Phone
                </span>

                <strong>

                  {
                    selectedCustomer.phone
                  }

                </strong>

              </div>



              {/* Village */}

              <div className="detail-item">

                <span>
                  Village
                </span>

                <strong>

                  {
                    selectedCustomer.village
                  }

                </strong>

              </div>



              {/* Outstanding */}

              <div className="detail-item">

                <span>
                  Outstanding
                </span>

                <strong className="outstanding-amount">

                  ₹
                  {currentOutstanding.toLocaleString(
                    "en-IN"
                  )}

                </strong>

              </div>



              {/* Status */}

              <div className="detail-item">

                <span>
                  Account Status
                </span>

                <strong>

                  {
                    selectedCustomer.status
                  }

                </strong>

              </div>


            </div>

          </div>



          {/* ==================================================
              RECORD PAYMENT
          ================================================== */}

          <div className="record-payment card-box">

            <h3>
              Record Payment
            </h3>


            {/* Amount */}

            <div className="form-group">

              <label>
                Amount
              </label>

              <div className="input-with-icon">

                <span>
                  ₹
                </span>

                <input

                  type="number"

                  name="amount"

                  placeholder="Enter payment amount"

                  value={
                    payment.amount
                  }

                  onChange={
                    handlePaymentChange
                  }

                  min="0"

                  step="0.01"

                />

              </div>

            </div>



            {/* Payment Mode */}

            <div className="form-group">

              <label>
                Payment Mode
              </label>

              <select

                name="payment_mode"

                value={
                  payment.payment_mode
                }

                onChange={
                  handlePaymentChange
                }

              >

                <option value="Cash">
                  Cash
                </option>

                <option value="UPI">
                  UPI
                </option>

                <option value="Bank Transfer">
                  Bank Transfer
                </option>

                <option value="Cheque">
                  Cheque
                </option>

              </select>

            </div>



            {/* Reference Number */}

            <div className="form-group">

              <label>
                Reference Number
              </label>

              <input

                type="text"

                name="reference_number"

                placeholder="Transaction / Reference Number"

                value={
                  payment.reference_number
                }

                onChange={
                  handlePaymentChange
                }

              />

            </div>



            {/* Notes */}

            <div className="form-group">

              <label>
                Notes
              </label>

              <textarea

                name="notes"

                placeholder="Enter payment notes"

                value={
                  payment.notes
                }

                onChange={
                  handlePaymentChange
                }

                rows="3"

              />

            </div>



            {/* After Payment */}

            <div className="after-payment">

              <span>
                After Payment
              </span>

              <strong>

                ₹
                {
                  outstandingAfterPayment.toLocaleString(
                    "en-IN"
                  )
                }

                {" "}Outstanding

              </strong>

            </div>



            {/* Save Payment */}

            <button

              className="save-payment-btn"

              onClick={
                savePayment
              }

              disabled={
                loading
              }

            >

              {loading
                ? "Saving Payment..."
                : "Save Payment"}

            </button>


          </div>

        </div>

      )}

    </div>

  );

};


export default Payments;