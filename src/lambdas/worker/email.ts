import { SQSEvent, SQSHandler } from "aws-lambda";
import { EmailService } from "../../shared/infrastructure/email/EmailService";
import { Logger } from "../../shared/core/Logger";

const emailService = new EmailService();

export const handler: SQSHandler = async (event: SQSEvent) => {
    Logger.info(`Processing ${event.Records.length} SQS email messages`);

    for (const record of event.Records) {
        try {
            const payload = JSON.parse(record.body);
            await emailService.sendEmail({
                to: payload.to,
                subject: payload.subject,
                body: payload.body,
            });
            Logger.info({ messageId: record.messageId }, "SQS message processed successfully");
        } catch (error) {
            Logger.error({ messageId: record.messageId, error }, "Failed to process SQS message");
            throw error;
        }
    }
};