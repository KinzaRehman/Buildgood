const jwt = require("jsonwebtoken");

function getSecret() {
  return process.env.JWT_SECRET || "buildgood-dev-secret-change-me";
}

function signToken(userId) {
  return jwt.sign({ id: userId }, getSecret(), { expiresIn: "7d" });
}

function setTokenCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies.token;
  if (!token) return res.status(401).json({ error: "Please sign in." });
  try {
    const payload = jwt.verify(token, getSecret());
    req.userId = payload.id;
    next();
  } catch (e) {
    return res.status(401).json({ error: "Please sign in." });
  }
}

module.exports = { signToken, setTokenCookie, requireAuth };
