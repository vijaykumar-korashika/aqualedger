import React, { useEffect, useState } from "react";
import "./products.css";

const API_URL = "http://127.0.0.1:8000/products/products/";

const Products = () => {

  // ==========================================
  // State
  // ==========================================

  const [showForm, setShowForm] = useState(false);

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(false);

  const [product, setProduct] = useState({
    product_name: "",
    category: "",
    purchase_price: "",
    selling_price: "",
    stock_quantity: "",
    unit: "",
  });


  // ==========================================
  // Get Products
  // ==========================================

  const getProducts = async () => {

    try {

      setLoading(true);

      const response = await fetch(API_URL);

      const data = await response.json();

      console.log("Products Response:", data);

      if (response.ok) {

        setProducts(
          Array.isArray(data)
            ? data
            : []
        );

      } else {

        console.error(
          "Failed to load products:",
          data
        );

      }

    } catch (error) {

      console.error(
        "Get Products Error:",
        error
      );

    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // Load Products
  // ==========================================

  useEffect(() => {

    getProducts();

  }, []);


  // ==========================================
  // Handle Input Change
  // ==========================================

  const handleChange = (event) => {

    const {
      name,
      value,
    } = event.target;


    setProduct(
      (previousProduct) => ({

        ...previousProduct,

        [name]: value,

      })
    );

  };


  // ==========================================
  // Reset Form
  // ==========================================

  const resetForm = () => {

    setProduct({

      product_name: "",
      category: "",
      purchase_price: "",
      selling_price: "",
      stock_quantity: "",
      unit: "",

    });

    setShowForm(false);

  };


  // ==========================================
  // Save Product
  // ==========================================

  const saveProduct = async () => {

    try {

      setLoading(true);


      // ==========================================
      // Prepare Data
      // ==========================================

      const requestData = {

        product_name:
          product.product_name.trim(),

        category:
          product.category.trim(),

        purchase_price:
          product.purchase_price || 0,

        selling_price:
          product.selling_price || 0,

        stock_quantity:
          product.stock_quantity || 0,

        unit:
          product.unit.trim(),

      };


      console.log(
        "Product Data:",
        requestData
      );


      // ==========================================
      // POST Product
      // ==========================================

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
              requestData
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


      // ==========================================
      // Success
      // ==========================================

      if (response.ok) {

        alert(
          "Product added successfully!"
        );


        resetForm();


        await getProducts();


        return;

      }


      // ==========================================
      // Backend Error
      // ==========================================

      console.error(
        "Product Creation Error:",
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
                    `${field}: ` +
                    errors.join(", ")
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
          "Failed to add product."
        );

      }

    } catch (error) {

      console.error(
        "Save Product Error:",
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

    <div className="products-page">


      {/* ======================================
          Header
      ======================================= */}

      <div className="products-header">

        <div>

          <h2>
            Products & Stock
          </h2>

          <p>
            Manage your products and inventory
          </p>

        </div>


        <div className="user-info">

          Owner • Today

        </div>

      </div>



      {/* ======================================
          Summary Cards
      ======================================= */}

      <div className="product-summary">

        <div className="summary-box">

          <span>
            Total Products
          </span>

          <strong>
            {products.length}
          </strong>

        </div>


        <div className="summary-box">

          <span>
            Active Products
          </span>

          <strong>
            {
              products.filter(
                (item) =>
                  item.status === "Active"
              ).length
            }
          </strong>

        </div>


        <div className="summary-box">

          <span>
            Total Stock
          </span>

          <strong>

            {
              products.reduce(
                (total, item) =>
                  total +
                  Number(
                    item.stock_quantity || 0
                  ),
                0
              )
            }

          </strong>

        </div>

      </div>



      {/* ======================================
          Controls
      ======================================= */}

      <div className="products-controls">


        <div>

          <label>
            Search Products
          </label>


          <input
            type="text"
            placeholder="Search by product name or category"
            className="product-search"
          />

        </div>


        <button
          className="add-product-btn"
          onClick={() =>
            setShowForm(true)
          }
        >

          + Add Product

        </button>

      </div>



      {/* ======================================
          Product Table
      ======================================= */}

      <div className="products-table-card">


        <div className="table-header">

          <div>

            <h3>
              Product Inventory
            </h3>

            <p>
              View all available products and stock
            </p>

          </div>


          <span className="total-badge">

            {products.length} Products

          </span>

        </div>



        <div className="table-wrapper">

          <table>

            <thead>

              <tr>

                <th>
                  Product Code
                </th>

                <th>
                  Product Name
                </th>

                <th>
                  Category
                </th>

                <th>
                  Purchase Price
                </th>

                <th>
                  Selling Price
                </th>

                <th>
                  Stock
                </th>

                <th>
                  Unit
                </th>

                <th>
                  Status
                </th>

              </tr>

            </thead>


            <tbody>


              {loading ? (

                <tr>

                  <td
                    colSpan="8"
                    className="empty-row"
                  >

                    Loading products...

                  </td>

                </tr>

              ) : products.length > 0 ? (

                products.map(
                  (item) => (

                    <tr
                      key={item.id}
                    >

                      <td>

                        <span className="product-code">

                          {item.product_code || "-"}

                        </span>

                      </td>


                      <td>

                        <strong className="product-name">

                          {item.product_name || "-"}

                        </strong>

                      </td>


                      <td>

                        {item.category || "-"}

                      </td>


                      <td>

                        ₹
                        {Number(
                          item.purchase_price || 0
                        ).toFixed(2)}

                      </td>


                      <td>

                        ₹
                        {Number(
                          item.selling_price || 0
                        ).toFixed(2)}

                      </td>


                      <td>

                        <span className="stock-value">

                          {item.stock_quantity || 0}

                        </span>

                      </td>


                      <td>

                        {item.unit || "-"}

                      </td>


                      <td>

                        <span
                          className={
                            item.status === "Active"
                              ? "status-active"
                              : "status-inactive"
                          }
                        >

                          {item.status || "Active"}

                        </span>

                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan="8"
                    className="empty-row"
                  >

                    No products found.

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>



      {/* ======================================
          Add Product Popup
      ======================================= */}

      {showForm && (

        <div className="product-popup">


          <div className="product-popup-box">


            <div className="popup-header">

              <div>

                <h2>
                  Add New Product
                </h2>

                <p>
                  Enter product information
                </p>

              </div>


              <button
                className="close-popup"
                onClick={resetForm}
              >

                ×

              </button>

            </div>



            {/* Product Name */}

            <div className="form-group">

              <label>
                Product Name
              </label>

              <input
                type="text"
                name="product_name"
                placeholder="Enter product name"
                value={
                  product.product_name
                }
                onChange={
                  handleChange
                }
              />

            </div>



            {/* Category */}

            <div className="form-group">

              <label>
                Category
              </label>

              <input
                type="text"
                name="category"
                placeholder="Enter category"
                value={
                  product.category
                }
                onChange={
                  handleChange
                }
              />

            </div>



            {/* Price Row */}

            <div className="form-row">


              <div className="form-group">

                <label>
                  Purchase Price
                </label>

                <input
                  type="number"
                  name="purchase_price"
                  placeholder="0.00"
                  value={
                    product.purchase_price
                  }
                  onChange={
                    handleChange
                  }
                  min="0"
                  step="0.01"
                />

              </div>



              <div className="form-group">

                <label>
                  Selling Price
                </label>

                <input
                  type="number"
                  name="selling_price"
                  placeholder="0.00"
                  value={
                    product.selling_price
                  }
                  onChange={
                    handleChange
                  }
                  min="0"
                  step="0.01"
                />

              </div>


            </div>



            {/* Stock Row */}

            <div className="form-row">


              <div className="form-group">

                <label>
                  Stock Quantity
                </label>

                <input
                  type="number"
                  name="stock_quantity"
                  placeholder="0"
                  value={
                    product.stock_quantity
                  }
                  onChange={
                    handleChange
                  }
                  min="0"
                  step="0.01"
                />

              </div>



              <div className="form-group">

                <label>
                  Unit
                </label>

                <input
                  type="text"
                  name="unit"
                  placeholder="Kg, Litre, Bag"
                  value={
                    product.unit
                  }
                  onChange={
                    handleChange
                  }
                />

              </div>


            </div>



            {/* Buttons */}

            <div className="popup-actions">


              <button
                className="cancel-btn"
                onClick={resetForm}
                disabled={loading}
              >

                Cancel

              </button>


              <button
                className="save-product-btn"
                onClick={saveProduct}
                disabled={loading}
              >

                {loading
                  ? "Saving..."
                  : "Save Product"}

              </button>


            </div>


          </div>

        </div>

      )}

    </div>

  );

};


export default Products;