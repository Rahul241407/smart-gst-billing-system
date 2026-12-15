
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const customerRoutes = require("./routes/customerRoutes");
const productRoutes = require("./routes/productRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");
const businessRoutes = require("./routes/businessRoutes");


const app = express();

app.use(helmet());

const allowedOrigins = [
  "http://localhost:5173",
  "https://smart-gst-billing-system.vercel.app"
];

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Smart GST Billing API is running");
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/business", businessRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();