const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  createComplaint, getComplaints, getComplaintById, updateComplaint, deleteComplaint, getMaintenanceStaff,
} = require("../controllers/complaintController");

router.use(protect);
router.post("/", authorize("student"), createComplaint);
router.get("/", getComplaints);
router.get("/staff/maintenance", authorize("admin"), getMaintenanceStaff);
router.get("/:id", getComplaintById);
router.put("/:id", authorize("student", "admin"), updateComplaint);
router.delete("/:id", authorize("student"), deleteComplaint);
module.exports = router;
