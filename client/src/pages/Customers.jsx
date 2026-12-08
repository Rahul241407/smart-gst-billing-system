
import { useEffect, useState } from "react";
import API from "../services/api";
import "./Customers.css";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    gstin: "",
    address: "",
  });

  const fetchCustomers = async () => {
    try {
      const response = await API.get("/customers");
      setCustomers(response.data);
    } catch (error) {
      console.error("Fetch customers error:", error);
      alert(error.response?.data?.message || "Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      gstin: "",
      address: "",
    });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
    alert("Please enter customer name");
    return;
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      alert("Please enter a valid email address");
      return;
    }

    if (formData.phone && !/^[0-9]{10}$/.test(formData.phone)) {
      alert("Please enter a valid 10-digit phone number");
      return;
    }

    if (
      formData.gstin &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(
        formData.gstin.trim().toUpperCase()
      )
    ) {
      alert("Please enter a valid GSTIN");
      return;
    }

    try {
      if (editId) {
        await API.put(`/customers/${editId}`, formData);
        alert("Customer updated successfully");
      } else {
        await API.post("/customers", formData);
        alert("Customer added successfully");
      }

      resetForm();
      await fetchCustomers();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save customer");
    }
  };

  const handleEdit = (customer) => {
    setEditId(customer._id);

    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      gstin: customer.gstin || "",
      address: customer.address || "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      await API.delete(`/customers/${id}`);
      alert("Customer deleted successfully");
      await fetchCustomers();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete customer");
    }
  };

  return (
    <div className="customers-container">
      <h1>Customers Management</h1>
      <p>Manage your customers and their details.</p>

      <h2>{editId ? "Edit Customer" : "Add New Customer"}</h2>

      <form className="customer-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Customer Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
        />

        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
        />

        <input
          type="text"
          name="gstin"
          placeholder="GSTIN (Optional)"
          value={formData.gstin}
          onChange={handleChange}
        />

        <textarea
          name="address"
          placeholder="Customer Address"
          value={formData.address}
          onChange={handleChange}
        />

        <button type="submit">
          {editId ? "Update Customer" : "Add Customer"}
        </button>

        {editId && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <h2>All Customers ({customers.length})</h2>

      {loading ? (
        <p>Loading customers...</p>
      ) : customers.length === 0 ? (
        <p>No customers found. Add your first customer.</p>
      ) : (
        <table className="customers-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>GSTIN</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr key={customer._id}>
                <td>{customer.name}</td>
                <td>{customer.email || "-"}</td>
                <td>{customer.phone || "-"}</td>
                <td>{customer.gstin || "-"}</td>
                <td>{customer.address || "-"}</td>
                <td>
                  <button onClick={() => handleEdit(customer)}>
                    Edit
                  </button>

                  <button onClick={() => handleDelete(customer._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Customers;
