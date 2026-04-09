import axios from "axios";

axios.defaults.headers.common["x-api-key"] = "hive-lord-local-key-123456789";

const API_URL = "http://localhost:3000/dev";

describe("Storefront API E2E", () => {
    it("should fetch the storefront data successfully", async () => {
        const response = await axios.get(`${API_URL}/storefront`, {
            headers: {
                "Origin": "http://localhost"
            }
        });

        expect(response.status).toBe(200);
        expect(response.data).toHaveProperty("company");
        expect(response.data).toHaveProperty("categories");
        expect(response.data).toHaveProperty("featuredProducts");
    });

    it("should block requests when Origin is explicitly denied", async () => {
        try {
            await axios.get(`${API_URL}/storefront`, {
                headers: {
                    "Origin": "http://invalid-domain.com"
                }
            });
            throw new Error("Should have been rejected");
        } catch (error: any) {
            expect(error.response?.status).toBe(403);
        }
    });
});