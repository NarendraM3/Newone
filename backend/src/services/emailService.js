import nodemailer from 'nodemailer';

export async function sendEmailOtp(email, otp) {
  const emailHost = process.env.EMAIL_HOST;
  const emailPort = Number(process.env.EMAIL_PORT || 587);
  const emailUser = process.env.EMAIL_USER;
  const emailPassword = process.env.EMAIL_PASSWORD;
  const emailApiUrl = process.env.EMAIL_API_URL;
  const emailApiKey = process.env.EMAIL_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || 'Nut Delight <no-reply@nutdelight.local>';
  const subject = 'Verify your Nut Delight email';
  const message = `Your Nut Delight email verification OTP is ${otp}. It expires in 5 minutes.`;

  if (emailHost && emailUser && emailPassword && emailPassword !== 'replace_with_your_gmail_app_password') {
    console.log(`\n--- SMTP Email Attempt ---`);
    console.log(`To: ${email}`);
    console.log(`Host: ${emailHost}:${emailPort}`);
    console.log(`User: ${emailUser}`);

    const transporter = nodemailer.createTransport({
      host: emailHost,
      port: emailPort,
      secure: emailPort === 465,
      auth: {
        user: emailUser,
        pass: emailPassword,
      },
      tls: {
        rejectUnauthorized: false,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    try {
      console.log('Verifying SMTP connection...');
      await transporter.verify();
      console.log('SMTP connection verified successfully');

      console.log('Sending email...');
      const info = await transporter.sendMail({
        from: emailFrom,
        to: email,
        subject,
        text: message,
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.5;color:#24160c">
            <h2 style="margin:0 0 12px">Verify your Nut Delight email</h2>
            <p>Your OTP is:</p>
            <p style="font-size:28px;font-weight:700;letter-spacing:6px;margin:12px 0">${otp}</p>
            <p>This OTP expires in 5 minutes.</p>
          </div>
        `,
      });

      console.log(`Email sent successfully. Message ID: ${info.messageId}`);
      console.log(`-------------------------\n`);
      return { provider: 'smtp', delivered: true };
    } catch (error) {
      console.error('--- SMTP Error ---');
      console.error('Error code:', error.code);
      console.error('Error command:', error.command);
      console.error('Error response:', error.response);
      console.error('Error responseCode:', error.responseCode);
      console.error('Full error message:', error.message);
      console.error('Stack:', error.stack);
      console.error('--------------------\n');

      if (error.code === 'EAUTH') {
        throw new Error(
          'Email authentication failed. The Gmail App Password is incorrect or has expired. '
          + 'Generate a new App Password at https://myaccount.google.com/apppasswords and update EMAIL_PASSWORD in .env'
        );
      }
      if (error.code === 'ESOCKET' || error.code === 'ETIMEDOUT') {
        throw new Error(
          `Could not connect to email server at ${emailHost}:${emailPort}. `
          + 'Check your network connection and firewall settings.'
        );
      }
      throw new Error(`Failed to send email OTP: ${error.message}`);
    }
  }

  if (!emailApiUrl) {
    console.log(`\n========== NUT DELIGHT EMAIL OTP ==========`);
    console.log(`Email: ${email}`);
    console.log(`OTP: ${otp}`);
    console.log(`===========================================\n`);
    return { provider: 'console', delivered: true };
  }

  console.log(`\n--- HTTP Email API Attempt ---`);
  console.log(`To: ${email}`);
  console.log(`API URL: ${emailApiUrl}`);

  const response = await fetch(emailApiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(emailApiKey ? { Authorization: `Bearer ${emailApiKey}` } : {}),
    },
    body: JSON.stringify({
      from: emailFrom,
      to: email,
      subject,
      text: message,
      otp,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    console.error(`HTTP API failed: ${response.status} - ${text}`);
    throw new Error(`Email provider failed with ${response.status}${text ? `: ${text}` : ''}`);
  }

  console.log('HTTP API email sent successfully');
  console.log(`-------------------------\n`);
  return { provider: 'api', delivered: true };
}
