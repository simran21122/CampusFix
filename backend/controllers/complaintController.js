const Complaint = require("../models/Complaint");
const User = require("../models/User");

const canView = (complaint, user) => user.role === "admin" || String(complaint.student) === String(user._id);

const createComplaint = async (req, res) => {
  try {
    const { title, description, category, location } = req.body;
    const complaint = await Complaint.create({ title, description, category, location, student: req.user._id });
    res.status(201).json({ success: true, message: "Complaint submitted successfully", data: complaint });
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false, message: error.name === "ValidationError" ? error.message : "Failed to submit complaint",
    });
  }
};

const getComplaints = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { student: req.user._id };
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: complaints.length, data: complaints });
  } catch { res.status(500).json({ success: false, message: "Failed to fetch complaints" }); }
};

const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found" });
    if (!canView(complaint, req.user)) return res.status(403).json({ success: false, message: "Access denied" });
    res.status(200).json({ success: true, data: complaint });
  } catch { res.status(400).json({ success: false, message: "Invalid complaint ID" }); }
};

const updateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found" });

    if (req.user.role === "student") {
      if (String(complaint.student) !== String(req.user._id))
        return res.status(403).json({ success: false, message: "You can only edit complaints you submitted" });
      if (complaint.status !== "Pending")
        return res.status(403).json({ success: false, message: "Only pending complaints can be edited" });
      const allowed = ["title", "description", "category", "location"];
      const fields = Object.keys(req.body);
      if (!fields.length || fields.some((field) => !allowed.includes(field)))
        return res.status(400).json({ success: false, message: "Students can only update complaint details" });
      Object.assign(complaint, req.body);
      await complaint.save();
      return res.status(200).json({ success: true, message: "Complaint updated successfully", data: complaint });
    }

    if (req.user.role === "admin") {
      const allowed = ["status", "assignedTo", "administrativeRemarks", "resolutionRemarks", "rejectReason"];
      const fields = Object.keys(req.body);
      if (!fields.length || fields.some((field) => !allowed.includes(field)))
        return res.status(400).json({ success: false, message: "Invalid management fields" });
      if (req.body.status === "Rejected" && !String(req.body.rejectReason || "").trim())
        return res.status(400).json({ success: false, message: "A rejection reason is required" });
      if (req.body.assignedTo) {
        const staff = await User.findOne({ _id: req.body.assignedTo, role: "maintenance" });
        if (!staff) return res.status(400).json({ success: false, message: "Select a valid maintenance staff member" });
      }
      const updates = { ...req.body };
      if (updates.assignedTo === "") updates.assignedTo = null;
      Object.assign(complaint, updates);
      await complaint.save();
      return res.status(200).json({ success: true, message: "Complaint management details updated successfully", data: complaint });
    }
    return res.status(403).json({ success: false, message: "You do not have permission to update this complaint" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.name === "ValidationError" ? error.message : "Invalid complaint ID or update data" });
  }
};

const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found" });
    if (String(complaint.student) !== String(req.user._id))
      return res.status(403).json({ success: false, message: "You can only delete complaints you submitted" });
    if (complaint.status !== "Pending")
      return res.status(403).json({ success: false, message: "Only pending complaints can be deleted" });
    await complaint.deleteOne();
    res.status(200).json({ success: true, message: "Complaint deleted successfully" });
  } catch { res.status(400).json({ success: false, message: "Invalid complaint ID" }); }
};

const getMaintenanceStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: "maintenance" }).select("_id name email").sort({ name: 1 });
    res.status(200).json({ success: true, data: staff });
  } catch { res.status(500).json({ success: false, message: "Failed to fetch maintenance staff" }); }
};

module.exports = { createComplaint, getComplaints, getComplaintById, updateComplaint, deleteComplaint, getMaintenanceStaff };
