"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = __importDefault(require("../../config/config"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const projectConstants_1 = require("../constants/projectConstants");
class EmailSendLib {
    static async sendEmail(payload) {
        return await this.sendEmailGoogle(payload, {
            senderEmail: config_1.default.EMAIL_SEND_EMAIL_ID,
            senderPassword: config_1.default.EMAIL_SEND_PASSWORD,
        });
    }
    // send email google
    static async sendEmailGoogle({ email, emailBody, bcc, cc, emailSub, attachments, }, { senderEmail, senderPassword, }) {
        try {
            const transporter = nodemailer_1.default.createTransport({
                service: 'gmail',
                host: 'smtp.gmail.com',
                port: 465,
                auth: {
                    user: senderEmail,
                    pass: senderPassword,
                },
            });
            if (attachments && Array.isArray(attachments)) {
                attachments = attachments.map((attachment) => {
                    if (attachment.encoding === '7bit') {
                        attachment.encoding = 'base64';
                    }
                    return attachment;
                });
            }
            const info = await transporter.sendMail({
                from: `${projectConstants_1.PROJECT_NAME} <${senderEmail}>`,
                to: email,
                subject: emailSub,
                html: emailBody,
                cc,
                bcc,
                attachments: attachments || undefined,
            });
            console.log('Message send: %s', info);
            return true;
        }
        catch (err) {
            console.log({ err });
            return false;
        }
    }
    // send email hostinger
    static async sendEmailHostinger({ email, emailBody, emailSub, attachments, bcc, cc, }, { senderEmail, senderPassword, }) {
        try {
            const transporter = nodemailer_1.default.createTransport({
                host: 'smtp.hostinger.com',
                port: 465,
                auth: {
                    user: senderEmail,
                    pass: senderPassword,
                },
            });
            const info = await transporter.sendMail({
                from: `${projectConstants_1.PROJECT_NAME} <${senderEmail}>`,
                to: email,
                cc,
                bcc,
                subject: emailSub,
                html: emailBody,
                attachments: attachments || undefined,
            });
            console.log('Message send: %s', info);
            return true;
        }
        catch (err) {
            console.log({ err });
            return false;
        }
    }
    // send email by nodemailer
    static async sendEmailCpanel({ email, emailBody, emailSub, attachments, }, { host, port, senderEmail, senderPassword, }) {
        try {
            const transporter = nodemailer_1.default.createTransport({
                host: host,
                port: port,
                auth: {
                    user: senderEmail,
                    pass: senderPassword,
                },
                tls: {
                    rejectUnauthorized: false,
                },
            });
            const info = await transporter.sendMail({
                from: `${projectConstants_1.PROJECT_NAME} <${senderEmail}>`,
                to: email,
                subject: emailSub,
                html: emailBody,
                attachments: attachments || undefined,
            });
            console.log('Message send: %s', info);
            return true;
        }
        catch (err) {
            console.log({ err });
            return false;
        }
    }
    // send email by namecheap
    static async sendEmailNameCheap({ email, emailBody, emailSub, attachments, }, { senderEmail, senderPassword, }) {
        try {
            const transporter = nodemailer_1.default.createTransport({
                host: 'mail.privateemail.com',
                port: 465,
                auth: {
                    user: senderEmail,
                    pass: senderPassword,
                },
            });
            const info = await transporter.sendMail({
                from: `${projectConstants_1.PROJECT_NAME} <${senderEmail}>`,
                to: email,
                subject: emailSub,
                html: emailBody,
                attachments: attachments || undefined,
            });
            console.log('Message send: %s', info);
            return true;
        }
        catch (err) {
            console.log({ err });
            return false;
        }
    }
}
exports.default = EmailSendLib;
