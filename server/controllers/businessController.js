
const Business = require("../models/Business");

// Get business details
const getBusiness = async (req, res) => {
  try {
    const business = await Business.findOne({
      user: req.user.id,
    });

    res.status(200).json({ business });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch business details",
      error: error.message,
    });
  }
};

// Save or update business details
const saveBusiness = async (req, res) => {
  try {
    const {
      businessName,
      gstin,
      address,
      phone,
      email,
    } = req.body;

    if (!businessName || !businessName.trim()) {
      return res.status(400).json({
        message: "Business name is required",
      });
    }

    const business = await Business.findOneAndUpdate(
      { user: req.user.id },
      {
        $set: {
          businessName,
          gstin,
          address,
          phone,
          email,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      message: "Business details saved successfully",
      business,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save business details",
      error: error.message,
    });
  }
};

module.exports = {
  getBusiness,
  saveBusiness,
};
