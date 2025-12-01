import axios from "axios";

export const sendOtp = async (phone, otp) => {
  try {
    if (!process.env.FAST2SMS_API_KEY) {
      console.log("FAST2SMS_API_KEY not set. Logging OTP instead:", otp);
      return;
    }

    const payload = {
      route: "v3",
      sender_id: "TXTIND",
      message: `Your E-Voting OTP is ${otp}`,
      language: "english",
      numbers: phone
    };

    const headers = {
      authorization: process.env.FAST2SMS_API_KEY,
      "Content-Type": "application/json"
    };

    await axios.post("https://www.fast2sms.com/dev/bulkV2", payload, { headers });
  } catch (err) {
    console.error("Error sending OTP SMS:", err.response?.data || err.message);
  }
};
