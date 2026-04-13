const twilio = require("twilio");

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const formatPhone = (phone) =>
  phone.startsWith("+") ? phone : `+91${phone}`;


// ================= SMS =================
exports.sendSMS = async (phone, message) => {
  try {
    const formattedPhone = formatPhone(phone);

    const res = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedPhone,
    });

    console.log("SMS Sent ✅", res.sid);
  } catch (err) {
    console.error("SMS Error ❌", err.message);
  }
};


// ================= WHATSAPP =================
exports.sendWhatsApp = async (phone, message) => {
  try {
    const formattedPhone = formatPhone(phone);

    const res = await client.messages.create({
      body: message,
      from: process.env.TWILIO_WHATSAPP_NUMBER,   // whatsapp:+14155238886
      to: `whatsapp:${formattedPhone}`,
    });

    console.log("WhatsApp Sent ✅", res.sid);
  } catch (err) {
    console.error("WhatsApp Error ❌", err.message);
  }
};
