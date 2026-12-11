
const crypto = require("crypto");

const adminAuth = (req, res, next) => {
  const configuredKey = process.env.ADMIN_API_KEY;
  const providedKey = req.headers["x-admin-key"];

  if (!configuredKey) {
    return res.status(500).json({
      success: false,
      message: "Admin authentication is not configured.",
    });
  }

  if (typeof providedKey !== "string") {
    return res.status(401).json({
      success: false,
      message: "Admin authentication required.",
    });
  }

  const expected = Buffer.from(configuredKey);
  const received = Buffer.from(providedKey);

  if (
    expected.length !== received.length ||
    !crypto.timingSafeEqual(expected, received)
  ) {
    return res.status(403).json({
      success: false,
      message: "Invalid admin credentials.",
    });
  }

  req.adminAuthenticated = true;
  next();
};

module.exports = adminAuth;
