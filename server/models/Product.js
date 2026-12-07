
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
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

    sku: {
      type: String,
      required: true,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    gstRate: {
      type: Number,
      required: true,
      enum: [0, 5, 12, 18, 28]
    },

    stock: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

productSchema.index({ user: 1, sku: 1 }, { unique: true });

module.exports = mongoose.model("Product", productSchema);
