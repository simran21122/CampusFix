
const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    title: {
      type: String,
      required: [true, "Complaint title is required"],
      trim: true,
      minlength: [5, "Title must contain at least 5 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    description: {
      type: String,
      required: [true, "Complaint description is required"],
      trim: true,
      minlength: [10, "Description must contain at least 10 characters"],
    },

    category: {
      type: String,
      required: [true, "Complaint category is required"],
      enum: ["Electricity", "Water", "Internet", "Cleanliness", "Infrastructure", "Other"],
    },

    location: {
      type: String,
      required: [true, "Complaint location is required"],
      trim: true,
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved", "Rejected"],
      default: "Pending",
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    administrativeRemarks: { type: String, trim: true, default: "" },
    resolutionRemarks: { type: String, trim: true, default: "" },
    rejectReason: { type: String, trim: true, default: "" },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Complaint", complaintSchema);
