import axios from "axios";

axios.defaults.headers.common["x-api-key"] = "hive-lord-local-key-123456789";
axios.defaults.headers.common["Origin"] = "http://localhost";

const API_URL = "http://localhost:3000/dev";

describe("Filter Endpoints E2E", () => {
    it("should filter products by name", async () => {
        const filters = {
            name: "Order Dummy"
        };
        const response = await axios.post(`${API_URL}/products/filter`, { filters });
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data.data || response.data)).toBe(true);
    });

    it("should filter categories by name", async () => {
        const filters = {
            name: "Dummy"
        };
        const response = await axios.post(`${API_URL}/categories/filter`, { filters });
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data.data || response.data)).toBe(true);
    });

    it("should reject invalid filter params in orders", async () => {
        try {
            await axios.post(`${API_URL}/orders/filter`, { filters: { minDate: "invalid-date" } });
            throw new Error("Should have failed");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
        }
    });
});