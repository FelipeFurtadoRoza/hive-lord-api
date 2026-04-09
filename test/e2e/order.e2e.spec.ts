import axios from "axios";
import { ValidationMessages } from "../../src/shared/domain/enums/ValidationMessages";

axios.defaults.headers.common["x-api-key"] = "hive-lord-local-key-123456789";
axios.defaults.headers.common["Origin"] = "http://localhost";

const API_URL = "http://localhost:3000/dev";

describe("Order Module E2E - Deep Nested Array Firewalls", () => {
    it("should block empty Order payloads", async () => {
        try {
            await axios.post(`${API_URL}/orders`, {});
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.IS_NOT_EMPTY);
            expect(details).toContain(ValidationMessages.IS_STRING);
            expect(details).toContain(ValidationMessages.IS_ARRAY);
        }
    });

    it("should reject Order items lacking positive quantities", async () => {
        try {
            await axios.post(`${API_URL}/orders`, {
                customerName: "Buyer Z",
                items: [
                    { productId: 1, quantity: 0 }
                ]
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.MIN_VALUE(1));
        }
    });

    it("should blindly reject negative product IDs injected by attackers", async () => {
        try {
            await axios.post(`${API_URL}/orders`, {
                customerName: "Hacker X",
                items: [
                    { productId: -99, quantity: 2 }
                ]
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.IS_POSITIVE);
        }
    });

    it("should reject an empty items array", async () => {
        try {
            await axios.post(`${API_URL}/orders`, {
                customerName: "Empty Cart User",
                items: []
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.ARRAY_MIN_SIZE(1));
        }
    });

    it("should reject Cross-Domain Origin spoofing with 403 Forbidden", async () => {
        try {
            await axios.post(`${API_URL}/orders`, {
                customerName: "Hacker Y",
                items: [{ productId: 1, quantity: 1 }]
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
        let createdOrderId: number | null = null;
        let createdProductId: number | null = null;
        let createdCategoryId: number | null = null;
        try {
            const catRes = await axios.post(`${API_URL}/categories`, {
                name: "Order Dummy Cat",
                description: "For order tests",
                active: true
            });
            createdCategoryId = catRes.data.id;

            const prodRes = await axios.post(`${API_URL}/products`, {
                name: "Order Dummy Product",
                price: 50.00,
                categoryId: createdCategoryId,
                stockQuantity: 10,
                minPurchaseQuantity: 1
            });
            createdProductId = prodRes.data.id;

            const createRes = await axios.post(`${API_URL}/orders`, {
                customerName: "E2E Positive Buyer",
                customerEmail: "buyer@test.com",
                items: [
                    { productId: createdProductId, quantity: 2 }
                ]
            });
            expect(createRes.status).toBe(201);
            createdOrderId = createRes.data.id;
            expect(createdOrderId).toBeDefined();

            const getRes = await axios.get(`${API_URL}/orders/${createdOrderId}`);
            expect(getRes.status).toBe(200);
            expect(getRes.data.customerName).toBe("E2E Positive Buyer");

            const updateRes = await axios.put(`${API_URL}/orders/${createdOrderId}`, {
                status: "CONFIRMED"
            });
            expect(updateRes.status).toBe(204);

            const listRes = await axios.get(`${API_URL}/orders`);
            expect(listRes.status).toBe(200);
        } finally {
            if (createdOrderId) {
                const deleteOrderRes = await axios.delete(`${API_URL}/orders/${createdOrderId}`);
                expect(deleteOrderRes.status).toBe(204);
            }
            if (createdProductId) {
                const deleteProdRes = await axios.delete(`${API_URL}/products/${createdProductId}`);
                expect(deleteProdRes.status).toBe(204);
            }
            if (createdCategoryId) {
                const deleteCatRes = await axios.delete(`${API_URL}/categories/${createdCategoryId}`);
                expect(deleteCatRes.status).toBe(204);
            }
        }
    });
});