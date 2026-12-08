
import {
  LayoutDashboard,
  Package,
  Users,
  FileText,
  ShoppingCart,
  IndianRupee,
  TrendingUp,
  LogOut,
  Settings,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import "./Dashboard.css";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState([
    { title: "Total Sales", value: "₹0", icon: <IndianRupee /> },
    { title: "Total Invoices", value: "0", icon: <FileText /> },
    { title: "Total Customers", value: "0", icon: <Users /> },
    { title: "Total Products", value: "0", icon: <Package /> },
  ]);

  const [recentInvoices, setRecentInvoices] = useState([]);
  const [salesData, setSalesData] = useState([]);

  const menuItems = [
    { name: "Dashboard", icon: <LayoutDashboard /> },
    { name: "Products", icon: <Package /> },
    { name: "Customers", icon: <Users /> },
    { name: "Invoices", icon: <FileText /> },
    { name: "Business Settings", icon: <Settings /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [invoiceRes, customerRes, productRes] =
          await Promise.all([
            API.get("/invoices"),
            API.get("/customers"),
            API.get("/products"),
          ]);

        const invoices = invoiceRes.data.invoices || [];
        const customers = customerRes.data || [];
        const products = productRes.data || [];

        const totalSales = invoices.reduce(
          (sum, invoice) => sum + Number(invoice.grandTotal || 0),
          0
        );

        setStats([
          {
            title: "Total Sales",
            value: `₹${totalSales.toFixed(2)}`,
            icon: <IndianRupee />,
          },
          {
            title: "Total Invoices",
            value: invoices.length,
            icon: <FileText />,
          },
          {
            title: "Total Customers",
            value: customers.length,
            icon: <Users />,
          },
          {
            title: "Total Products",
            value: products.length,
            icon: <Package />,
          },
        ]);

        setRecentInvoices(invoices.slice(0, 5));

        const currentYear = new Date().getFullYear();

        const monthlySales = Array.from({ length: 12 }, (_, index) => ({
          month: new Date(currentYear, index).toLocaleString("en-IN", {
            month: "short",
          }),
          sales: 0,
        }));

        invoices.forEach((invoice) => {
          const invoiceDate = new Date(invoice.invoiceDate);

          if (
            !isNaN(invoiceDate.getTime()) &&
            invoiceDate.getFullYear() === currentYear
          ) {
            const monthIndex = invoiceDate.getMonth();

            monthlySales[monthIndex].sales += Number(invoice.grandTotal || 0);
          }
        });

        setSalesData(monthlySales);
      } catch (error) {
        console.error("Dashboard data error:", error);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2>Smart GST</h2>

        <nav>
          {menuItems.map((item) => (
            <Link
              to={
                item.name === "Dashboard"
                  ? "/dashboard"
                  : item.name === "Business Settings"
                  ? "/business-settings"
                  : `/${item.name.toLowerCase()}`
              }
              key={item.name}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to Smart GST Billing System</p>
          </div>

          <span className="admin-label">Admin</span>
        </header>

        <section className="stats-grid">
          {stats.map((item) => (
            <div className="stat-card" key={item.title}>
              <div>
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>

              <div className="stat-icon">{item.icon}</div>
            </div>
          ))}
        </section>

        <section className="dashboard-bottom">
          <div className="recent-invoices">
            <h2>Recent Invoices</h2>

            {recentInvoices.length === 0 ? (
              <div className="empty-state">
                <ShoppingCart size={40} />
                <p>No invoices available yet.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Invoice Number</th>
                    <th>Customer</th>
                    <th>Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {recentInvoices.map((invoice) => (
                    <tr key={invoice._id}>
                      <td>{invoice.invoiceNumber}</td>
                      <td>{invoice.customer?.name || "N/A"}</td>
                      <td>
                        ₹{Number(invoice.grandTotal || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="sales-card">
            <TrendingUp size={30} />

            <h2>Monthly Sales Overview</h2>

            <p>Total Revenue: {stats[0].value}</p>

            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip
                  formatter={(value) => `₹${Number(value).toFixed(2)}`}
                />
                <Bar dataKey="sales" name="Sales" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
