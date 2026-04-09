import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import { Logger } from "../../core/Logger";
import { handler as EmailWorker } from "../../../lambdas/worker/email";

export class SQSMessageSender {
    private sqsClient: SQSClient;

    constructor() {
        this.sqsClient = new SQSClient({ region: process.env.AWS_REGION || "us-east-2" });
    }

    async sendMessage(queueUrl: string, messageBody: any): Promise<void> {
        if (process.env.IS_OFFLINE === "true" || process.env.NODE_ENV === "test") {
            Logger.info({ queueUrl, payload: messageBody }, "[Offline Mode] Simulated SQS Message Dispatch. Worker logic skipped to prevent loop hang.");
            return;
        }

        try {
            const command = new SendMessageCommand({
                QueueUrl: queueUrl,
                MessageBody: JSON.stringify(messageBody),
            });

            const result = await this.sqsClient.send(command);
            Logger.info({ messageId: result.MessageId, queueUrl }, "SQS message successfully dispatched");
        } catch (error) {
            Logger.error({ error, queueUrl, payload: messageBody }, "Fatal exception during SQS message dispatch");
            throw error;
        }
    }
}