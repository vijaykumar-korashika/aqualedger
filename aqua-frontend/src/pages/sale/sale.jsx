import React, { useEffect, useState } from "react";
import "./sale.css";

// ==========================================
// API URLs
// ==========================================

const PRODUCT_API_URL =
  "http://127.0.0.1:8000/products/products/";

const CUSTOMER_API_URL =
  "http://127.0.0.1:8000/api/customers/";

const SALES_API_URL =
  "http://127.0.0.1:8000/sales/sales/";


// ==========================================
// Sales Component
// ==========================================

const Sales = () => {

  // ==========================================
  // State
  // ==========================================

  const [products, setProducts] = useState([]);

  const [customers, setCustomers] = useState([]);

  const [loading, setLoading] = useState(false);

  const [loadingData, setLoadingData] = useState(false);

  const [message, setMessage] = useState("");


  // ==========================================
  // Sale Form State
  // ==========================================

  const [sale, setSale] = useState({
    customer: "",
    product: "",
    quantity: "",
    discount: 0,
  });


  // ==========================================
  // Load Products and Customers
  // ==========================================

  useEffect(() => {
    getProducts();
    getCustomers();
  }, []);


  // ==========================================
  // Get Products
  // ==========================================

  const getProducts = async () => {

    try {

      setLoadingData(true);

      const response = await fetch(
        PRODUCT_API_URL
      );

      const data = await response.json();

      console.log(
        "Products Status:",
        response.status
      );

      console.log(
        "Products:",
        data
      );


      if (response.ok) {

        setProducts(
          Array.isArray(data)
            ? data
            : []
        );

      } else {

        console.error(
          "Product Error:",
          data
        );

      }

    } catch (error) {

      console.error(
        "Get Products Error:",
        error
      );

    } finally {

      setLoadingData(false);

    }

  };


  // ==========================================
  // Get Customers
  // ==========================================

  const getCustomers = async () => {

    try {

      const response = await fetch(
        CUSTOMER_API_URL
      );

      const data = await response.json();

      console.log(
        "Customers Status:",
        response.status
      );

      console.log(
        "Customers:",
        data
      );


      if (response.ok) {

        setCustomers(
          Array.isArray(data)
            ? data
            : []
        );

      } else {

        console.error(
          "Customer Error:",
          data
        );

      }

    } catch (error) {

      console.error(
        "Get Customers Error:",
        error
      );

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


    setSale(
      (previousSale) => ({

        ...previousSale,

        [name]: value,

      })
    );

  };


  // ==========================================
  // Find Selected Product
  // ==========================================

  const selectedProduct =
    products.find(
      (item) =>
        String(item.id) ===
        String(sale.product)
    );


  // ==========================================
  // Get Product Selling Price
  // ==========================================

  const productPrice =
    selectedProduct
      ? Number(
          selectedProduct.selling_price ??
          selectedProduct.sale_price ??
          selectedProduct.price ??
          0
        )
      : 0;


  // ==========================================
  // Quantity
  // ==========================================

  const quantity =
    Number(sale.quantity) || 0;


  // ==========================================
  // Discount
  // ==========================================

  const discount =
    Number(sale.discount) || 0;


  // ==========================================
  // Subtotal
  // ==========================================

  const subtotal =
    productPrice * quantity;


  // ==========================================
  // Grand Total
  // ==========================================

  const totalAmount =
    Math.max(
      subtotal - discount,
      0
    );


  // ==========================================
  // Reset Form
  // ==========================================

  const resetForm = () => {

    setSale({

      customer: "",

      product: "",

      quantity: "",

      discount: 0,

    });

    setMessage("");

  };


  // ==========================================
  // Complete Sale
  // ==========================================

  const completeSale = async () => {

    setMessage("");


    // ==========================================
    // Validation
    // ==========================================

    if (!sale.customer) {

      alert(
        "Please select customer"
      );

      return;

    }


    if (!sale.product) {

      alert(
        "Please select product"
      );

      return;

    }


    if (
      !sale.quantity ||
      Number(sale.quantity) <= 0
    ) {

      alert(
        "Please enter valid quantity"
      );

      return;

    }


    if (productPrice <= 0) {

      alert(
        "Selected product has an invalid selling price."
      );

      return;

    }


    if (discount < 0) {

      alert(
        "Discount cannot be negative"
      );

      return;

    }


    if (discount > subtotal) {

      alert(
        "Discount cannot be greater than subtotal"
      );

      return;

    }


    // ==========================================
    // Sale Data
    // ==========================================
    // IMPORTANT:
    // Django Sale model fields:
    //
    // customer
    // product
    // quantity
    // subtotal
    // discount
    // grand_total
    //
    // Do NOT send total_amount
    // if your Django model uses grand_total.
    // ==========================================

    const saleData = {

      customer: Number(
        sale.customer
      ),

      product: Number(
        sale.product
      ),

      quantity: Number(
        sale.quantity
      ),

      subtotal: Number(
        subtotal.toFixed(2)
      ),

      discount: Number(
        discount.toFixed(2)
      ),

      grand_total: Number(
        totalAmount.toFixed(2)
      ),

    };


    console.log(
      "================================"
    );

    console.log(
      "Sending Sale Data:",
      saleData
    );

    console.log(
      "Subtotal:",
      subtotal
    );

    console.log(
      "Discount:",
      discount
    );

    console.log(
      "Grand Total:",
      totalAmount
    );

    console.log(
      "================================"
    );


    try {

      setLoading(true);


      // ==========================================
      // POST Sale
      // ==========================================

      const response = await fetch(
        SALES_API_URL,
        {

          method: "POST",

          headers: {

            "Content-Type":
              "application/json",

          },

          body:
            JSON.stringify(
              saleData
            ),

        }
      );


      const data =
        await response.json();


      console.log(
        "Sale Status:",
        response.status
      );


      console.log(
        "Sale Response:",
        data
      );


      // ==========================================
      // Success
      // ==========================================

      if (response.ok) {

        alert(
          "Sale Completed Successfully!"
        );


        // Reset form

        resetForm();


        // Reload products
        // This is useful if your backend
        // decreases stock after a sale.

        await getProducts();


        return;

      }


      // ==========================================
      // Backend Error
      // ==========================================

      console.error(
        "Sale Creation Error:",
        data
      );


      if (
        typeof data === "object" &&
        data !== null
      ) {

        const errors =
          Object.entries(data)
            .map(
              ([field, error]) => {

                if (
                  Array.isArray(error)
                ) {

                  return (
                    `${field}: ${error.join(", ")}`
                  );

                }


                return (
                  `${field}: ${error}`
                );

              }
            )
            .join("\n");


        alert(
          errors ||
          "Failed to complete sale"
        );

      } else {

        alert(
          "Failed to complete sale"
        );

      }

    } catch (error) {

      console.error(
        "Complete Sale Error:",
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
  // JSX
  // ==========================================

  return (

    <div className="sales-page">


      {/* ======================================
          Header
      ======================================= */}

      <div className="sales-header">

        <div>

          <h2>
            Create Sale
          </h2>

          <p>
            Select customer, product and complete the sale
          </p>

        </div>

      </div>


      {/* ======================================
          Loading Products / Customers
      ======================================= */}

      {loadingData && (

        <div className="loading-message">

          Loading products and customers...

        </div>

      )}


      {/* ======================================
          Sale Card
      ======================================= */}

      <div className="sales-card">


        {/* ====================================
            Customer
        ===================================== */}

        <div className="form-group">

          <label>
            Customer
          </label>


          <select
            name="customer"
            value={sale.customer}
            onChange={handleChange}
            disabled={loading}
          >

            <option value="">
              Select Customer
            </option>


            {customers.map(
              (item) => (

                <option
                  key={item.id}
                  value={item.id}
                >

                  {item.customer_name}

                  {" - "}

                  {item.phone}

                </option>

              )
            )}

          </select>

        </div>


        {/* ====================================
            Product
        ===================================== */}

        <div className="form-group">

          <label>
            Product
          </label>


          <select
            name="product"
            value={sale.product}
            onChange={handleChange}
            disabled={loading}
          >

            <option value="">
              Select Product
            </option>


            {products.map(
              (item) => (

                <option
                  key={item.id}
                  value={item.id}
                >

                  {item.product_name}

                </option>

              )
            )}

          </select>

        </div>


        {/* ====================================
            Selling Price
        ===================================== */}

        <div className="form-group">

          <label>
            Selling Price
          </label>


          <input
            type="number"
            value={productPrice}
            readOnly
          />

        </div>


        {/* ====================================
            Quantity
        ===================================== */}

        <div className="form-group">

          <label>
            Quantity
          </label>


          <input
            type="number"
            name="quantity"
            placeholder="Enter quantity"
            value={sale.quantity}
            onChange={handleChange}
            min="1"
            step="1"
            disabled={loading}
          />

        </div>


        {/* ====================================
            Discount
        ===================================== */}

        <div className="form-group">

          <label>
            Discount
          </label>


          <input
            type="number"
            name="discount"
            placeholder="Enter discount"
            value={sale.discount}
            onChange={handleChange}
            min="0"
            step="0.01"
            disabled={loading}
          />

        </div>


        {/* ====================================
            Sale Summary
        ===================================== */}

        <div className="sale-summary">


          {/* Product Price */}

          <div className="summary-row">

            <span>
              Product Price
            </span>

            <strong>
              ₹{productPrice.toFixed(2)}
            </strong>

          </div>


          {/* Quantity */}

          <div className="summary-row">

            <span>
              Quantity
            </span>

            <strong>
              {quantity}
            </strong>

          </div>


          {/* Subtotal */}

          <div className="summary-row">

            <span>
              Subtotal
            </span>

            <strong>
              ₹{subtotal.toFixed(2)}
            </strong>

          </div>


          {/* Discount */}

          <div className="summary-row">

            <span>
              Discount
            </span>

            <strong>
              ₹{discount.toFixed(2)}
            </strong>

          </div>


          {/* Grand Total */}

          <div className="summary-total">

            <span>
              Total Amount
            </span>

            <strong>
              ₹{totalAmount.toFixed(2)}
            </strong>

          </div>


        </div>


        {/* ====================================
            Buttons
        ===================================== */}

        <div className="sales-buttons">


          <button
            className="btn-primary"
            onClick={completeSale}
            disabled={loading || loadingData}
          >

            {loading
              ? "Processing..."
              : "Complete Sale"}

          </button>


          <button
            className="btn-cancel"
            onClick={resetForm}
            disabled={loading}
          >

            Clear

          </button>


        </div>


        {/* ====================================
            Message
        ===================================== */}

        {message && (

          <div className="sale-message">

            {message}

          </div>

        )}


      </div>

    </div>

  );

};


export default Sales;