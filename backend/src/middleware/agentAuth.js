
const crypto = require("crypto");

const agentAuth = (req, res, next) => {
  const expectedToken = process.env.MONITORING_AGENT_TOKEN;
  const receivedToken = req.headers.authorization?.replace(/^Bearer\s+/i, "");

  if (!expectedToken || !receivedToken) {
    return res.status(401).json({
      success: false,
      message: "Monitoring agent authentication required",
    });
  }

  const expected = Buffer.from(expectedToken);
  const received = Buffer.from(receivedToken);

  if (
    expected.length !== received.length ||
    !crypto.timingSafeEqual(expected, received)
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid monitoring agent token",
    });
  }

  next();
};

module.exports = agentAuth;
