require("dotenv").config();
const app = require("./app");

const secret = process.env.JWT_SECRET;
if (!secret || secret.startsWith("replace-this")) {
  throw new Error("Set JWT_SECRET in .env to a long random string.");
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[server] AI Resume Builder API listening on port ${PORT}`);
  console.log(`[server] Health check: http://localhost:${PORT}/api/health`);
});
