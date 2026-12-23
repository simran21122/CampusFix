const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const issueToken = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8)
      return res.status(400).json({ success: false, message: "Name, email and a password of at least 8 characters are required" });
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ success: false, message: "An account with this email already exists" });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: "student" });
    res.status(201).json({ success: true, token: issueToken(user), user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to create account" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    if (req.body.role && req.body.role !== user.role)
      return res.status(403).json({ success: false, message: "This account cannot access that sign-in area" });
    res.json({ success: true, token: issueToken(user), user: publicUser(user) });
  } catch {
    res.status(500).json({ success: false, message: "Unable to sign in" });
  }
};

exports.me = (req, res) => res.json({ success: true, user: publicUser(req.user) });
