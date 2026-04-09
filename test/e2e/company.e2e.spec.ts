import axios from "axios";
import { ValidationMessages } from "../../src/shared/domain/enums/ValidationMessages";

axios.defaults.headers.common["x-api-key"] = "hive-lord-local-key-123456789";
axios.defaults.headers.common["Origin"] = "http://localhost";

const API_URL = "http://localhost:3000/dev";

describe("Company Module E2E - DTO Validation", () => {
    it("should reject invalid email format on company creation", async () => {
        try {
            await axios.post(`${API_URL}/company`, {
                email: "not-an-email-at-all"
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.IS_EMAIL);
        }
    });

    it("should reject phone entries exceeding maximum length natively", async () => {
        try {
            await axios.post(`${API_URL}/company`, {
                phone: "1".repeat(51)
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.MAX_LENGTH(50));
        }
    });

    it("should reject numeric types bypassing string limits", async () => {
        try {
            await axios.post(`${API_URL}/company`, {
                facebook: 123456
            });
            throw new Error("Request should have been rejected with 400");
        } catch (error: any) {
            expect(error.response?.status).toBe(400);
            const details = JSON.stringify(error.response?.data?.details);
            expect(details).toContain(ValidationMessages.IS_STRING);
        }
    });

    it("should perform full CRUD operations successfully without leaving residual data", async () => {
        let createdId: number | null = null;
        try {
            const createRes = await axios.post(`${API_URL}/company`, {
                aboutUs: "E2E Positive Company",
                email: `contact_${Date.now()}@codeneed.com`,
                phone: "1234567890",
                address: "Random Street 123",
                whatsapp: "5547999999999"
            });
            expect(createRes.status).toBe(201);
            createdId = createRes.data.id;
            expect(createdId).toBeDefined();

            const getRes = await axios.get(`${API_URL}/company/${createdId}`);
            expect(getRes.status).toBe(200);
            expect(getRes.data.aboutUs).toBe("E2E Positive Company");

            const updateRes = await axios.put(`${API_URL}/company/${createdId}`, {
                aboutUs: "Updated Positive Company"
            });
            expect(updateRes.status).toBe(204);

            const listRes = await axios.get(`${API_URL}/company`);
            expect(listRes.status).toBe(200);
        } finally {
            if (createdId) {
                const deleteRes = await axios.delete(`${API_URL}/company/${createdId}`);
                expect(deleteRes.status).toBe(204);
            }
        }
    });
});
