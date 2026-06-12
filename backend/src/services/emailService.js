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
    const transporter = nodemailer.createTransport({
      host: emailHost,
      port: emailPort,
      secure: emailPort === 465,
      auth: {
        user: emailUser,
        pass: emailPassword,
      },
    });

    await transporter.sendMail({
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

    return { provider: 'smtp', delivered: true };
  }

  if (!emailApiUrl) {
    console.log(`\n========== NUT DELIGHT EMAIL OTP ==========`);
    console.log(`Email: ${email}`);
    console.log(`OTP: ${otp}`);
    console.log(`===========================================\n`);
    return { provider: 'console', delivered: true };
  }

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
    throw new Error(`Email provider failed with ${response.status}${text ? `: ${text}` : ''}`);
  }

  return { provider: 'api', delivered: true };
}
