import axios from "axios";
import { ValidationMessages } from "../../src/shared/domain/enums/ValidationMessages";

axios.defaults.headers.common["x-api-key"] = "hive-lord-local-key-123456789";
axios.defaults.headers.common["Origin"] = "http://localhost";

const API_URL = "http://localhost:3000/dev";

describe("Admin Module E2E - Global Validation Enum Protection", () => {
    it("should block empty Admin username and password", async () => {
        try {
            await axios.post(`${API_URL}/admins`, {});
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.IS_NOT_EMPTY);
            expect(details).toContain(ValidationMessages.IS_STRING);
        }
    });

    it("should assert Admin username and password length constraints natively", async () => {
        try {
            await axios.post(`${API_URL}/admins`, { username: "a", passwordHash: "123" });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.MIN_LENGTH(3));
            expect(details).toContain(ValidationMessages.MIN_LENGTH(6));
        }
    });

    it("should reject an extremely long Admin username exceeding MaxLength constraint", async () => {
        try {
            await axios.post(`${API_URL}/admins`, {
                username: "x".repeat(51),
                passwordHash: "securePassword123"
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.MAX_LENGTH(50));
        }
    });

    it("should perform full CRUD operations successfully without leaving residual data", async () => {
        let createdId: number | null = null;
        try {
            const createRes = await axios.post(`${API_URL}/admins`, {
                username: `admin_e2e_${Date.now()}`,
                passwordHash: "strongpassword"
            });
            expect(createRes.status).toBe(201);
            createdId = createRes.data.id;
            expect(createdId).toBeDefined();

            const getRes = await axios.get(`${API_URL}/admins/${createdId}`);
            expect(getRes.status).toBe(200);
            expect(getRes.data.id).toBe(createdId);

            const updateRes = await axios.put(`${API_URL}/admins/${createdId}`, {
                username: `admin_updated_${Date.now()}`
            });
            expect(updateRes.status).toBe(204);

            const listRes = await axios.get(`${API_URL}/admins`);
            expect(listRes.status).toBe(200);
        } finally {
            if (createdId) {
                const deleteRes = await axios.delete(`${API_URL}/admins/${createdId}`);
                expect(deleteRes.status).toBe(204);
            }
        }
    });
});