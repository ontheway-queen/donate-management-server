import { Attachment } from 'nodemailer/lib/mailer';
import config from '../../config/config';
import nodemailer from 'nodemailer';
import { PROJECT_NAME } from '../constants/projectConstants';

export default class EmailSendLib {
  public static async sendEmail(payload: {
    email: string | string[];
    emailSub: string;
    emailBody: string;
    cc?: string | string[];
    bcc?: string | string[];
    attachments?: Attachment[];
  }) {
    return await this.sendEmailGoogle(payload, {
      senderEmail: config.EMAIL_SEND_EMAIL_ID,
      senderPassword: config.EMAIL_SEND_PASSWORD,
    });
  }

  // send email google
  public static async sendEmailGoogle(
    {
      email,
      emailBody,
      bcc,
      cc,
      emailSub,
      attachments,
    }: {
      email: string | string[];
      cc?: string | string[];
      bcc?: string | string[];
      emailSub: string;
      emailBody: string;
      attachments?: Attachment[];
    },
    {
      senderEmail,
      senderPassword,
    }: { senderEmail: string; senderPassword: string },
  ) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        host: 'smtp.gmail.com',
        port: 465,
        auth: {
          user: senderEmail,
          pass: senderPassword,
        },
      });

      if (attachments && Array.isArray(attachments)) {
        attachments = attachments.map((attachment: any) => {
          if (attachment.encoding === '7bit') {
            attachment.encoding = 'base64';
          }
          return attachment;
        });
      }

      const info = await transporter.sendMail({
        from: `${PROJECT_NAME} <${senderEmail}>`,
        to: email,
        subject: emailSub,
        html: emailBody,
        cc,
        bcc,
        attachments: attachments || undefined,
      });

      console.log('Message send: %s', info);

      return true;
    } catch (err: any) {
      console.log({ err });
      return false;
    }
  }

  // send email hostinger
  public static async sendEmailHostinger(
    {
      email,
      emailBody,
      emailSub,
      attachments,
      bcc,
      cc,
    }: {
      email: string | string[];
      emailSub: string;
      emailBody: string;
      cc?: string | string[];
      bcc?: string | string[];
      attachments?: Attachment[];
    },
    {
      senderEmail,
      senderPassword,
    }: { senderEmail: string; senderPassword: string },
  ) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.hostinger.com',
        port: 465,
        auth: {
          user: senderEmail,
          pass: senderPassword,
        },
      });

      const info = await transporter.sendMail({
        from: `${PROJECT_NAME} <${senderEmail}>`,
        to: email,
        cc,
        bcc,
        subject: emailSub,
        html: emailBody,
        attachments: attachments || undefined,
      });

      console.log('Message send: %s', info);

      return true;
    } catch (err: any) {
      console.log({ err });
      return false;
    }
  }

  // send email by nodemailer
  public static async sendEmailCpanel(
    {
      email,
      emailBody,
      emailSub,
      attachments,
    }: {
      email: string;
      emailSub: string;
      emailBody: string;
      attachments?: Attachment[];
    },
    {
      host,
      port,
      senderEmail,
      senderPassword,
    }: {
      host: string;
      port: number;
      senderEmail: string;
      senderPassword: string;
    },
  ) {
    try {
      const transporter = nodemailer.createTransport({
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
        from: `${PROJECT_NAME} <${senderEmail}>`,
        to: email,
        subject: emailSub,
        html: emailBody,
        attachments: attachments || undefined,
      });

      console.log('Message send: %s', info);

      return true;
    } catch (err: any) {
      console.log({ err });
      return false;
    }
  }

  // send email by namecheap
  public static async sendEmailNameCheap(
    {
      email,
      emailBody,
      emailSub,
      attachments,
    }: {
      email: string;
      emailSub: string;
      emailBody: string;
      attachments?: Attachment[];
    },
    {
      senderEmail,
      senderPassword,
    }: { senderEmail: string; senderPassword: string },
  ) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'mail.privateemail.com',
        port: 465,
        auth: {
          user: senderEmail,
          pass: senderPassword,
        },
      });

      const info = await transporter.sendMail({
        from: `${PROJECT_NAME} <${senderEmail}>`,
        to: email,
        subject: emailSub,
        html: emailBody,
        attachments: attachments || undefined,
      });

      console.log('Message send: %s', info);

      return true;
    } catch (err: any) {
      console.log({ err });
      return false;
    }
  }
}
