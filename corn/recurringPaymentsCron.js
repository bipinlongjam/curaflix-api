const cron = require("node-cron"); // npm install node-cron
const db = require("../services/database"); // Adjust path if needed
const { chargeCustomerCycle } = require("../controllers/client/recurringPaymentsController");

/**
 * Runs daily. Charges every user whose next_billing_date has arrived and
 * who has a confirmed UPI Autopay mandate.
 *
 * Per Razorpay's own guidance for UPI recurring payments:
 * - Don't create another subsequent payment until you get the status of
 *   the previous one (hence the pending_order_id/pending_check below).
 * - Avoid initiating on the very last day of the billing cycle — pre-debit
 *   notification takes ~24h and the actual debit happens ~25h after that,
 *   so trigger a day or two before next_billing_date, not on the day itself.
 */
async function runDailyAutopayCharges() {
  const [dueUsers] = await db.query(
    `
    SELECT id, email, phone, plan_key, razorpay_customer_id, razorpay_token_id,
           billing_cycle_months, pending_order_id
    FROM users
    WHERE autopay_enabled = 1
      AND mandate_status = 'confirmed'
      AND next_billing_date <= DATE_ADD(NOW(), INTERVAL 2 DAY)
    `
  );

  for (const user of dueUsers) {
    if (user.pending_order_id) {
      // A charge for this cycle is already in flight — don't double-charge.
      // NPCI only allows one successful debit per token per billing cycle anyway.
      console.log(`Skipping user ${user.id}: charge already in flight (${user.pending_order_id})`);
      continue;
    }

    try {
      const payment = await chargeCustomerCycle(user);
      console.log(`Charge initiated for user ${user.id}: ${payment.razorpay_payment_id || payment.id}`);
      // Final confirmation (captured/failed) arrives via the payment.captured /
      // payment.failed webhooks — this cron only *initiates* the charge.
    } catch (err) {
      console.error(`Charge initiation failed for user ${user.id}:`, err.response?.data || err.message);
    }
  }
}

// Runs once a day at 06:00 server time — adjust to your preferred window,
// keeping in mind the ~24-36h UPI settlement note from Razorpay's docs.
cron.schedule("0 6 * * *", runDailyAutopayCharges);

module.exports = { runDailyAutopayCharges };