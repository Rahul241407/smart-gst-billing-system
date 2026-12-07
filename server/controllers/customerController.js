
const Customer = require("../models/Customer");

const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({
      user: req.user.id
    });

    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addCustomer = async (req, res) => {
  try {
    const { name, email, phone, gstin, address } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Customer name is required"
      });
    }

    const customer = await Customer.create({
      user: req.user.id,
      name,
      email,
      phone,
      gstin,
      address
    });

    res.status(201).json({
      message: "Customer added successfully",
      customer
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found"
      });
    }

    res.json({
      message: "Customer updated successfully",
      customer
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found"
      });
    }

    res.json({ message: "Customer deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer
};
