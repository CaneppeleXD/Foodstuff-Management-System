const request = require("supertest");
const app = require("../../core/app.js");

describe("GET Request Tests", () => {
    it("Should return status code 200", async () => {
        const response = await request(app).get("/placeholder/test");
        expect(response.statusCode).toBe(200);
    });

    it("Should return HTML", async () => {
        const response = await request(app).get("/placeholder/test");
        expect(response.text).toBe("<h1>Placeholder for now</h1>");
    });
});
