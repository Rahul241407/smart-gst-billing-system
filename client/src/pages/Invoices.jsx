
import { useEffect, useState } from "react";
import API from "../services/api";
import "./Invoices.css";
import html2pdf from "html2pdf.js";

function Invoice() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [supplyType, setSupplyType] = useState("intra");
  const [items, setItems] = useState([
    { productId: "", quantity: 1 },
  ]);
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [saving, setSaving] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [business, setBusiness] = useState(null);

  useEffect(() => {
  const fetchData = async () => {
    try {
      const [customerRes, productRes, invoiceRes, businessRes] = await Promise.all([
        API.get("/customers"),
        API.get("/products"),
        API.get("/invoices"),
        API.get("/business"),
      ]);

      setCustomers(customerRes.data);
      setProducts(productRes.data);
      setInvoices(invoiceRes.data.invoices);
      setBusiness(businessRes.data.business);
    } catch (error) {
      console.error("Error loading invoice data:", error);
      alert(
        error.response?.data?.message ||
        "Failed to load invoice data"
      );
    } finally {
      setLoading(false);
    }
  };

  fetchData();
  }, []);

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;
    setItems(updatedItems);
  };

  const viewInvoice = async (invoiceId) => {
    try {
      const response = await API.get(`/invoices/${invoiceId}`);
      setSelectedInvoice(response.data.invoice);
    } catch (error) {
      console.error("Error fetching invoice:", error);
      alert(error.response?.data?.message || "Failed to load invoice details");
    }
  };

  const downloadInvoicePDF = () => {
    const element = document.getElementById("invoice-pdf");

    if (!element) {
      alert("Please open an invoice first");
      return;
    }

    const options = {
      margin: 10,
      filename: `${selectedInvoice.invoiceNumber}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(options).from(element).save();
  };

  const addItem = () => {
    setItems([...items, { productId: "", quantity: 1 }]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const getProduct = (productId) =>
    products.find((product) => product._id === productId);

  const calculateSubtotal = () =>
    items.reduce((sum, item) => {
      const product = getProduct(item.productId);
      return sum + (product ? product.price * Number(item.quantity) : 0);
    }, 0);

  const calculateTax = () =>
    items.reduce((sum, item) => {
      const product = getProduct(item.productId);
      return sum + (
        product
          ? product.price * Number(item.quantity) * product.gstRate / 100
          : 0
      );
    }, 0);

  const subtotal = calculateSubtotal();
  const totalTax = calculateTax();
  const grandTotal = subtotal + totalTax;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerId) {
      alert("Please select a customer");
      return;
    }

    const invoiceRes = await API.get("/invoices");
    setInvoices(invoiceRes.data.invoices);

    const validItems = items.filter(
      (item) => item.productId && Number(item.quantity) >= 1
    );

    if (validItems.length !== items.length || validItems.length === 0) {
      alert("Please select a product and enter a valid quantity for every row");
      return;
    }

    try {
      setSaving(true);

      const response = await API.post("/invoices", {
        customerId,
        supplyType,
        items: validItems.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
        })),
      });

      alert(
        `Invoice created successfully! Invoice Number: ${response.data.invoice.invoiceNumber}`
      );

      setCustomerId("");
      setSupplyType("intra");
      setItems([{ productId: "", quantity: 1 }]);
    } catch (error) {
      console.error("Invoice creation error:", error);
      alert(error.response?.data?.message || "Failed to create invoice");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="invoice-container">Loading invoice data...</div>;
  }

  return (
    <div className="invoice-container">
      <h1>Create Invoice</h1>
      <p>Create GST invoices for your customers.</p>

      <form onSubmit={handleSubmit}>
        <section className="invoice-section">
          <h2>Customer Details</h2>

          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            required
          >
            <option value="">Select Customer</option>
            {customers.map((customer) => (
              <option key={customer._id} value={customer._id}>
                {customer.name}
              </option>
            ))}
          </select>

          <h3>Supply Type</h3>

          <select
            value={supplyType}
            onChange={(e) => setSupplyType(e.target.value)}
          >
            <option value="intra">Intra-State (CGST + SGST)</option>
            <option value="inter">Inter-State (IGST)</option>
          </select>
        </section>

        <section className="invoice-section">
          <h2>Product Details</h2>

          {items.map((item, index) => {
            const product = getProduct(item.productId);

            return (
              <div className="invoice-item" key={index}>
                <select
                  value={item.productId}
                  onChange={(e) =>
                    handleItemChange(index, "productId", e.target.value)
                  }
                  required
                >
                  <option value="">Select Product</option>
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.name} - ₹{product.price}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(index, "quantity", e.target.value)
                  }
                  required
                />

                {product && (
                  <span>
                    GST: {product.gstRate}% | Total: ₹
                    {(
                      product.price *
                      Number(item.quantity) *
                      (1 + product.gstRate / 100)
                    ).toFixed(2)}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  disabled={items.length === 1}
                >
                  Remove
                </button>
              </div>
            );
          })}

          <button type="button" onClick={addItem}>
            + Add Another Product
          </button>
        </section>

        <section className="invoice-section">
          <h2>Invoice Summary</h2>

          <p>Subtotal: ₹{subtotal.toFixed(2)}</p>
          <p>Total GST: ₹{totalTax.toFixed(2)}</p>
          <h2>Grand Total: ₹{grandTotal.toFixed(2)}</h2>
        </section>

        <button type="submit" disabled={saving}>
          {saving ? "Creating Invoice..." : "Create Invoice"}
        </button>
      </form>

      {customers.length === 0 && (
        <p>No customers available. Add a customer first.</p>
      )}

      {products.length === 0 && (
        <p>No products available. Add a product first.</p>
      )}

      <section className="invoice-section">
      <h2>Invoice History</h2>

        {invoices.length === 0 ? (
          <p>No invoices found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Invoice Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Subtotal</th>
                <th>GST</th>
                <th>Grand Total</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice._id}>
                  <td>{invoice.invoiceNumber}</td>
                  <td>{invoice.customer?.name || "N/A"}</td>
                  <td>
                    {new Date(invoice.invoiceDate).toLocaleDateString("en-IN")}
                  </td>
                  <td>₹{invoice.subtotal.toFixed(2)}</td>
                  <td>₹{invoice.totalTax.toFixed(2)}</td>
                  <td>₹{invoice.grandTotal.toFixed(2)}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => viewInvoice(invoice._id)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {selectedInvoice && (
      <section className="invoice-section" id="invoice-pdf">

      <h1>{business?.businessName || "Business Name"}</h1>
      <p>{business?.address || "Business Address"}</p>
      <p>GSTIN: {business?.gstin || "Not provided"}</p>
      <p>
        Phone: {business?.phone || "Not provided"} |
        Email: {business?.email || "Not provided"}
      </p>

      <hr />

      <h2>TAX INVOICE</h2>

          <p>
            <strong>Invoice Number:</strong>{" "}
            {selectedInvoice.invoiceNumber}
          </p>

          <p>
            <strong>Invoice Date:</strong>{" "}
            {new Date(selectedInvoice.invoiceDate).toLocaleDateString("en-IN")}
          </p>

          <p>
            <strong>Place of Supply:</strong> Hyderabad, Telangana
          </p>

          <p>
            <strong>Supply Type:</strong>{" "}
            {selectedInvoice.supplyType === "intra"
              ? "Intra-State (CGST + SGST)"
              : "Inter-State (IGST)"}
          </p>
          <h3>Bill To:</h3>

          <p>
            <strong>Customer Name:</strong>{" "}
            {selectedInvoice.customer?.name || "N/A"}
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {selectedInvoice.customer?.email || "N/A"}
          </p>

          <p>
            <strong>Phone:</strong>{" "}
            {selectedInvoice.customer?.phone || "N/A"}
          </p>

          <p>
            <strong>GSTIN:</strong>{" "}
            {selectedInvoice.customer?.gstin || "N/A"}
          </p>

          <p>
            <strong>Address:</strong>{" "}
            {selectedInvoice.customer?.address || "N/A"}
          </p>
          <p>
            <strong>Date:</strong>{" "}
            {new Date(selectedInvoice.invoiceDate).toLocaleDateString("en-IN")}
          </p>
          <p>
            <strong>Supply Type:</strong> {selectedInvoice.supplyType}
          </p>

          <h3>Products</h3>

          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Product Name</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>GST %</th>
                <th>Taxable Value</th>
                <th>CGST</th>
                <th>SGST</th>
                <th>IGST</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {selectedInvoice.items.map((item, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.price.toFixed(2)}</td>
                  <td>{item.gstRate}%</td>
                  <td>₹{item.taxableValue.toFixed(2)}</td>
                  <td>₹{item.cgst.toFixed(2)}</td>
                  <td>₹{item.sgst.toFixed(2)}</td>
                  <td>₹{item.igst.toFixed(2)}</td>
                  <td>₹{item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="invoice-totals">
            <p>
              <strong>Subtotal:</strong>
              ₹{selectedInvoice.subtotal.toFixed(2)}
            </p>

            {selectedInvoice.supplyType === "intra" ? (
              <>
                <p>
                  <strong>CGST:</strong>
                  ₹{selectedInvoice.items.reduce(
                    (sum, item) => sum + item.cgst, 0
                  ).toFixed(2)}
                </p>

                <p>
                  <strong>SGST:</strong>
                  ₹{selectedInvoice.items.reduce(
                    (sum, item) => sum + item.sgst, 0
                  ).toFixed(2)}
                </p>
              </>
            ) : (
              <p>
                <strong>IGST:</strong>
                ₹{selectedInvoice.items.reduce(
                  (sum, item) => sum + item.igst, 0
                ).toFixed(2)}
              </p>
            )}

            <h2>
              Grand Total: ₹{selectedInvoice.grandTotal.toFixed(2)}
            </h2>
          </div>

          <button
            type="button"
            onClick={downloadInvoicePDF}
          >
            Download PDF
          </button>

          <button
            type="button"
            onClick={() => setSelectedInvoice(null)}
          >
            Close Details
          </button>
        </section>
      )}
    </div>
  );
}

export default Invoice;
