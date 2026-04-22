const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Get all users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Add new user
exports.addUser = async (req, res) => {
  try {
    const { name, email, password, role, salary } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Get max _id to increment
    const lastUser = await User.findOne().sort({ _id: -1 });
    const newId = lastUser ? lastUser._id + 1 : 1;

    user = new User({
      _id: newId,
      name,
      email,
      password: hashedPassword,
      role,
      salary: salary || 0
    });

    await user.save();
    res.json(user);
  } catch (error) {
    console.error("Error adding user:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const { name, email, password, role, salary } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;
    if (salary !== undefined) user.salary = salary;

    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();
    res.json(user);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.deleteOne();
    res.json({ message: "User deleted" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
