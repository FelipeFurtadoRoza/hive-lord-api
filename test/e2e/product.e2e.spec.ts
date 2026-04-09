import axios from "axios";
import { ValidationMessages } from "../../src/shared/domain/enums/ValidationMessages";

axios.defaults.headers.common["x-api-key"] = "hive-lord-local-key-123456789";
axios.defaults.headers.common["Origin"] = "http://localhost";

const API_URL = "http://localhost:3000/dev";

describe("Product Module E2E - Malformed Catalog Bombardment", () => {
    it("should block completely empty product creation payloads", async () => {
        try {
            await axios.post(`${API_URL}/products`, {});
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.IS_NOT_EMPTY);
            expect(details).toContain(ValidationMessages.IS_NUMBER);
            expect(details).toContain(ValidationMessages.IS_POSITIVE);
        }
    });

    it("should enforce negative price rejections", async () => {
        try {
            await axios.post(`${API_URL}/products`, {
                name: "Test Fake Product",
                price: -50.99,
                categoryId: 1
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.MIN_VALUE(0));
        }
    });

    it("should reject Cross-Domain Origin spoofing with 403 Forbidden", async () => {
        try {
            await axios.post(`${API_URL}/products`, {
                name: "Hacker Evil Prod",
                price: 10,
                categoryId: 1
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
        let categoryId: number | null = null;
        try {
            const catRes = await axios.post(`${API_URL}/categories`, {
                name: "E2E Dummy Category",
                description: "Test",
                active: true
            });
            categoryId = catRes.data.id;

            const createRes = await axios.post(`${API_URL}/products`, {
                name: "E2E Positive Product",
                description: "Optical 8000dpi",
                price: 150.50,
                categoryId: categoryId,
                stockQuantity: 10,
                minPurchaseQuantity: 1
            });
            expect(createRes.status).toBe(201);
            createdId = createRes.data.id;
            expect(createdId).toBeDefined();

            const getRes = await axios.get(`${API_URL}/products/${createdId}`);
            expect(getRes.status).toBe(200);
            expect(getRes.data.name).toBe("E2E Positive Product");

            const updateRes = await axios.put(`${API_URL}/products/${createdId}`, {
                price: 99.99
            });
            expect(updateRes.status).toBe(204);

            const listRes = await axios.get(`${API_URL}/products`);
            expect(listRes.status).toBe(200);
        } finally {
            if (createdId) {
                const deleteRes = await axios.delete(`${API_URL}/products/${createdId}`);
                expect(deleteRes.status).toBe(204);
            }
            if (categoryId) {
                const deleteCatRes = await axios.delete(`${API_URL}/categories/${categoryId}`);
                expect(deleteCatRes.status).toBe(204);
            }
        }
    });
});