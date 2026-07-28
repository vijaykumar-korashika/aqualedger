import React, { useEffect, useState } from "react";
import "./expenses.css";


const API_URL =
  "http://127.0.0.1:8000/expenses/expenses/";


const Expenses = () => {

  // ==========================================
  // State
  // ==========================================

  const [expenses, setExpenses] = useState([]);

  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(false);

  const [loadingExpenses, setLoadingExpenses] =
    useState(false);


  // ==========================================
  // Expense Form
  // ==========================================

  const [expense, setExpense] = useState({

    expense_type: "",

    description: "",

    amount: "",

    expense_date: "",

    payment_mode: "Cash",

    reference_number: "",

    notes: "",

  });


  // ==========================================
  // Load Expenses When Page Opens
  // ==========================================

  useEffect(() => {

    getExpenses();

  }, []);


  // ==========================================
  // Get All Expenses
  // ==========================================

  const getExpenses = async () => {

    try {

      setLoadingExpenses(true);

      const response = await fetch(API_URL);

      const data = await response.json();

      console.log(
        "GET Status:",
        response.status
      );

      console.log(
        "GET Expenses:",
        data
      );


      if (response.ok) {

        setExpenses(
          Array.isArray(data)
            ? data
            : []
        );

      } else {

        console.error(
          "Failed to load expenses:",
          data
        );

      }

    } catch (error) {

      console.error(
        "Get Expenses Error:",
        error
      );

    } finally {

      setLoadingExpenses(false);

    }

  };


  // ==========================================
  // Handle Input Change
  // ==========================================

  const handleChange = (event) => {

    const {
      name,
      value
    } = event.target;


    setExpense(
      (previousExpense) => ({

        ...previousExpense,

        [name]: value,

      })
    );

  };


  // ==========================================
  // Reset Form
  // ==========================================

  const resetForm = () => {

    setExpense({

      expense_type: "",

      description: "",

      amount: "",

      expense_date: "",

      payment_mode: "Cash",

      reference_number: "",

      notes: "",

    });

    setShowForm(false);

  };


  // ==========================================
  // Save Expense
  // ==========================================

  const saveExpense = async () => {


    // ========================================
    // Frontend Validation
    // ========================================

    if (!expense.expense_type) {

      alert(
        "Please select expense type."
      );

      return;

    }


    if (!expense.description.trim()) {

      alert(
        "Please enter expense description."
      );

      return;

    }


    if (
      !expense.amount ||
      Number(expense.amount) <= 0
    ) {

      alert(
        "Please enter a valid expense amount."
      );

      return;

    }


    if (!expense.expense_date) {

      alert(
        "Please select expense date."
      );

      return;

    }


    // ========================================
    // Payment Reference Validation
    // ========================================

    if (
      expense.payment_mode !== "Cash" &&
      !expense.reference_number.trim()
    ) {

      alert(
        "Please enter reference number."
      );

      return;

    }


    // ========================================
    // Data To Send Django
    // ========================================

    const expenseData = {

      expense_type:
        expense.expense_type,

      description:
        expense.description.trim(),

      amount:
        Number(expense.amount),

      expense_date:
        expense.expense_date,

      payment_mode:
        expense.payment_mode,

      reference_number:
        expense.reference_number.trim(),

      notes:
        expense.notes.trim(),

    };


    console.log(
      "Sending Expense Data:",
      expenseData
    );


    try {

      setLoading(true);


      // ======================================
      // POST API
      // ======================================

      const response = await fetch(
        API_URL,
        {

          method: "POST",

          headers: {

            "Content-Type":
              "application/json",

          },

          body:
            JSON.stringify(
              expenseData
            ),

        }
      );


      const data =
        await response.json();


      console.log(
        "POST Status:",
        response.status
      );

      console.log(
        "POST Response:",
        data
      );


      // ======================================
      // Success
      // ======================================

      if (response.ok) {

        alert(
          `Expense Added Successfully!\nExpense Code: ${data.expense_code}`
        );


        // Clear form

        setExpense({

          expense_type: "",

          description: "",

          amount: "",

          expense_date: "",

          payment_mode: "Cash",

          reference_number: "",

          notes: "",

        });


        // Close popup

        setShowForm(false);


        // Reload expenses

        await getExpenses();


        return;

      }


      // ======================================
      // Backend Validation Error
      // ======================================

      console.error(
        "Expense Creation Error:",
        data
      );


      if (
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
          errorMessages
        );

      } else {

        alert(
          "Failed to add expense."
        );

      }

    } catch (error) {

      console.error(
        "Save Expense Error:",
        error
      );


      alert(
        "Server Error. Please check Django server."
      );

    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // Calculate Total Expenses
  // ==========================================

  const totalExpenses =
    expenses.reduce(
      (total, item) => {

        return (
          total +
          Number(item.amount || 0)
        );

      },
      0
    );


  // ==========================================
  // JSX
  // ==========================================

  return (

    <div className="expenses-page">


      {/* ======================================
          Header
      ======================================= */}

      <div className="expenses-header">

        <div>

          <h2>
            Expenses
          </h2>

          <p>
            Track and manage business expenses
          </p>

        </div>


        <div className="user-info">

          Owner • Today

        </div>

      </div>


      {/* ======================================
          Summary Cards
      ======================================= */}

      <div className="expense-summary">


        <div className="summary-card">

          <span>
            Total Expenses
          </span>

          <strong>
            {expenses.length}
          </strong>

        </div>


        <div className="summary-card">

          <span>
            Total Amount
          </span>

          <strong>
            ₹
            {totalExpenses.toLocaleString(
              "en-GB",
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }
            )}

          </strong>

        </div>


      </div>


      {/* ======================================
          Controls
      ======================================= */}

      <div className="expenses-controls">


        <div>

          <h3>
            Expense Records
          </h3>

          <p>
            View all recorded expenses
          </p>

        </div>


        <button
          className="btn-primary"
          onClick={() =>
            setShowForm(true)
          }
        >

          + Add Expense

        </button>


      </div>


      {/* ======================================
          Expense Table
      ======================================= */}

      <div className="table-container">

        <table>

          <thead>

            <tr>

              <th>
                Expense Code
              </th>

              <th>
                Type
              </th>

              <th>
                Description
              </th>

              <th>
                Amount
              </th>

              <th>
                Date
              </th>

              <th>
                Payment Mode
              </th>

              <th>
                Reference
              </th>

            </tr>

          </thead>


          <tbody>


            {loadingExpenses ? (

              <tr>

                <td
                  colSpan="7"
                  className="empty-table"
                >

                  Loading expenses...

                </td>

              </tr>

            ) : expenses.length > 0 ? (

              expenses.map(
                (item) => (

                  <tr
                    key={item.id}
                  >

                    <td>

                      <strong>
                        {item.expense_code}
                      </strong>

                    </td>


                    <td>

                      <span className="expense-type">

                        {item.expense_type}

                      </span>

                    </td>


                    <td>

                      {item.description}

                    </td>


                    <td>

                      <strong>

                        ₹
                        {Number(
                          item.amount
                        ).toLocaleString(
                          "en-GB",
                          {
                            minimumFractionDigits: 2,
                          }
                        )}

                      </strong>

                    </td>


                    <td>

                      {item.expense_date}

                    </td>


                    <td>

                      {item.payment_mode}

                    </td>


                    <td>

                      {item.reference_number ||
                        "-"}

                    </td>


                  </tr>

                )
              )

            ) : (

              <tr>

                <td
                  colSpan="7"
                  className="empty-table"
                >

                  No Expenses Found

                </td>

              </tr>

            )}


          </tbody>

        </table>

      </div>


      {/* ======================================
          Add Expense Popup
      ======================================= */}

      {showForm && (

        <div className="popup-overlay">


          <div className="expense-form">


            <div className="form-header">

              <div>

                <h2>
                  Add Expense
                </h2>

                <p>
                  Enter expense details
                </p>

              </div>


              <button
                className="close-btn"
                onClick={resetForm}
              >

                ×

              </button>

            </div>


            {/* Expense Type */}

            <div className="form-group">

              <label>
                Expense Type
              </label>

              <select
                name="expense_type"
                value={
                  expense.expense_type
                }
                onChange={
                  handleChange
                }
              >

                <option value="">
                  Select Expense Type
                </option>

                <option value="Feed">
                  Feed
                </option>

                <option value="Medicine">
                  Medicine
                </option>

                <option value="Transport">
                  Transport
                </option>

                <option value="Electricity">
                  Electricity
                </option>

                <option value="Labour">
                  Labour
                </option>

                <option value="Maintenance">
                  Maintenance
                </option>

                <option value="Equipment">
                  Equipment
                </option>

                <option value="Rent">
                  Rent
                </option>

                <option value="Other">
                  Other
                </option>

              </select>

            </div>


            {/* Description */}

            <div className="form-group">

              <label>
                Description
              </label>

              <input
                type="text"
                name="description"
                placeholder="Enter expense description"
                value={
                  expense.description
                }
                onChange={
                  handleChange
                }
              />

            </div>


            {/* Amount */}

            <div className="form-group">

              <label>
                Amount
              </label>

              <input
                type="number"
                name="amount"
                placeholder="Enter amount"
                value={
                  expense.amount
                }
                onChange={
                  handleChange
                }
                min="0"
                step="0.01"
              />

            </div>


            {/* Date */}

            <div className="form-group">

              <label>
                Expense Date
              </label>

              <input
                type="date"
                name="expense_date"
                value={
                  expense.expense_date
                }
                onChange={
                  handleChange
                }
              />

            </div>


            {/* Payment Mode */}

            <div className="form-group">

              <label>
                Payment Mode
              </label>

              <select
                name="payment_mode"
                value={
                  expense.payment_mode
                }
                onChange={
                  handleChange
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
                placeholder="Enter reference number"
                value={
                  expense.reference_number
                }
                onChange={
                  handleChange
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
                placeholder="Enter additional notes"
                value={
                  expense.notes
                }
                onChange={
                  handleChange
                }
                rows="3"
              />

            </div>


            {/* Buttons */}

            <div className="form-buttons">


              <button
                className="btn-cancel"
                onClick={resetForm}
                disabled={loading}
              >

                Cancel

              </button>


              <button
                className="btn-primary"
                onClick={saveExpense}
                disabled={loading}
              >

                {loading
                  ? "Saving..."
                  : "Save Expense"}

              </button>


            </div>


          </div>

        </div>

      )}

    </div>

  );

};


export default Expenses;