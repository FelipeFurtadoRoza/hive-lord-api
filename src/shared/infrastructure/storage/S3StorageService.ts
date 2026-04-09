import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { Logger } from "../../core/Logger";
import * as crypto from "crypto";

export class S3StorageService {
    private s3Client: S3Client;
    private bucketName: string;
    private region: string;

    constructor() {
        this.region = process.env.AWS_REGION || "us-east-2";
        this.s3Client = new S3Client({ region: this.region });
        this.bucketName = process.env.S3_BUCKET_NAME || "hive-lord-products-dev";
    }

    async uploadBase64Image(base64String: string, folder: string = "products"): Promise<string> {
        try {
            const matches = base64String.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
            let type = "image/jpeg";
            let dataString = base64String;

            if (matches?.length === 3) {
                type = matches[1];
                dataString = matches[2];
            }

            const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
            if (!allowedMimeTypes.includes(type)) {
                throw new Error(`Invalid image format. Detected: ${type}. Only JPEG, PNG, and WEBP are allowed.`);
            }

            const buffer = Buffer.from(dataString, "base64");
            const extension = type.split("/")[1] || "jpg";
            const fileName = `${folder}/${crypto.randomUUID()}.${extension}`;

            const command = new PutObjectCommand({
                Bucket: this.bucketName,
                Key: fileName,
                Body: buffer,
                ContentType: type,
            });

            await this.s3Client.send(command);

            return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${fileName}`;
        } catch (error) {
            Logger.error(error, "Error uploading to S3");
            throw new Error("Failed to upload image to S3");
        }
    }
}