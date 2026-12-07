
const Invoice = require("../models/Invoice");
const Product = require("../models/Product");
const Customer = require("../models/Customer");
const mongoose = require("mongoose");

// Create invoice
const createInvoice = async (req, res) => {
  try {
    const { customerId, items, supplyType } = req.body;

    if (
      !customerId ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !["intra", "inter"].includes(supplyType)
    ) {
      return res.status(400).json({
        message: "Please provide customer, items and valid supply type"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        message: "Invalid customer ID"
      });
    }

    // Verify customer belongs to logged-in user
    const customer = await Customer.findOne({
      _id: customerId,
      user: req.user.id
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found"
      });
    }

    // Validate product IDs and quantities
    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.productId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: "Each item needs a valid product ID and positive quantity"
        });
      }
    }

    const productIds = items.map(item => item.productId);

    // Get only products belonging to this user
    const products = await Product.find({
      _id: { $in: productIds },
      user: req.user.id
    });

    if (products.length !== new Set(productIds.map(String)).size) {
      return res.status(404).json({
        message: "One or more products were not found"
      });
    }

    const productMap = new Map(
      products.map(product => [product._id.toString(), product])
    );

    let subtotal = 0;
    let totalTax = 0;

    const invoiceItems = items.map(item => {
      const product = productMap.get(item.productId.toString());

      const taxableValue = product.price * item.quantity;
      const taxAmount = taxableValue * product.gstRate / 100;

      const cgst = supplyType === "intra" ? taxAmount / 2 : 0;
      const sgst = supplyType === "intra" ? taxAmount / 2 : 0;
      const igst = supplyType === "inter" ? taxAmount : 0;

      const round = value => Number(value.toFixed(2));

      const itemTotal = round(taxableValue + taxAmount);

      subtotal += taxableValue;
      totalTax += taxAmount;

      return {
        product: product._id,
        name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        price: product.price,
        gstRate: product.gstRate,
        taxableValue: round(taxableValue),
        cgst: round(cgst),
        sgst: round(sgst),
        igst: round(igst),
        total: itemTotal
      };
    });

    const round = value => Number(value.toFixed(2));

    const invoice = await Invoice.create({
      user: req.user.id,
      invoiceNumber: `INV-${Date.now()}`,
      customer: customer._id,
      items: invoiceItems,
      supplyType,
      subtotal: round(subtotal),
      totalTax: round(totalTax),
      grandTotal: round(subtotal + totalTax)
    });

    res.status(201).json({
      message: "Invoice created successfully",
      invoice
    });

  } catch (error) {
    res.status(500).json({
      message: "Error creating invoice",
      error: error.message
    });
  }
};

// Get all invoices
const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({
      user: req.user.id
    })
      .populate("customer", "name email phone gstin")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: invoices.length,
      invoices
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching invoices",
      error: error.message
    });
  }
};

// Get one invoice
const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate("customer", "name email phone gstin address");

    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found"
      });
    }

    res.status(200).json({ invoice });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching invoice",
      error: error.message
    });
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  getInvoiceById
};
