import fs from "fs";
import { randomUUID } from "crypto";
import express from "express";
import { log, alert } from "./logger.js";

const app = express();

let requests = {};
let blockedIPs = new Set();
let totalRequests = 0;

// Reseting the counts of the requests every 60 seconds
setInterval(() => { requests = {}; }, 60000);

// Give ID to every request
app.use((req, res, next) => {
  req.id = randomUUID();
  const start = Date.now();

  res.on("finish", () => {
    log("INFO", {
      requestId: req.id,
      ip: req.ip,
      method: req.method,
      route: req.url,
      status: res.statusCode,
      responseTime: Date.now() - start,
    });
  });
  next();
});

app.get("/health", (req, res) => {
  res.json({ status: "OK", service: "Security" });
});

app.get("/check", (req, res) => {
  const ip = req.ip;
  totalRequests++;

  // Skip curl health checks
  if (req.headers["user-agent"]?.includes("curl")) {
    return res.send("OK");
  }

  // Already blocked ips check and also the ones which were 
  if (blockedIPs.has(ip)) {
    alert({ ip, requestId: req.id, reason: "Repeated access from blocked IP" });
    return res.status(403).json({ error: "Blocked" });
  }

  requests[ip] = (requests[ip] || 0) + 1;

  if (requests[ip] > 50) {
    blockedIPs.add(ip);
    alert({ ip, requestId: req.id, reason: "Rate limit exceeded", count: requests[ip] });
    return res.status(403).json({ error: "Blocked" });
  }

  if (requests[ip] > 30) {
    log("WARNING", { ip, requestId: req.id, reason: "High request rate", count: requests[ip] });
  }

  res.send("OK");
});

app.get("/metrics", (req, res) => {
  res.json({
    totalRequests,
    uniqueIPs: Object.keys(requests).length,
    blockedIPs: [...blockedIPs],
    requestsPerIP: requests,
  });
});

app.get("/logs", (req, res) => {
  try {
    const raw = fs.readFileSync("logs.json", "utf-8");
    const lines = raw.trim().split("\n").filter(Boolean).map(JSON.parse);
    res.json(lines.slice(-100));
  } catch {
    res.json([]);
  }
});

app.get("/alerts", (req, res) => {
  try {
    const raw = fs.readFileSync("alerts.json", "utf-8");
    const lines = raw.trim().split("\n").filter(Boolean).map(JSON.parse);
    res.json(lines.slice(-50));
  } catch {
    res.json([]);
  }
});

app.listen(4000, () => console.log("Security running on port 4000"));