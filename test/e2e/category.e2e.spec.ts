import axios from "axios";
import { ValidationMessages } from "../../src/shared/domain/enums/ValidationMessages";

axios.defaults.headers.common["x-api-key"] = "hive-lord-local-key-123456789";
axios.defaults.headers.common["Origin"] = "http://localhost";

const API_URL = "http://localhost:3000/dev";

describe("Category Module E2E", () => {
    it("should reject completely empty payloads", async () => {
        try {
            await axios.post(`${API_URL}/categories`, {});
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.IS_NOT_EMPTY);
        }
    });
    it("should reject Cross-Domain Origin spoofing with 403 Forbidden", async () => {
        try {
            await axios.post(`${API_URL}/categories`, {
                name: "Hacker Evil Cat",
                active: true
            }, {
                headers: { "Origin": "http://evil-domain.com" }
            });
            throw new Error("Request should have been rejected with 403");
        } catch (error: any) {
            expect(error.response?.status).toBe(403);
            expect(error.response?.data?.message).toMatch(/Forbidden|not authorized/i);
        }
    });

    it("should perform full CRUD operations successfully without leaving residual data", async () => {
        let createdId: number | null = null;
        try {
            const createRes = await axios.post(`${API_URL}/categories`, {
                name: "E2E Positive Category",
                description: "Clean category testing",
                active: true
            });
            expect(createRes.status).toBe(201);
            createdId = createRes.data.id;
            expect(createdId).toBeDefined();

            const getRes = await axios.get(`${API_URL}/categories/${createdId}`);
            expect(getRes.status).toBe(200);
            expect(getRes.data.name).toBe("E2E Positive Category");

            const updateRes = await axios.put(`${API_URL}/categories/${createdId}`, {
                name: "Updated Positive Category"
            });
            expect(updateRes.status).toBe(204);

            const listRes = await axios.get(`${API_URL}/categories`);
            expect(listRes.status).toBe(200);
        } finally {
            if (createdId) {
                const deleteRes = await axios.delete(`${API_URL}/categories/${createdId}`);
                expect(deleteRes.status).toBe(204);
            }
        }
    });
});
