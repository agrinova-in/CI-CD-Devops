import request from "supertest";
import app from "../server.js";

describe("API Test", () => {

    test("GET / should work", async () => {
        const res = await request(app).get("/");
        expect(res.statusCode).toBe(200);
        expect(res.text).toBe("API Running Securely");
    });

    test("GET /health should return OK", async () => {
        const res = await request(app).get("/health");
        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe("OK");
        expect(res.body.service).toBe("API");
    });

    test("GET /logs returns array", async () => {
        const res = await request(app).get("/logs");
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    test("GET /alerts returns array", async () => {
        const res = await request(app).get("/alerts");
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    test("Invalid route returns 404", async () => {
        const res = await request(app).get("/invalid");
        expect(res.statusCode).toBe(404);
    });
});