
import { useEffect, useState } from "react";
import API from "../services/api";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    price: "",
    gstRate: "18",
    stock: "",
  });

  const [editId, setEditId] = useState(null);

  // Get all products
  const fetchProducts = async () => {
    try {
      const response = await API.get("/products");
      setProducts(response.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to fetch products"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!formData.name.trim()) {
      setMessage("Please enter a product name");
      return;
    }

    if (!formData.sku.trim()) {
      setMessage("Please enter a SKU");
      return;
    }

    if (Number(formData.price) <= 0 || formData.price === "") {
      setMessage("Price must be greater than zero");
      return;
    }

    if (Number(formData.stock) < 0 || formData.stock === "") {
      setMessage("Stock quantity cannot be negative or empty");
      return;
    }

    const productData = {
      ...formData,
      price: Number(formData.price),
      gstRate: Number(formData.gstRate),
      stock: Number(formData.stock),
    };

    try {
      if (editId) {
        await API.put(`/products/${editId}`, productData);
        setMessage("Product updated successfully!");
      } else {
        await API.post("/products", productData);
        setMessage("Product added successfully!");
      }

      resetForm();
      fetchProducts();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong"
      );
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setEditId(product._id);

    setFormData({
      name: product.name,
      sku: product.sku,
      price: product.price,
      gstRate: String(product.gstRate),
      stock: product.stock,
    });

    setMessage("");
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/products/${id}`);
      setMessage("Product deleted successfully!");
      fetchProducts();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to delete product"
      );
    }
  };

  // Reset form
  const resetForm = () => {
    setEditId(null);

    setFormData({
      name: "",
      sku: "",
      price: "",
      gstRate: "18",
      stock: "",
    });
  };

  return (
    <div className="products-page">

      <header className="products-header">
        <div>
          <h1>Products Management</h1>
          <p>Manage your products, prices and GST rates.</p>
        </div>
      </header>

      <div className="product-form-card">
        <h2>{editId ? "Update Product" : "Add New Product"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="product-form-grid">

            <div>
              <label>Product Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter product name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>SKU</label>
              <input
                type="text"
                name="sku"
                placeholder="Enter SKU"
                value={formData.sku}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Price (₹)</label>
              <input
                type="number"
                name="price"
                placeholder="Enter price"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>GST Rate</label>
              <select
                name="gstRate"
                value={formData.gstRate}
                onChange={handleChange}
              >
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
              </select>
            </div>

            <div>
              <label>Stock Quantity</label>
              <input
                type="number"
                name="stock"
                placeholder="Enter stock"
                min="0"
                value={formData.stock}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <div className="product-form-buttons">
            <button type="submit" className="add-product-btn">
              {editId ? "Update Product" : "Add Product"}
            </button>

            {editId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {message && <p className="product-message">{message}</p>}

      <div className="product-table-card">
        <h2>All Products ({products.length})</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products found. Add your first product.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>GST</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>{product.name}</td>
                    <td>{product.sku}</td>
                    <td>₹{product.price}</td>
                    <td>{product.gstRate}%</td>
                    <td>{product.stock}</td>

                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(product._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

export default Products;
