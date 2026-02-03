import request from "supertest";
import app from "../../src/index";

describe("Health Check API", () => {
  describe("GET /api/v1/health", () => {
    it("should return 200 with health status", async () => {
      const response = await request(app).get("/api/v1/health");

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("status");
      expect(response.body.status).toBe("ok");
      expect(response.body).toHaveProperty("timestamp");
      expect(response.body).toHaveProperty("uptime");
    });
  });
});
