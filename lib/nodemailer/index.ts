import nodemailer from 'nodemailer';
import { WELCOME_EMAIL_TEMPLATE, NEWS_SUMMARY_EMAIL_TEMPLATE } from "@/lib/nodemailer/templates";

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const getSenderAddress = () => process.env.NODEMAILER_EMAIL || 'darshangaikwad6712@gmail.com';

const ensureMailConfig = () => {
    if (!process.env.NODEMAILER_EMAIL || !process.env.NODEMAILER_PASSWORD) {
        throw new Error('NODEMAILER_EMAIL and NODEMAILER_PASSWORD must be configured');
    }
};

// export const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: process.env.NODEMAILER_EMAIL,
//         pass: process.env.NODEMAILER_PASSWORD,
//     },
// });

export const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,

    auth: {
        user: process.env.NODEMAILER_EMAIL,
        pass: process.env.NODEMAILER_PASSWORD,
    },

    connectionTimeout: 20000,
    greetingTimeout: 20000,
    socketTimeout: 30000,
});

// transporter.verify((error) => {
//   if (error) {
//     console.error("SMTP connection failed:", error);
//   } else {
//     console.log("SMTP server is ready to send emails!");
//   }
// });

export const sendWelcomeEmail = async ({ email, name, intro }: WelcomeEmailData) => {
    ensureMailConfig();

    const htmlTemplate = WELCOME_EMAIL_TEMPLATE
        .replace('{{name}}', () => escapeHtml(name))
        .replace('{{intro}}', () => intro);

    const mailOptions = {
        from: `"Signalist" <${getSenderAddress()}>`,
        to: email,
        subject: `Welcome to Signalist - your stock market toolkit is ready!`,
        text: 'Thanks for joining Signalist',
        html: htmlTemplate,
    };

    await transporter.sendMail(mailOptions);
};

export const sendNewsSummaryEmail = async (
    { email, date, newsContent }: { email: string; date: string; newsContent: string }
): Promise<void> => {
    ensureMailConfig();

    const htmlTemplate = NEWS_SUMMARY_EMAIL_TEMPLATE
        .replace('{{date}}', () => escapeHtml(date))
        .replace('{{newsContent}}', () => newsContent);

    const mailOptions = {
        from: `"Signalist News" <${getSenderAddress()}>`,
        to: email,
        subject: `Market News Summary Today - ${date}`,
        text: `Today's market news summary from Signalist`,
        html: htmlTemplate,
    };

    await transporter.sendMail(mailOptions);
};
