const axios = require("axios");

const sendOTP = async (phone) => {
  try {
    const url = `https://control.msg91.com/api/v5/otp?template_id=${process.env.MSG91_TEMPLATE_ID}&mobile=91${phone}&authkey=${process.env.MSG91_AUTH_KEY}`;

    const response = await axios.post(
      url,
      {},   // optional body params
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.log("MSG91 Error:", error.response?.data || error.message);
    throw error;
  }
};

module.exports = { sendOTP };