
require("dotenv").config();

const { sendEmail } = require("./services/email.service");

const testEmail = async () => {
  try {
    console.log("Testing Gmail SMTP...");

    const result = await sendEmail({
      to: process.env.SMTP_USER,
      subject: "EventFlow - SMTP Test Email",
      text: "Congratulations! Your EventFlow email service is working.",
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Welcome to EventFlow!</h2>
          <p>Your Gmail SMTP integration is working successfully.</p>
          <p>Confirmation emails are ready to be configured.</p>
        </div>
      `,
    });

    console.log("Email sent successfully!");
    console.log("Message ID:", result.messageId);
  } catch (error) {
    console.error("Email sending failed:", error.message);
  }
};

testEmail();
