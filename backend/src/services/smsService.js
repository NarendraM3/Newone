export async function sendSmsOtp(mobileNumber, otp) {
  const smsApiUrl = process.env.SMS_API_URL;
  const smsApiKey = process.env.SMS_API_KEY;
  const smsSenderId = process.env.SMS_SENDER_ID || 'NUTDLT';
  const message = `Your Nut Delight OTP is ${otp}. It expires in 5 minutes.`;

  if (!smsApiUrl) {
    console.log(`\n========== NUT DELIGHT OTP ==========`);
    console.log(`Mobile: ${mobileNumber}`);
    console.log(`OTP: ${otp}`);
    console.log(`=====================================\n`);
    return { provider: 'console', delivered: true };
  }

  const response = await fetch(smsApiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(smsApiKey ? { Authorization: `Bearer ${smsApiKey}` } : {}),
    },
    body: JSON.stringify({
      to: `+91${mobileNumber}`,
      mobile_number: mobileNumber,
      message,
      sender_id: smsSenderId,
      otp,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`SMS provider failed with ${response.status}${text ? `: ${text}` : ''}`);
  }

  return { provider: 'api', delivered: true };
}
