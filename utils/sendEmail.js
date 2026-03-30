const nodemailer = require("nodemailer");

const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail", // or your SMTP provider
    auth: {
      user: process.env.EMAIL_USER,
      body: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: '"Your App Name" <support@yourapp.com>',
    to: options.to,
    subject: options.subject,
    text: options.text,
  });
};
