// const jwt = require("jsonwebtoken");

// exports.authMiddleware = (req, res, next) => {
//   const tokenHeader = req.headers.authorization;

//   if (!tokenHeader || !tokenHeader.startsWith("Bearer ")) {
//     return res.status(401).json({ message: "No token provided" });
//   }

//   const token = tokenHeader.split(" ")[1];

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded; // attach decoded payload to request
//     next();
//   } catch (err) {
//     console.error("JWT ERROR:", err);
//     return res.status(401).json({ message: "Invalid or expired token" });
//   }
// };


const jwt = require("jsonwebtoken");

exports.authMiddleware = (req, res, next) => {
  const tokenHeader = req.headers.authorization;

  if (!tokenHeader || !tokenHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "No token provided",
    });
  }

  const token = tokenHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      console.error("JWT Expired:", err.expiredAt);

      return res.status(401).json({
        success: false,
        message: "Token expired",
      });
    }

    console.error("JWT Error:", err.message);

    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};