import express from "express";
import cors from "cors";
import axios from "axios";
import { randomUUID } from "crypto";

const SECURITY_URL = process.env.SECURITY_URL || "http://localhost:4000";

const app = express();
app.use(cors());
app.use(express.json());

// Request ID + response time logging
app.use((req, res, next) => {
  req.id = randomUUID();
  const start = Date.now();
  res.on("finish", () => {
    console.log(JSON.stringify({
      level: "INFO",
      requestId: req.id,
      method: req.method,
      route: req.url,
      status: res.statusCode,
      responseTimeMs: Date.now() - start,
      timestamp: new Date().toISOString(),
    }));
  });
  next();
});

// Simple health metric for checking
app.get("/health", (req, res) => {
  res.json({ status: "OK", service: "API" });
});

// Security middleware
if (process.env.NODE_ENV !== "test") {
  app.use(async (req, res, next) => {
    try {
      await axios.get(`${SECURITY_URL}/check`, {
        headers: { "x-forwarded-for": req.ip, "x-request-id": req.id },
      });
      next();
    } catch (err) {
      const status = err.response?.status || 500;
      res.status(status).json({ error: "Blocked by security" });
    }
  });
}

// get security statuses
app.get("/status", async (req, res) => {
  try {
    const [secHealth, secMetrics] = await Promise.all([
      axios.get(`${SECURITY_URL}/health`),
      axios.get(`${SECURITY_URL}/metrics`),
    ]);
    res.json({
      api: "OK",
      security: secHealth.data.status,
      metrics: secMetrics.data,
    });
  } catch {
    res.json({ api: "OK", security: "DOWN", metrics: null });
  }
});

// See the past logs - last 100 entries
app.get("/logs", async (req, res) => {
  try {
    const response = await axios.get(`${SECURITY_URL}/logs`);
    res.json(response.data);
  } catch {
    res.json([]);
  }
});

// Checking the alerts of the requests - last 50 entries
app.get("/alerts", async (req, res) => {
  try {
    const response = await axios.get(`${SECURITY_URL}/alerts`);
    res.json(response.data);
  } catch {
    res.json([]);
  }
});

// Dashboard — combined overview for admin checking the metrics of the logs history
app.get("/dashboard", async (req, res) => {
  try {
    const metrics = await axios.get(`${SECURITY_URL}/metrics`);
    res.json({ api: "OK", ...metrics.data });
  } catch {
    res.json({ api: "OK", security: "DOWN" });
  }
});

app.get("/", (req, res) => {
  res.send("API Running Securely");
});

export default app;

if (process.env.NODE_ENV !== "test") {
  app.listen(3000, () => console.log("API running on port 3000"));
}