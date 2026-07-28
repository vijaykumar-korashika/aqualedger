import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./customers.css";

const API_URL = "http://127.0.0.1:8000/api/customers/";

const Customers = () => {

  // ================================
  // Navigation
  // ================================

  const navigate = useNavigate();


  // ================================
  // State
  // ================================

  const [showForm, setShowForm] = useState(false);

  const [customers, setCustomers] = useState([]);

  const [loading, setLoading] = useState(false);

  const [customer, setCustomer] = useState({
    customer_name: "",
    phone: "",
    village: "",
    pond: "",
  });


  // ================================
  // Get All Customers
  // ================================

  const getCustomers = async () => {

    try {

      setLoading(true);

      const response = await fetch(API_URL);

      const data = await response.json();

      console.log("GET Status:", response.status);

      console.log("GET Response:", data);


      if (response.ok) {

        setCustomers(
          Array.isArray(data)
            ? data
            : []
        );

      } else {

        console.error(
          "Failed to load customers:",
          data
        );

      }

    } catch (error) {

      console.error(
        "Get Customers Error:",
        error
      );

    } finally {

      setLoading(false);

    }

  };
  
  // ================================
  // Load Customers On Page Load
  // ================================

  useEffect(() => {

    getCustomers();

  }, []);


  // ================================
  // Handle Customer Input Change
  // ================================

  const handleChange = (event) => {

    const {
      name,
      value,
    } = event.target;


    setCustomer(
      (previousCustomer) => ({

        ...previousCustomer,

        [name]: value,

      })
    );

  };


  // ================================
  // Reset Form
  // ================================

  const resetForm = () => {

    setCustomer({

      customer_name: "",
      phone: "",
      village: "",
      pond: "",

    });

    setShowForm(false);

  };


  // ================================
  // Save Customer
  // ================================

  const saveCustomer = async () => {


    // ================================
    // Frontend Validation
    // ================================

    if (!customer.customer_name.trim()) {

      alert(
        "Please enter customer name"
      );

      return;

    }


    if (!customer.phone.trim()) {

      alert(
        "Please enter phone number"
      );

      return;

    }


    if (!customer.village.trim()) {

      alert(
        "Please enter village"
      );

      return;

    }


    if (!customer.pond) {

      alert(
        "Please enter pond area"
      );

      return;

    }


    try {

      setLoading(true);


      // ================================
      // POST Customer
      // ================================

      const response = await fetch(
        API_URL,
        {

          method: "POST",

          headers: {

            "Content-Type":
              "application/json",

          },

          body: JSON.stringify({

            customer_name:
              customer.customer_name.trim(),

            phone:
              customer.phone.trim(),

            village:
              customer.village.trim(),

            pond:
              customer.pond,

          }),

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


      // ================================
      // Success
      // ================================

      if (response.ok) {

        alert(
          "Customer Added Successfully!"
        );


        // Reset Form

        resetForm();


        // Reload Customer List

        await getCustomers();


        return;

      }


      // ================================
      // Backend Validation Error
      // ================================

      console.error(
        "Customer Creation Failed:",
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

                  return `${field}: ${errors.join(
                    ", "
                  )}`;

                }

                return `${field}: ${errors}`;

              }
            )

            .join("\n");


        alert(
          errorMessages
        );

      } else {

        alert(
          "Failed to add customer"
        );

      }

    } catch (error) {

      console.error(
        "Save Customer Error:",
        error
      );


      alert(
        "Server Error. Please check whether Django server is running."
      );

    } finally {

      setLoading(false);

    }

  };


  // ================================
  // Open Customer Details
  // ================================

  const openCustomerDetails = (customerId) => {

    navigate(
      `/customers/${customerId}`
    );

  };


  // ================================
  // JSX
  // ================================

  return (

    <div className="page-container">


      {/* ================================
          Header
      ================================= */}

      <div className="page-header">

        <h2>
          Customers
        </h2>


        <div className="user-info">

          Owner • Today

        </div>

      </div>


      {/* ================================
          Controls
      ================================= */}

      <div className="controls-bar">


        <div className="search-section">


          {/* Search Field */}

          <div className="input-group-inline">

            <label>
              Search Customers
            </label>


            <input
              type="text"
              placeholder="ID, Name, Phone or Village"
              className="search-input"
            />

          </div>


          {/* Customer Count */}

          <div className="status-badges">

            <span className="badge-teal">

              Total {customers.length}

            </span>

          </div>

        </div>


        {/* Add Customer Button */}

        <button
          className="btn-primary"
          onClick={() =>
            setShowForm(true)
          }
        >

          + Add Customer

        </button>

      </div>


      {/* ================================
          Customer Table
      ================================= */}

      <div className="table-container">

        <table>

          <thead>

            <tr>

              <th>
                Customer Code
              </th>

              <th>
                Name
              </th>

              <th>
                Phone
              </th>

              <th>
                Village
              </th>

              <th>
                Pond
              </th>

              <th>
                Status
              </th>

            </tr>

          </thead>


          <tbody>


            {/* ================================
                Loading
            ================================= */}

            {loading ? (

              <tr>

                <td
                  colSpan="6"
                  style={{
                    textAlign:
                      "center",
                  }}
                >

                  Loading customers...

                </td>

              </tr>


            ) : customers.length > 0 ? (


              /* ================================
                  Customer Data
              ================================= */

              customers.map(
                (item) => (

                  <tr
                    key={item.id}
                  >


                    {/* Customer Code */}

                    <td>

                      {item.customer_code}

                    </td>


                    {/* Customer Name */}

                    <td>

                      <button
                        type="button"
                        className="customer-name-link"
                        onClick={() =>
                          openCustomerDetails(
                            item.id
                          )
                        }
                      >

                        {item.customer_name}

                      </button>

                    </td>


                    {/* Phone */}

                    <td>

                      {item.phone}

                    </td>


                    {/* Village */}

                    <td>

                      {item.village}

                    </td>


                    {/* Pond */}

                    <td>

                      {item.pond}

                    </td>


                    {/* Status */}

                    <td>

                      {item.status}

                    </td>


                  </tr>

                )
              )


            ) : (


              /* ================================
                  No Customers
              ================================= */

              <tr>

                <td
                  colSpan="6"
                  style={{
                    textAlign:
                      "center",
                  }}
                >

                  No Customers Found

                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>


      {/* ================================
          Add Customer Popup
      ================================= */}

      {showForm && (

        <div className="popup">


          <div className="popup-box">


            <h2>

              Add Customer

            </h2>


            {/* Customer Name */}

            <input
              type="text"
              name="customer_name"
              placeholder="Customer Name"
              value={
                customer.customer_name
              }
              onChange={
                handleChange
              }
            />


            {/* Phone */}

            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              value={
                customer.phone
              }
              onChange={
                handleChange
              }
            />


            {/* Village */}

            <input
              type="text"
              name="village"
              placeholder="Village"
              value={
                customer.village
              }
              onChange={
                handleChange
              }
            />


            {/* Pond */}

            <input
              type="number"
              name="pond"
              placeholder="Pond Area"
              value={
                customer.pond
              }
              onChange={
                handleChange
              }
              step="0.01"
              min="0"
            />


            {/* Buttons */}

            <div className="popup-buttons">


              {/* Save Button */}

              <button
                className="btn-primary"
                onClick={
                  saveCustomer
                }
                disabled={
                  loading
                }
              >

                {loading
                  ? "Saving..."
                  : "Save"}

              </button>


              {/* Cancel Button */}

              <button
                className="btn-cancel"
                onClick={
                  resetForm
                }
                disabled={
                  loading
                }
              >

                Cancel

              </button>


            </div>


          </div>


        </div>

      )}


    </div>

  );

};


export default Customers;