import jwt from "jsonwebtoken";

// Middleware to extract user ID from JWT stored in cookie
const userAuth = (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ success: false, message: 'Not authorized, please login again' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.body.userId = decoded.id; // attach userId to req.body
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized, please login again' });
  }
};

export default userAuth;
