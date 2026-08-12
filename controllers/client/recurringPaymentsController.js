const Razorpay = require("razorpay");
const crypto = require("crypto");
const axios = require("axios");
const db = require("../../services/database"); // Adjust path if needed

const razorpay = new Razorpay({
  key_id: process.env.RZP_KEY,
  key_secret: process.env.RZP_SECRET,
});

// The razorpay-node SDK does not expose a wrapped method for
// POST /payments/create/recurring (only createUpi/createPaymentJson are
// wrapped as of the current SDK version). Call it directly instead.
async function createRecurringPayment(body) {
  const response = await axios.post(
    "https://api.razorpay.com/v1/payments/create/recurring",
    body,
    {
      auth: { username: process.env.RZP_KEY, password: process.env.RZP_SECRET },
      headers: { "Content-Type": "application/json" },
    },
  );
  return response.data;
}

// ============================================================
// Plan definitions for the token-based UPI Autopay flow.
// amount is in paise. frequency/recurring_value/recurring_type
// map to Razorpay's mandate token parameters.
// max_amount should be set close to the real debit amount per
// Razorpay's own guidance (setting it far higher hurts customer
// trust at the mandate-approval screen).
// ============================================================
const PLANS = {
  test_1w: { amount: 200, frequency: "weekly", max_amount: 500, cycleDays: 7 },
  basic_1m: {
    amount: 58000,
    frequency: "monthly",
    max_amount: 60000,
    cycleMonths: 1,
    type: "basic",
  },
  basic_6m: {
    amount: 319000,
    frequency: "monthly",
    max_amount: 320000,
    cycleMonths: 6,
    type: "basic",
  },
  basic_12m: {
    amount: 639000,
    frequency: "monthly",
    max_amount: 640000,
    cycleMonths: 12,
    type: "basic",
  },
  premium_1m: {
    amount: 95000,
    frequency: "monthly",
    max_amount: 96000,
    cycleMonths: 1,
    type: "premium",
  },
  premium_6m: {
    amount: 522500,
    frequency: "monthly",
    max_amount: 525000,
    cycleMonths: 6,
    type: "premium",
  },
  premium_12m: {
    amount: 1045000,
    frequency: "monthly",
    max_amount: 1050000,
    cycleMonths: 12,
    type: "premium",
  },
};
// NOTE: amounts above are placeholders matching the plan prices seen on your
// dashboard (₹580, ₹3190, ₹6390, ₹950, ₹5225, ₹10450) converted to paise.
// Double check these against your actual current pricing before deploying.

/**
 * Upsert helper for the payments table — same pattern as your existing code.
 */
async function upsertPayment({
  userId = null,
  paymentId,
  orderId = null,
  amount = null,
  status,
  paymentStatus,
  plan = null,
  tokenId = null,
  paymentMode = "AUTO_RENEW",
}) {
  if (!paymentId) return;

  const [existingRows] = await db.query(
    `SELECT id FROM payments WHERE payment_id = ? ORDER BY id DESC LIMIT 1`,
    [paymentId],
  );

  if (existingRows.length > 0) {
    await db.query(
      `
      UPDATE payments
      SET status = ?, payment_status = ?, order_id = COALESCE(?, order_id),
          amount = COALESCE(?, amount), user_id = COALESCE(?, user_id),
          plan = COALESCE(?, plan), subscription_id = COALESCE(?, subscription_id)
      WHERE id = ?
      `,
      [
        status,
        paymentStatus,
        orderId,
        amount,
        userId,
        plan,
        tokenId,
        existingRows[0].id,
      ],
    );
    return;
  }

  await db.query(
    `
    INSERT INTO payments
      (user_id, payment_id, order_id, amount, currency, status, payment_status, plan, subscription_id, payment_mode)
    VALUES (?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?)
    `,
    [
      userId,
      paymentId,
      orderId,
      amount,
      status,
      paymentStatus,
      plan,
      tokenId,
      paymentMode,
    ],
  );
}

/**
 * STEP 1a — INITIATE UPI MANDATE (server-driven, no frontend Checkout needed)
 * Docs: /docs/payments/payment-gateway/s2s-integration/recurring-payments/upi/authorization-transaction/
 */
exports.initiateUpiMandate = async (req, res) => {
  try {
    const userId = req.user.id;
    const { plan } = req.body;
    if (!plan || !PLANS[plan]) {
      return res
        .status(400)
        .json({ success: false, message: "Valid plan is required" });
    }
    const { amount, frequency, max_amount } = PLANS[plan];
    const customerId = await getOrCreateCustomer(userId);

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      customer_id: customerId,
      method: "upi",
      token: { max_amount, frequency },
      receipt: `mandate_${userId}_${Date.now()}`,
      description: `Curaflix ${plan} subscription`,
      notes: { userId: String(userId), plan },
    });

    const authPayment = await razorpay.payments.createUpi({
      amount,
      currency: "INR",
      order_id: order.id,
      customer_id: customerId,
      recurring: "1",
      method: "upi",
      upi: { flow: "intent" },
      notes: { userId: String(userId), plan },
    });

    await db.query(
      `UPDATE users SET mandate_status = 'pending', pending_order_id = ?, plan_key = ? WHERE id = ?`,
      [order.id, plan, userId],
    );

    return res.json({
      success: true,
      method: "upi",
      orderId: order.id,
      customerId,
      upiIntentLink: authPayment.link, // frontend redirects/deeplinks to this
    });
  } catch (err) {
    console.error("INITIATE UPI MANDATE ERROR:", err);
    return res
      .status(500)
      .json({
        success: false,
        message: "UPI mandate initiation failed",
        error: err.error?.description || err.message,
      });
  }
};

/**
 * STEP 1b — CREATE ORDER FOR CARD / EMANDATE MANDATE REGISTRATION
 *
 * Cards and eMandate (netbanking/debit-card/Aadhaar authenticated recurring
 * bank debit) CANNOT be registered purely server-side without PCI-DSS
 * certification — Razorpay requires these go through Checkout.js on your
 * frontend. This endpoint only creates the order; the frontend then opens
 * Razorpay Standard Checkout with this order_id + customer_id + recurring:1,
 * and Checkout handles collecting card details / redirecting to the bank's
 * netbanking/Aadhaar auth page. Token confirmation arrives via the
 * token.confirmed webhook exactly like the UPI flow.
 */
exports.createMandateOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { plan, method } = req.body; // method: 'card' | 'emandate'

    if (!plan || !PLANS[plan]) {
      return res
        .status(400)
        .json({ success: false, message: "Valid plan is required" });
    }
    if (!["card", "emandate"].includes(method)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "method must be 'card' or 'emandate'",
        });
    }

    const { amount, frequency, max_amount } = PLANS[plan];
    const customerId = await getOrCreateCustomer(userId);

    // Order amount rules per Razorpay docs: cards need a real minimum charge
    // (≥ ₹1) for the authorization transaction; eMandate authorization is ₹0.
    const orderAmount = method === "emandate" ? 0 : Math.max(amount, 100);

    const order = await razorpay.orders.create({
      amount: orderAmount,
      currency: "INR",
      customer_id: customerId,
      method, // 'card' or 'emandate'
      token: { max_amount, frequency },
      receipt: `mandate_${userId}_${Date.now()}`,
      description: `Curaflix ${plan} subscription`,
      notes: { userId: String(userId), plan },
    });

    await db.query(
      `UPDATE users SET mandate_status = 'pending', pending_order_id = ?, plan_key = ? WHERE id = ?`,
      [order.id, plan, userId],
    );

    return res.json({
      success: true,
      method,
      orderId: order.id,
      customerId,
      amount: orderAmount,
      key: process.env.RZP_KEY, // frontend needs this to open Checkout
    });
  } catch (err) {
    console.error("CREATE MANDATE ORDER ERROR:", err);
    return res
      .status(500)
      .json({
        success: false,
        message: "Mandate order creation failed",
        error: err.error?.description || err.message,
      });
  }
};

async function getOrCreateCustomer(userId) {
  const [userRows] = await db.query(
    `SELECT razorpay_customer_id, full_name, email, phone FROM users WHERE id = ?`,
    [userId],
  );
  if (!userRows.length) throw new Error("User not found");
  const user = userRows[0];
  if (user.razorpay_customer_id) return user.razorpay_customer_id;

  // email is nullable in the users table — omit the field entirely rather
  // than sending null, which Razorpay's customer creation can reject.
  const customerPayload = {
    name: user.full_name,
    contact: user.phone,
  };
  if (user.email) customerPayload.email = user.email;

  const customer = await razorpay.customers.create(customerPayload);
  await db.query(`UPDATE users SET razorpay_customer_id = ? WHERE id = ?`, [
    customer.id,
    userId,
  ]);
  return customer.id;
}

/**
 * STEP 3 — CHARGE A CUSTOMER FOR THE CURRENT CYCLE
 * Docs: /docs/payments/payment-gateway/s2s-integration/recurring-payments/upi/subsequent-payments/
 *
 * Called by the cron job (see cron/upiAutopayCron.js), NOT by the user directly.
 * Creates a fresh order for this cycle with payment_capture: true (this is the
 * fix for the "authorized but never captured" issue — Subscriptions-engine
 * charges don't let you set this; Orders-API charges do), then charges the
 * saved token.
 */
async function chargeCustomerCycle(user) {
  const plan = PLANS[user.plan_key];
  if (!plan)
    throw new Error(`Unknown plan_key ${user.plan_key} for user ${user.id}`);

  // 1. New order for this specific cycle — payment_capture:true means Razorpay
  //    auto-captures immediately instead of leaving it authorized.
  const order = await razorpay.orders.create({
    amount: plan.amount,
    currency: "INR",
    payment_capture: true,
    receipt: `cycle_${user.id}_${Date.now()}`,
  });

  await db.query(`UPDATE users SET pending_order_id = ? WHERE id = ?`, [
    order.id,
    user.id,
  ]);

  // 2. Charge the customer using the stored token
  const payment = await createRecurringPayment({
    email: user.email,
    contact: user.phone,
    amount: plan.amount,
    currency: "INR",
    order_id: order.id,
    customer_id: user.razorpay_customer_id,
    token: user.razorpay_token_id,
    recurring: true,
    description: `Curaflix ${user.plan_key} auto-renewal`,
    notes: { userId: String(user.id), plan: user.plan_key },
  });

  return payment;
}
exports.chargeCustomerCycle = chargeCustomerCycle;

/**
 * WEBHOOK HANDLER — UPI Autopay events
 * Docs: /docs/payments/payment-gateway/s2s-integration/recurring-payments/upi/webhooks/
 *
 * IMPORTANT: this depends on req.rawBody being the untouched raw request
 * buffer — see the fixed index.js / paymentRoutes.js from earlier in this
 * conversation. Do not add another JSON-parsing middleware in front of this route.
 */
exports.handleUpiAutopayWebhook = async (req, res) => {
  try {
    const razorpaySignature = req.headers["x-razorpay-signature"];

    if (!req.rawBody) {
      console.error("Webhook Error: req.rawBody is missing.");
      return res.status(400).json({ message: "Raw body missing" });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RZP_WEBHOOK_SECRET)
      .update(req.rawBody)
      .digest("hex");

    if (razorpaySignature !== generatedSignature) {
      console.error("Webhook Error: Signature mismatch.");
      return res.status(400).json({ message: "Invalid webhook signature" });
    }

    const { event, payload } = req.body;

    switch (event) {
      // ---- MANDATE / TOKEN LIFECYCLE ----
      // NOTE: token.confirmed's payload doesn't include customer_id, so the
      // reliable place to capture token_id <-> user is payment.authorized
      // below (its payload has both customer_id AND token_id together).
      // token.confirmed just flips status once the token_id is already on file.
      case "token.confirmed": {
        const token = payload.token.entity;
        await db.query(
          `UPDATE users SET mandate_status = 'confirmed', autopay_enabled = 1, autopay_status = 'active',
                             pending_order_id = NULL, subscription_updated_at = NOW()
           WHERE razorpay_token_id = ?`,
          [token.id],
        );
        console.log(`token.confirmed for ${token.id}`);
        break;
      }

      case "token.rejected": {
        const token = payload.token.entity;
        await db.query(
          `UPDATE users SET mandate_status = 'rejected', autopay_status = 'failed'
           WHERE razorpay_token_id = ? OR mandate_status = 'pending'`,
          [token.id],
        );
        console.warn(
          `Mandate registration rejected: ${token.recurring_details?.failure_reason}`,
        );
        break;
      }

      case "token.cancelled": {
        const token = payload.token.entity;
        await db.query(
          `UPDATE users SET mandate_status = 'cancelled', autopay_enabled = 0, autopay_status = 'cancelled'
           WHERE razorpay_token_id = ?`,
          [token.id],
        );
        break;
      }

      case "token.paused": {
        const token = payload.token.entity;
        await db.query(
          `UPDATE users SET mandate_status = 'paused', autopay_status = 'paused'
           WHERE razorpay_token_id = ?`,
          [token.id],
        );
        break;
      }

      // ---- PAYMENT LIFECYCLE ----
      case "payment.authorized": {
        const p = payload.payment.entity;

        // If this is a mandate-registration payment (user still pending),
        // this is the reliable point to save token_id against the right
        // user — the payload has both customer_id and token_id together.
        if (p.customer_id && p.token_id) {
          await db.query(
            `UPDATE users SET razorpay_token_id = ?
             WHERE razorpay_customer_id = ? AND mandate_status = 'pending' AND razorpay_token_id IS NULL`,
            [p.token_id, p.customer_id],
          );
        }

        // Backstop: if for any reason auto-capture didn't fire, force it now.
        if (p.status === "authorized") {
          try {
            await razorpay.payments.capture(p.id, p.amount, p.currency);
            console.log(`Force-captured ${p.id} on payment.authorized`);
          } catch (captureErr) {
            console.error(
              `Force-capture failed for ${p.id}:`,
              captureErr.error?.description || captureErr.message,
            );
          }
        }
        break;
      }

      case "payment.captured":
      case "order.paid": {
        const p = payload.payment.entity;
        const [existing] = await db.query(
          `SELECT id FROM payments WHERE payment_id = ? AND payment_status = 'captured'`,
          [p.id],
        );
        if (!existing.length) {
          const [userRows] = await db.query(
            `SELECT id, plan_key, billing_cycle_months FROM users WHERE razorpay_customer_id = ?`,
            [p.customer_id],
          );
          if (userRows.length) {
            const user = userRows[0];
            const months = user.billing_cycle_months || 1;
            await db.query(
              `UPDATE users
               SET subscription_end = DATE_ADD(subscription_end, INTERVAL ? MONTH),
                   next_billing_date = DATE_ADD(next_billing_date, INTERVAL ? MONTH),
                   autopay_status = 'active', pending_order_id = NULL, subscription_updated_at = NOW()
               WHERE id = ?`,
              [months, months, user.id],
            );
            await upsertPayment({
              userId: user.id,
              paymentId: p.id,
              orderId: p.order_id,
              amount: p.amount / 100,
              status: "AUTO_RENEWED",
              paymentStatus: "captured",
              plan: user.plan_key,
              tokenId: p.token_id,
            });
          }
        }
        break;
      }

      case "payment.failed": {
        const p = payload.payment.entity;
        console.error("AUTOPAY CHARGE FAILED:", {
          paymentId: p.id,
          tokenId: p.token_id,
          errorCode: p.error_code,
          errorDescription: p.error_description,
          errorSource: p.error_source,
          errorStep: p.error_step,
          errorReason: p.error_reason,
        });

        await upsertPayment({
          paymentId: p.id,
          orderId: p.order_id,
          amount: p.amount / 100,
          status: "FAILED",
          paymentStatus: "failed",
          tokenId: p.token_id,
        });

        if (p.token_id) {
          await db.query(
            `UPDATE users SET autopay_status = 'failed', subscription_updated_at = NOW() WHERE razorpay_token_id = ?`,
            [p.token_id],
          );
        }
        break;
      }

      default:
        break;
    }

    return res.status(200).send("OK");
  } catch (err) {
    console.error("UPI AUTOPAY WEBHOOK ERROR:", err);
    return res.status(500).json({ message: "Webhook execution error" });
  }
};
