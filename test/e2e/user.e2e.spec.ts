import axios from "axios";
import { ValidationMessages } from "../../src/shared/domain/enums/ValidationMessages";

axios.defaults.headers.common["x-api-key"] = "hive-lord-local-key-123456789";
axios.defaults.headers.common["Origin"] = "http://localhost";

const API_URL = "http://localhost:3000/dev";

describe("User Module E2E - DTO Validation Firewalls", () => {
    it("should reject Create User with invalid email format", async () => {
        try {
            await axios.post(`${API_URL}/users`, {
                name: "Test User",
                email: "invalid-email-no-at-sign",
                password: "password123",
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            expect(JSON.stringify(error.response?.data?.details)).toContain(ValidationMessages.IS_EMAIL);
        }
    });

    it("should reject Create User with short password constraint violation", async () => {
        try {
            await axios.post(`${API_URL}/users`, {
                name: "Test User",
                email: "test@example.com",
                password: "123",
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            expect(JSON.stringify(error.response?.data?.details)).toContain(ValidationMessages.MIN_LENGTH(6));
        }
    });

    it("should blindly reject completely empty payloads", async () => {
        try {
            await axios.post(`${API_URL}/users`, {});
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const dataString = JSON.stringify(error.response?.data?.details);
            expect(dataString).toContain(ValidationMessages.IS_NOT_EMPTY);
            expect(dataString).toContain(ValidationMessages.IS_EMAIL);
        }
    });

    it("should perform full CRUD operations successfully without leaving residual data", async () => {
        let createdId: number | null = null;
        try {
            const createRes = await axios.post(`${API_URL}/users`, {
                name: "E2E Positive User",
                email: `positive_${Date.now()}@example.com`,
                password: "strongpassword123"
            });
            expect(createRes.status).toBe(201);
            createdId = createRes.data.id;
            expect(createdId).toBeDefined();

            const getRes = await axios.get(`${API_URL}/users/${createdId}`);
            expect(getRes.status).toBe(200);
            expect(getRes.data.name).toBe("E2E Positive User");

            const updateRes = await axios.put(`${API_URL}/users/${createdId}`, {
                name: "Updated Positive User"
            });
            expect(updateRes.status).toBe(204);

            const listRes = await axios.get(`${API_URL}/users`);
            expect(listRes.status).toBe(200);
            expect(Array.isArray(listRes.data.data)).toBe(true);
        } finally {
            if (createdId) {
                const deleteRes = await axios.delete(`${API_URL}/users/${createdId}`);
                expect(deleteRes.status).toBe(204);
            }
        }
    });
});