const jwt = require("jsonwebtoken");
const User = require("../models/User");

// JWT authentication middleware
const auth = async (req, res, next) => {
  try {
    // Expect token in Authorization header as: Bearer <token>
    const authHeader = req.header("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId);
    if (!user) {
      throw new Error();
    }

    // Add user to request object
    req.user = user;
    req.token = token;
    
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid authentication token" });
  }
};

module.exports = auth;