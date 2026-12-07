
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true
    },

    phone: {
      type: String
    },

    gstin: {
      type: String,
      uppercase: true,
      trim: true
    },

    address: {
      type: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
