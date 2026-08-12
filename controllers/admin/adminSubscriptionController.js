// const Razorpay = require("razorpay");
// const db = require("../../services/database");

// // Razorpay init
// const razorpay = new Razorpay({
//   key_id: process.env.RZP_KEY,
//   key_secret: process.env.RZP_SECRET,
// });

// /* =========================================
//    CREATE ORDER (Admin initiates payment)
// ========================================= */
// exports.createAdminOrder = async (req, res) => {
//   try {
//     const { userId, amount, plan, type } = req.body;

//     // check keys
//     if (!process.env.RZP_KEY || !process.env.RZP_SECRET) {
//       return res.status(500).json({
//         success: false,
//         message: "Razorpay not configured",
//       });
//     }

//     const order = await razorpay.orders.create({
//       amount: amount * 100, // paise
//       currency: "INR",
//       receipt: "admin_receipt_" + Date.now(),
//     });

//     res.json({
//       success: true,
//       order,
//       key: process.env.RZP_KEY,
//       userId,
//       plan,
//       type,
//     });

//   } catch (err) {
//     console.log("CREATE ORDER ERROR:", err);

//     res.status(500).json({
//       success: false,
//       message: "Order creation failed",
//       error: err.message,
//     });
//   }
// };


// /* =========================================
//    VERIFY PAYMENT + ACTIVATE SUBSCRIPTION
// ========================================= */
// exports.verifyAdminPayment = async (req, res) => {
//   try {
//     const {
//       userId,
//       payment_id,
//       order_id,
//       amount,
//       plan,
//       type,
//     } = req.body;

//     /*
//       plan examples:
//       basic_1m
//       basic_6m
//       premium_12m
//     */

//     let months = 12;

//     if (plan.includes("1m")) {
//       months = 1;
//     } else if (plan.includes("6m")) {
//       months = 6;
//     } else if (plan.includes("12m")) {
//       months = 12;
//     }

//     /* current date */
//     const [today] = await db.query(
//       "SELECT CURDATE() as today"
//     );

//     const start = today[0].today;

//     /* update user subscription */
//     await db.query(
//       `UPDATE users 
//        SET subscription = ?, 
//            subscription_start = ?, 
//            subscription_end = DATE_ADD(?, INTERVAL ? MONTH)
//        WHERE id = ?`,
//       [
//         type,      // basic/premium
//         start,
//         start,
//         months,
//         userId
//       ]
//     );

//     /* insert payment history */
//     await db.query(
//       `INSERT INTO payments 
//        (user_id, payment_id, order_id, amount, currency, status, plan)
//        VALUES (?, ?, ?, ?, "INR", "SUCCESS", ?)`,
//       [
//         userId,
//         payment_id,   // razorpay payment id
//         order_id,     // razorpay order id
//         amount,
//         plan
//       ]
//     );

//     res.json({
//       success: true,
//       message: "Payment successful and subscription activated"
//     });

//   } catch (err) {
//     console.log("VERIFY PAYMENT ERROR:", err);

//     res.status(500).json({
//       success: false,
//       message: "Payment verification failed"
//     });
//   }
// };

const db = require("../../services/database");

exports.activateSubscription = async (req, res) => {
  try {
    const { userId, plan, type } = req.body;

    // Fixed subscription duration in days
    const PLAN_DURATION = {
      basic_1m: 30,
      basic_6m: 180,
      basic_12m: 365,
      premium_1m: 30,
      premium_6m: 180,
      premium_12m: 365,
    };

    const days = PLAN_DURATION[plan];

    if (!days) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan.",
      });
    }

    // Get current subscription
    const [users] = await db.query(
      `SELECT subscription_end FROM users WHERE id = ?`,
      [userId]
    );

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let startDate = new Date(today);

    // If subscription is still active, extend from expiry
    if (users[0].subscription_end) {
      const currentExpiry = new Date(users[0].subscription_end);
      currentExpiry.setHours(0, 0, 0, 0);

      if (currentExpiry >= today) {
        startDate = new Date(currentExpiry);
      }
    }

    // Calculate expiry (fixed number of days)
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + days);

    await db.query(
      `
      UPDATE users
      SET
        subscription = ?,
        subscription_start = ?,
        subscription_end = ?
      WHERE id = ?
      `,
      [
        type,
        startDate,
        endDate,
        userId,
      ]
    );

    return res.json({
      success: true,
      message: "Subscription updated successfully.",
      data: {
        subscription: type,
        plan,
        duration_days: days,
        startDate,
        endDate,
      },
    });

  } catch (err) {
    console.error("Subscription Error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to update subscription.",
      error: err.message,
    });
  }
};