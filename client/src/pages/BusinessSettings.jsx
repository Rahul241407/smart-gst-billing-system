
import { useEffect, useState } from "react";
import API from "../services/api";

function BusinessSettings() {
  const [formData, setFormData] = useState({
    businessName: "",
    gstin: "",
    address: "",
    phone: "",
    email: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const response = await API.get("/business");

        if (response.data.business) {
          setFormData(response.data.business);
        }
      } catch (error) {
        console.error("Failed to load business details", error);
      }
    };

    fetchBusiness();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await API.put("/business", formData);

      alert("Business details saved successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to save business details"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="business-settings">
      <h2>Business Settings</h2>
      <p>Manage your business information for GST invoices.</p>

      <form onSubmit={handleSubmit}>
        <label>Business Name</label>
        <input
          name="businessName"
          value={formData.businessName}
          onChange={handleChange}
          required
        />

        <label>GSTIN</label>
        <input
          name="gstin"
          value={formData.gstin}
          onChange={handleChange}
        />

        <label>Business Address</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
        />

        <label>Phone Number</label>
        <input
          name="phone"
          value={formData.phone}
          onChange={handleChange}
        />

        <label>Email Address</label>
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Business Details"}
        </button>
      </form>
    </div>
  );
}

export default BusinessSettings;
