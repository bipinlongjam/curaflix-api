const Razorpay = require("razorpay");
const db = require("../../services/database");

const razorpay = new Razorpay({
  key_id: process.env.RZP_KEY,
  key_secret: process.env.RZP_SECRET,
});

// CREATE ORDER
exports.createOrder = async (req, res) => {
  try {
    const { amount, plan, type } = req.body;

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    });

    res.json({ success: true, order, plan, type });
  } catch (err) {
    console.error("ORDER ERROR", err);
    res.status(500).json({ message: "Order creation failed" });
  }
};

// VERIFY PAYMENT + ACTIVATE SUBSCRIPTION
// exports.verifyPayment = async (req, res) => {
//   try {
//     const { userId, payment_id, order_id, amount, plan, type } = req.body;

//     let months = plan === "1m" ? 1 : plan === "6m" ? 6 : 12;

//     const [today] = await db.query("SELECT CURDATE() as today");
//     const start = today[0].today;

//     await db.query(
//       `UPDATE users 
//       SET subscription = TRUE, 
//           subscription_start = ?, 
//           subscription_end = DATE_ADD(?, INTERVAL ? MONTH) 
//       WHERE id = ?`,
//       [start, start, months, userId],
//     );

//     await db.query(
//       `INSERT INTO payments (user_id, payment_id, order_id, amount, currency, status, plan)
//        VALUES (?, ?, ?, ?, "INR", "SUCCESS", ?)`,
//       [userId, payment_id, order_id, amount, plan],
//     );

//     res.json({ success: true });
//   } catch (err) {
//     console.error("VERIFY ERROR:", err);
//     res.status(500).json({ message: "Payment verification failed" });
//   }
// };

exports.verifyPayment = async (req, res) => {
  try {
    const { userId, payment_id, order_id, amount, plan, type } = req.body;

    /* ----------------------------- */
    /* DETERMINE MONTHS */
    /* ----------------------------- */

    let months = 12;

    if (plan.includes("1m")) months = 1;
    if (plan.includes("6m")) months = 6;
    if (plan.includes("12m")) months = 12;

    /* ----------------------------- */
    /* GET CURRENT DATE */
    /* ----------------------------- */

    const [today] = await db.query("SELECT CURDATE() as today");
    const start = today[0].today;

    /* ----------------------------- */
    /* UPDATE USER SUBSCRIPTION */
    /* ----------------------------- */

    await db.query(
      `UPDATE users 
       SET subscription = ?, 
           subscription_start = ?, 
           subscription_end = DATE_ADD(?, INTERVAL ? MONTH)
       WHERE id = ?`,
      [type, start, start, months, userId]
    );

    /* ----------------------------- */
    /* STORE PAYMENT RECORD */
    /* ----------------------------- */

    await db.query(
      `INSERT INTO payments 
       (user_id, payment_id, order_id, amount, currency, status, plan)
       VALUES (?, ?, ?, ?, "INR", "SUCCESS", ?)`,
      [userId, payment_id, order_id, amount, plan]
    );

    res.json({ success: true });

  } catch (err) {
    console.error("VERIFY ERROR:", err);
    res.status(500).json({ message: "Payment verification failed" });
  }
};