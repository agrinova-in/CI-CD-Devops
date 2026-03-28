import fs from "fs";

const LOG_FILE = "logs.json";
const ALERT_FILE = "alerts.json";
const MAX_SIZE = 5 * 1024 * 1024; // 5MB Limit of the logging files

function rotate(file) {
    if (fs.existsSync(file) && fs.statSync(file).size > MAX_SIZE) {
        fs.renameSync(file, `${file}.${Date.now()}.bak`);
    }
}

export function log(level, data) {
    rotate(LOG_FILE);
    const entry = {
        level,
        timestamp: new Date().toISOString(),
        ...data,
    };
    fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + "\n");
}

export function alert(data) {
    rotate(ALERT_FILE);
    const entry = {
        level: "ALERT",
        timestamp: new Date().toISOString(),
        ...data,
    };

    fs.appendFileSync(ALERT_FILE, JSON.stringify(entry) + "\n");
    console.error("🚨 ALERT:", JSON.stringify(entry));
}