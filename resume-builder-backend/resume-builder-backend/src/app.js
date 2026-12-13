const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const aiRoutes = require("./routes/aiRoutes");
const importRoutes = require("./routes/importRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Hosts like Render sit behind a proxy; without this all users share one rate limit.
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "ok", time: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/resumes", importRoutes); // adds POST /api/resumes/import
app.use("/api/ai", aiRoutes);

// Serves the built React app, so one server hosts the whole site.
app.use(express.static(path.join(__dirname, "../../../ai-resume-builder/dist")));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
