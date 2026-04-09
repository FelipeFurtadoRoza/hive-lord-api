import nodemailer from "nodemailer";
import { Logger } from "../../core/Logger";

interface SendEmailDTO {
    to: string;
    subject: string;
    body: string;
}

export class EmailService {
    private transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async sendEmail(data: SendEmailDTO): Promise<void> {
        try {
            Logger.info({ to: data.to, subject: data.subject }, "Dispatching email via Nodemailer");

            await this.transporter.sendMail({
                from: process.env.SMTP_FROM || '"Hive Lord"',
                to: data.to,
                subject: data.subject,
                html: data.body,
            });

            Logger.info({ to: data.to }, "Email dispatched successfully");
        } catch (error) {
            Logger.error({ error, ...data }, "Failed to route email via SMTP");
            throw new Error("Failed to dispatch email");
        }
    }
}