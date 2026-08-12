const Razorpay = require("razorpay");
const crypto = require("crypto");
const db = require("../../services/database");

const razorpay = new Razorpay({
  key_id: process.env.RZP_KEY,
  key_secret: process.env.RZP_SECRET,
});

// ============================================================
// RAZORPAY PLAN MAP
// ============================================================

const PLAN_MAP = {
  test_1w: "plan_T9s9nNCUQnk4nE",

  basic_1m: "plan_T8j2eKgSN4N4Gv",
  basic_6m: "plan_T8jAA7Rz2NDzp1",
  basic_12m: "plan_T8jAqrEDWvILf1",

  premium_1m: "plan_T8jEYwvMOiKIOq",
  premium_6m: "plan_T8jFQsyS9efsVG",
  premium_12m: "plan_T8jgGBoxjt0aqX",
};

// ============================================================
// PLAN INFORMATION
// ============================================================

const PLAN_INFO = {
  test_1w: {
    type: "basic",
    days: 7,
    months: 0,
  },

  basic_1m: {
    type: "basic",
    days: 0,
    months: 1,
  },

  basic_6m: {
    type: "basic",
    days: 0,
    months: 6,
  },

  basic_12m: {
    type: "basic",
    days: 0,
    months: 12,
  },

  premium_1m: {
    type: "premium",
    days: 0,
    months: 1,
  },

  premium_6m: {
    type: "premium",
    days: 0,
    months: 6,
  },

  premium_12m: {
    type: "premium",
    days: 0,
    months: 12,
  },
};

// ============================================================
// HELPERS
// ============================================================

function getPlanInfo(plan) {
  return PLAN_INFO[plan] || null;
}

function getSubscriptionType(plan) {
  return plan?.includes("premium") ? "premium" : "basic";
}

function getBillingMonths(plan) {
  const info = getPlanInfo(plan);

  if (!info) {
    return 1;
  }

  return info.months;
}

function isWeeklyPlan(plan) {
  return plan === "test_1w";
}

// ============================================================
// PAYMENT UPSERT
// ============================================================

async function upsertPayment({
  userId = null,
  paymentId,
  orderId = null,
  amount = null,
  status,
  paymentStatus,
  plan = null,
  subscriptionId = null,
  paymentMode = "AUTO_RENEW",
}) {
  if (!paymentId) {
    return;
  }

  const [existingRows] = await db.query(
    `
    SELECT id
    FROM payments
    WHERE payment_id = ?
    ORDER BY id DESC
    LIMIT 1
    `,
    [paymentId],
  );

  if (existingRows.length > 0) {
    await db.query(
      `
      UPDATE payments
      SET
        status = ?,
        payment_status = ?,
        order_id = COALESCE(?, order_id),
        amount = COALESCE(?, amount),
        user_id = COALESCE(?, user_id),
        plan = COALESCE(?, plan),
        subscription_id = COALESCE(?, subscription_id),
        payment_mode = COALESCE(?, payment_mode)
      WHERE id = ?
      `,
      [
        status,
        paymentStatus,
        orderId,
        amount,
        userId,
        plan,
        subscriptionId,
        paymentMode,
        existingRows[0].id,
      ],
    );

    return;
  }

  await db.query(
    `
    INSERT INTO payments
      (
        user_id,
        payment_id,
        order_id,
        amount,
        currency,
        status,
        payment_status,
        plan,
        subscription_id,
        payment_mode
      )
    VALUES
      (?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?)
    `,
    [
      userId,
      paymentId,
      orderId,
      amount,
      status,
      paymentStatus,
      plan,
      subscriptionId,
      paymentMode,
    ],
  );
}

// ============================================================
// FIND USER BY SUBSCRIPTION
// ============================================================

async function findUserBySubscription(subscriptionId) {
  const [rows] = await db.query(
    `
    SELECT
      id,
      subscription,
      subscription_start,
      subscription_end,
      razorpay_subscription_id,
      autopay_enabled,
      autopay_status,
      next_billing_date,
      billing_cycle_months
    FROM users
    WHERE razorpay_subscription_id = ?
    LIMIT 1
    `,
    [subscriptionId],
  );

  return rows.length ? rows[0] : null;
}

// ============================================================
// EXTEND SUBSCRIPTION
//
// IMPORTANT:
// This is the ONLY function that extends subscription_end.
// It must only be called after a confirmed successful payment.
// ============================================================

async function grantRenewal({
  userId,
  paymentId,
  subscriptionId,
  amount,
  plan,
}) {
  if (!userId || !paymentId || !subscriptionId) {
    return {
      success: false,
      reason: "Missing renewal information",
    };
  }

  // ----------------------------------------------------------
  // IDEMPOTENCY CHECK
  //
  // If this payment has already granted a renewal,
  // NEVER extend the user again.
  // ----------------------------------------------------------

  const [alreadyRenewed] = await db.query(
    `
    SELECT id
    FROM payments
    WHERE payment_id = ?
      AND status IN ('SUCCESS', 'AUTO_RENEWED')
      AND payment_status = 'captured'
    LIMIT 1
    `,
    [paymentId],
  );

  if (alreadyRenewed.length > 0) {
    console.log(`RENEWAL SKIPPED: payment ${paymentId} already processed`);

    return {
      success: true,
      alreadyProcessed: true,
    };
  }

  // ----------------------------------------------------------
  // GET CURRENT USER STATE
  // ----------------------------------------------------------

  const [userRows] = await db.query(
    `
    SELECT
      id,
      subscription_end,
      next_billing_date,
      billing_cycle_months,
      subscription,
      autopay_enabled,
      autopay_status,
      razorpay_subscription_id
    FROM users
    WHERE id = ?
    LIMIT 1
    `,
    [userId],
  );

  if (!userRows.length) {
    throw new Error(`User ${userId} not found`);
  }

  const user = userRows[0];

  // ----------------------------------------------------------
  // DETERMINE BILLING PERIOD
  // ----------------------------------------------------------

  const weekly = plan === "test_1w" || Number(user.billing_cycle_months) === 0;

  let updateResult;

  if (weekly) {
    updateResult = await db.query(
      `
      UPDATE users
      SET
        subscription_end =
          DATE_ADD(
            GREATEST(
              COALESCE(subscription_end, NOW()),
              NOW()
            ),
            INTERVAL 7 DAY
          ),

        next_billing_date =
          DATE_ADD(
            GREATEST(
              COALESCE(next_billing_date, NOW()),
              NOW()
            ),
            INTERVAL 7 DAY
          ),

        autopay_enabled = 1,
        autopay_status = 'active',
        subscription_updated_at = NOW()
      WHERE id = ?
      `,
      [userId],
    );
  } else {
    const months =
      Number(user.billing_cycle_months) > 0
        ? Number(user.billing_cycle_months)
        : getBillingMonths(plan);

    updateResult = await db.query(
      `
      UPDATE users
      SET
        subscription_end =
          DATE_ADD(
            GREATEST(
              COALESCE(subscription_end, NOW()),
              NOW()
            ),
            INTERVAL ? MONTH
          ),

        next_billing_date =
          DATE_ADD(
            GREATEST(
              COALESCE(next_billing_date, NOW()),
              NOW()
            ),
            INTERVAL ? MONTH
          ),

        autopay_enabled = 1,
        autopay_status = 'active',
        subscription_updated_at = NOW()
      WHERE id = ?
      `,
      [months, months, userId],
    );
  }

  console.log(`SUBSCRIPTION RENEWED: user=${userId}, payment=${paymentId}`);

  // ----------------------------------------------------------
  // RECORD SUCCESSFUL RENEWAL
  // ----------------------------------------------------------

  await upsertPayment({
    userId,
    paymentId,
    amount,
    status: "AUTO_RENEWED",
    paymentStatus: "captured",
    plan: plan || user.subscription,
    subscriptionId,
    paymentMode: "AUTO_RENEW",
  });

  return {
    success: true,
    alreadyProcessed: false,
    affectedRows: updateResult[0]?.affectedRows || 0,
  };
}

// ============================================================
// CREATE SUBSCRIPTION
// ============================================================

exports.createSubscription = async (req, res) => {
  try {
    const { plan } = req.body;

    if (!plan || !PLAN_MAP[plan]) {
      return res.status(400).json({
        success: false,
        message: "Valid plan is required",
      });
    }

    const razorpayPlanId = PLAN_MAP[plan];

    let totalCount = 12;

    if (plan === "test_1w") {
      totalCount = 10;
    } else if (plan.includes("1m")) {
      totalCount = 12;
    } else if (plan.includes("6m")) {
      totalCount = 2;
    } else if (plan.includes("12m")) {
      totalCount = 1;
    }

    const subscription = await razorpay.subscriptions.create({
      plan_id: razorpayPlanId,
      customer_notify: 1,
      total_count: totalCount,
    });

    console.log("RAZORPAY SUBSCRIPTION CREATED:", subscription.id);

    return res.json({
      success: true,
      subscriptionId: subscription.id,
      key: process.env.RZP_KEY,
    });
  } catch (err) {
    console.error("CREATE SUBSCRIPTION ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Subscription creation failed",
      error:
        err?.error?.description || err?.message || "Unknown Razorpay error",
    });
  }
};

// ============================================================
// VERIFY INITIAL SUBSCRIPTION
// ============================================================

exports.verifySubscription = async (req, res) => {
  try {
    const {
      userId,
      payment_id,
      subscription_id,
      plan,
      type,
      amount,
      razorpay_signature,
    } = req.body;

    if (
      !payment_id ||
      !subscription_id ||
      !razorpay_signature ||
      !userId ||
      !plan
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required verification data",
      });
    }

    if (!PLAN_MAP[plan]) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan",
      });
    }

    // ----------------------------------------------------------
    // VERIFY CHECKOUT SIGNATURE
    // ----------------------------------------------------------

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RZP_SECRET)
      .update(`${payment_id}|${subscription_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      console.error("SUBSCRIPTION SIGNATURE MISMATCH");

      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // ----------------------------------------------------------
    // FETCH PAYMENT FROM RAZORPAY
    // ----------------------------------------------------------

    const paymentDetails = await razorpay.payments.fetch(payment_id);

    console.log("INITIAL PAYMENT STATUS:", paymentDetails.status);

    /*
     * For the initial Subscription authentication,
     * Razorpay may expose the authentication transaction
     * differently from a normal payment.
     *
     * We accept captured/authorized here because this is
     * the initial authentication transaction.
     *
     * Renewal payments are NOT handled this way.
     * Renewals require payment.captured.
     */

    if (
      paymentDetails.status !== "captured" &&
      paymentDetails.status !== "authorized"
    ) {
      return res.status(400).json({
        success: false,
        message: "Initial payment is not in a valid state",
      });
    }

    const planInfo = getPlanInfo(plan);

    const subscriptionType =
      type || planInfo?.type || getSubscriptionType(plan);

    // ----------------------------------------------------------
    // ACTIVATE USER SUBSCRIPTION
    // ----------------------------------------------------------

    if (isWeeklyPlan(plan)) {
      await db.query(
        `
        UPDATE users
        SET
          subscription = ?,
          subscription_start = NOW(),
          subscription_end =
            DATE_ADD(NOW(), INTERVAL 7 DAY),
          razorpay_subscription_id = ?,
          autopay_enabled = 1,
          autopay_status = 'active',
          billing_cycle_months = 0,
          next_billing_date =
            DATE_ADD(NOW(), INTERVAL 7 DAY),
          subscription_updated_at = NOW()
        WHERE id = ?
        `,
        [subscriptionType, subscription_id, userId],
      );
    } else {
      const months = planInfo?.months || 1;

      await db.query(
        `
        UPDATE users
        SET
          subscription = ?,
          subscription_start = NOW(),
          subscription_end =
            DATE_ADD(NOW(), INTERVAL ? MONTH),
          razorpay_subscription_id = ?,
          autopay_enabled = 1,
          autopay_status = 'active',
          billing_cycle_months = ?,
          next_billing_date =
            DATE_ADD(NOW(), INTERVAL ? MONTH),
          subscription_updated_at = NOW()
        WHERE id = ?
        `,
        [subscriptionType, months, subscription_id, months, months, userId],
      );
    }

    // ----------------------------------------------------------
    // RECORD INITIAL PAYMENT
    // ----------------------------------------------------------

    await upsertPayment({
      userId,
      paymentId: payment_id,
      amount: amount || paymentDetails.amount / 100,
      status: "SUCCESS",
      paymentStatus: paymentDetails.status,
      plan,
      subscriptionId: subscription_id,
      paymentMode: "SUBSCRIPTION_AUTH",
    });

    return res.json({
      success: true,
      message: "Subscription verified and activated successfully",
    });
  } catch (err) {
    console.error("VERIFY SUBSCRIPTION ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Subscription verification failed",
      error: err?.error?.description || err?.message || "Unknown error",
    });
  }
};

// ============================================================
// CANCEL SUBSCRIPTION
// ============================================================

exports.cancelSubscription = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    const [rows] = await db.query(
      `
      SELECT
        razorpay_subscription_id,
        subscription_end
      FROM users
      WHERE id = ?
      LIMIT 1
      `,
      [userId],
    );

    if (!rows.length || !rows[0].razorpay_subscription_id) {
      return res.status(400).json({
        success: false,
        message: "No active subscription found for user",
      });
    }

    const subscriptionId = rows[0].razorpay_subscription_id;

    // ----------------------------------------------------------
    // CANCEL FUTURE RENEWALS
    //
    // false = cancel at end of current billing cycle
    // ----------------------------------------------------------

    await razorpay.subscriptions.cancel(subscriptionId, false);

    await db.query(
      `
      UPDATE users
      SET
        autopay_enabled = 0,
        autopay_status = 'cancelled',
        subscription_updated_at = NOW()
      WHERE id = ?
      `,
      [userId],
    );

    return res.json({
      success: true,
      message: "Auto renewal cancelled successfully",
      subscriptionEnd: rows[0].subscription_end,
    });
  } catch (err) {
    console.error("CANCEL SUBSCRIPTION ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Cancel subscription failed",
      error: err?.error?.description || err?.message || "Unknown error",
    });
  }
};

// ============================================================
// WEBHOOK HANDLER
// ============================================================

exports.handleWebhook = async (req, res) => {
  try {
    const razorpaySignature = req.headers["x-razorpay-signature"];

    if (!req.rawBody) {
      console.error("WEBHOOK ERROR: raw body missing");

      return res.status(400).json({
        message: "Raw body missing",
      });
    }

    if (!razorpaySignature) {
      console.error("WEBHOOK ERROR: signature missing");

      return res.status(400).json({
        message: "Webhook signature missing",
      });
    }

    // ----------------------------------------------------------
    // VERIFY WEBHOOK SIGNATURE
    // ----------------------------------------------------------

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RZP_WEBHOOK_SECRET)
      .update(req.rawBody)
      .digest("hex");

    if (
      !crypto.timingSafeEqual(
        Buffer.from(razorpaySignature, "utf8"),
        Buffer.from(generatedSignature, "utf8"),
      ) &&
      razorpaySignature !== generatedSignature
    ) {
      console.error("WEBHOOK ERROR: Signature mismatch");

      return res.status(400).json({
        message: "Invalid webhook signature",
      });
    }

    const { event, payload } = req.body;

    console.log(`RAZORPAY WEBHOOK RECEIVED: ${event}`);

    // ==========================================================
    // SUBSCRIPTION ACTIVATED
    // ==========================================================

    if (event === "subscription.activated") {
      const subEntity = payload?.subscription?.entity;

      if (!subEntity?.id) {
        return res.status(200).send("OK");
      }

      await db.query(
        `
        UPDATE users
        SET
          autopay_enabled = 1,
          autopay_status = 'active',
          subscription_updated_at = NOW()
        WHERE razorpay_subscription_id = ?
        `,
        [subEntity.id],
      );

      return res.status(200).send("OK");
    }

    // ==========================================================
    // SUBSCRIPTION AUTHENTICATED
    // ==========================================================

    if (event === "subscription.authenticated") {
      const subEntity = payload?.subscription?.entity;

      if (!subEntity?.id) {
        return res.status(200).send("OK");
      }

      await db.query(
        `
        UPDATE users
        SET
          autopay_status = 'authenticated',
          subscription_updated_at = NOW()
        WHERE razorpay_subscription_id = ?
        `,
        [subEntity.id],
      );

      return res.status(200).send("OK");
    }

    // ==========================================================
    // SUBSCRIPTION CHARGED
    //
    // IMPORTANT:
    //
    // DO NOT EXTEND THE USER HERE.
    //
    // We only record the payment attempt.
    //
    // Actual renewal happens ONLY from:
    //
    // payment.captured
    //
    // or invoice.paid.
    // ==========================================================

    if (event === "subscription.charged") {
      const subEntity = payload?.subscription?.entity;

      const paymentEntity = payload?.payment?.entity;

      if (!subEntity?.id || !paymentEntity?.id) {
        return res.status(200).send("OK");
      }

      const user = await findUserBySubscription(subEntity.id);

      if (!user) {
        console.error(`USER NOT FOUND FOR SUBSCRIPTION ${subEntity.id}`);

        return res.status(200).send("OK");
      }

      const paymentStatus = paymentEntity.status || "unknown";

      console.log(
        `SUBSCRIPTION CHARGED: payment=${paymentEntity.id}, status=${paymentStatus}`,
      );

      // --------------------------------------------------------
      // RECORD ONLY.
      //
      // NEVER EXTEND SUBSCRIPTION HERE.
      // --------------------------------------------------------

      await upsertPayment({
        userId: user.id,
        paymentId: paymentEntity.id,
        orderId: paymentEntity.order_id || null,
        amount: paymentEntity.amount ? paymentEntity.amount / 100 : null,
        status:
          paymentStatus === "captured"
            ? "CHARGE_PENDING_CONFIRMATION"
            : "CHARGE_ATTEMPTED",
        paymentStatus,
        plan: user.subscription,
        subscriptionId: subEntity.id,
        paymentMode: "AUTO_RENEW",
      });

      return res.status(200).send("OK");
    }

    // ==========================================================
    // PAYMENT CAPTURED
    //
    // THIS IS THE PRIMARY RENEWAL GATE.
    //
    // Only here do we extend subscription_end.
    // ==========================================================

    if (event === "payment.captured") {
      const paymentEntity = payload?.payment?.entity;

      if (!paymentEntity?.id) {
        return res.status(200).send("OK");
      }

      const paymentId = paymentEntity.id;

      console.log(`PAYMENT CAPTURED: ${paymentId}`);

      // --------------------------------------------------------
      // First try to find the subscription ID from our DB.
      //
      // This is important because payment.captured payloads
      // do not always give us everything needed to identify
      // our user directly.
      // --------------------------------------------------------

      const [paymentRows] = await db.query(
        `
          SELECT
            id,
            user_id,
            plan,
            subscription_id,
            payment_status,
            status
          FROM payments
          WHERE payment_id = ?
          ORDER BY id DESC
          LIMIT 1
          `,
        [paymentId],
      );

      let userId = null;
      let subscriptionId = null;
      let plan = null;

      if (paymentRows.length) {
        userId = paymentRows[0].user_id;

        subscriptionId = paymentRows[0].subscription_id;

        plan = paymentRows[0].plan;
      }

      // --------------------------------------------------------
      // If payment.captured arrives before subscription.charged,
      // try invoice/subscription relationship if available.
      // --------------------------------------------------------

      if (!subscriptionId && paymentEntity.invoice_id) {
        try {
          const invoice = await razorpay.invoices.fetch(
            paymentEntity.invoice_id,
          );

          subscriptionId =
            invoice.subscription_id || invoice.subscription || null;
        } catch (invoiceError) {
          console.error(
            "INVOICE LOOKUP ERROR:",
            invoiceError?.message || invoiceError,
          );
        }
      }

      // --------------------------------------------------------
      // Find user by subscription
      // --------------------------------------------------------

      let user = null;

      if (subscriptionId) {
        user = await findUserBySubscription(subscriptionId);
      }

      // If user wasn't found by subscription,
      // use the user stored against the payment.
      if (!user && userId) {
        const [userRows] = await db.query(
          `
            SELECT
              id,
              subscription,
              subscription_end,
              next_billing_date,
              billing_cycle_months,
              autopay_enabled,
              autopay_status,
              razorpay_subscription_id
            FROM users
            WHERE id = ?
            LIMIT 1
            `,
          [userId],
        );

        if (userRows.length) {
          user = userRows[0];

          subscriptionId = subscriptionId || user.razorpay_subscription_id;
        }
      }

      if (!user) {
        console.error(`PAYMENT CAPTURED BUT USER NOT FOUND: ${paymentId}`);

        // Still record the captured payment.
        await upsertPayment({
          paymentId,
          orderId: paymentEntity.order_id || null,
          amount: paymentEntity.amount / 100,
          status: "SUCCESS",
          paymentStatus: "captured",
          plan,
          subscriptionId,
          paymentMode: "AUTO_RENEW",
        });

        return res.status(200).send("OK");
      }

      // --------------------------------------------------------
      // Determine plan if missing.
      // --------------------------------------------------------

      plan =
        plan ||
        (user.billing_cycle_months === 0
          ? "test_1w"
          : user.subscription === "premium"
            ? "premium_1m"
            : "basic_1m");

      // --------------------------------------------------------
      // FINAL SAFETY CHECK
      //
      // Razorpay payload MUST say captured.
      // --------------------------------------------------------

      if (paymentEntity.status !== "captured") {
        console.log(
          `PAYMENT NOT CAPTURED - NO RENEWAL: ${paymentId}, status=${paymentEntity.status}`,
        );

        await upsertPayment({
          userId: user.id,
          paymentId,
          orderId: paymentEntity.order_id || null,
          amount: paymentEntity.amount / 100,
          status: "NOT_CAPTURED",
          paymentStatus: paymentEntity.status || "unknown",
          plan,
          subscriptionId,
          paymentMode: "AUTO_RENEW",
        });

        return res.status(200).send("OK");
      }

      // --------------------------------------------------------
      // GRANT RENEWAL
      //
      // This is the ONLY point where automatic renewal
      // changes subscription_end.
      // --------------------------------------------------------

      await grantRenewal({
        userId: user.id,
        paymentId,
        subscriptionId,
        amount: paymentEntity.amount / 100,
        plan,
      });

      return res.status(200).send("OK");
    }

    // ==========================================================
    // INVOICE PAID
    //
    // Secondary success confirmation for Razorpay
    // Subscription billing.
    //
    // Idempotency inside grantRenewal() prevents double
    // extension if payment.captured has already processed
    // the same payment.
    // ==========================================================

    if (event === "invoice.paid") {
      const invoiceEntity = payload?.invoice?.entity;

      if (!invoiceEntity) {
        return res.status(200).send("OK");
      }

      const subscriptionId =
        invoiceEntity.subscription_id || invoiceEntity.subscription || null;

      const paymentId =
        invoiceEntity.payment_id || invoiceEntity.payment?.id || null;

      if (!subscriptionId || !paymentId) {
        console.log("INVOICE PAID: subscription/payment ID missing");

        return res.status(200).send("OK");
      }

      const user = await findUserBySubscription(subscriptionId);

      if (!user) {
        return res.status(200).send("OK");
      }

      // --------------------------------------------------------
      // IMPORTANT:
      //
      // invoice.paid itself is a successful subscription charge,
      // but we still prefer the payment entity's captured state
      // where available.
      // --------------------------------------------------------

      let paymentStatus = "captured";

      try {
        const payment = await razorpay.payments.fetch(paymentId);

        paymentStatus = payment.status;
      } catch (paymentError) {
        console.error(
          "INVOICE PAYMENT FETCH ERROR:",
          paymentError?.message || paymentError,
        );

        return res.status(200).send("OK");
      }

      if (paymentStatus !== "captured") {
        console.log(`INVOICE PAID BUT PAYMENT NOT CAPTURED: ${paymentId}`);

        return res.status(200).send("OK");
      }

      const plan =
        user.billing_cycle_months === 0
          ? "test_1w"
          : user.subscription === "premium"
            ? "premium_1m"
            : "basic_1m";

      await grantRenewal({
        userId: user.id,
        paymentId,
        subscriptionId,
        amount: invoiceEntity.amount ? invoiceEntity.amount / 100 : null,
        plan,
      });

      return res.status(200).send("OK");
    }

    // ==========================================================
    // PAYMENT FAILED
    //
    // IMPORTANT:
    //
    // DO NOT EXTEND SUBSCRIPTION.
    // ==========================================================

    if (event === "payment.failed") {
      const paymentEntity = payload?.payment?.entity;

      if (!paymentEntity?.id) {
        return res.status(200).send("OK");
      }

      const paymentId = paymentEntity.id;

      // Try to retrieve subscription ID from our payment record.
      const [paymentRows] = await db.query(
        `
          SELECT
            user_id,
            plan,
            subscription_id
          FROM payments
          WHERE payment_id = ?
          ORDER BY id DESC
          LIMIT 1
          `,
        [paymentId],
      );

      let userId = paymentRows.length ? paymentRows[0].user_id : null;

      let subscriptionId = paymentRows.length
        ? paymentRows[0].subscription_id
        : null;

      const plan = paymentRows.length ? paymentRows[0].plan : null;

      // Some payloads can provide subscription_id.
      subscriptionId = subscriptionId || paymentEntity.subscription_id || null;

      console.log(
        `PAYMENT FAILED: ${paymentId}, subscription=${subscriptionId}`,
      );

      await upsertPayment({
        userId,
        paymentId,
        orderId: paymentEntity.order_id || null,
        amount: paymentEntity.amount ? paymentEntity.amount / 100 : null,
        status: "FAILED",
        paymentStatus: "failed",
        plan,
        subscriptionId,
        paymentMode: "AUTO_RENEW",
      });

      if (subscriptionId) {
        await db.query(
          `
          UPDATE users
          SET
            autopay_status = 'failed',
            subscription_updated_at = NOW()
          WHERE razorpay_subscription_id = ?
          `,
          [subscriptionId],
        );
      }

      // --------------------------------------------------------
      // VERY IMPORTANT:
      //
      // We intentionally DO NOT modify:
      //
      // subscription_end
      // next_billing_date
      //
      // because payment failed.
      // --------------------------------------------------------

      return res.status(200).send("OK");
    }

    // ==========================================================
    // SUBSCRIPTION PENDING
    // ==========================================================

    if (event === "subscription.pending") {
      const subEntity = payload?.subscription?.entity;

      if (subEntity?.id) {
        await db.query(
          `
          UPDATE users
          SET
            autopay_status = 'pending',
            subscription_updated_at = NOW()
          WHERE razorpay_subscription_id = ?
          `,
          [subEntity.id],
        );
      }

      return res.status(200).send("OK");
    }

    // ==========================================================
    // SUBSCRIPTION HALTED
    // ==========================================================

    if (event === "subscription.halted") {
      const subEntity = payload?.subscription?.entity;

      if (subEntity?.id) {
        await db.query(
          `
          UPDATE users
          SET
            autopay_status = 'halted',
            subscription_updated_at = NOW()
          WHERE razorpay_subscription_id = ?
          `,
          [subEntity.id],
        );
      }

      return res.status(200).send("OK");
    }

    // ==========================================================
    // SUBSCRIPTION CANCELLED
    // ==========================================================

    if (event === "subscription.cancelled") {
      const subEntity = payload?.subscription?.entity;

      if (subEntity?.id) {
        await db.query(
          `
          UPDATE users
          SET
            autopay_enabled = 0,
            autopay_status = 'cancelled',
            subscription_updated_at = NOW()
          WHERE razorpay_subscription_id = ?
          `,
          [subEntity.id],
        );
      }

      return res.status(200).send("OK");
    }

    // ==========================================================
    // SUBSCRIPTION COMPLETED
    // ==========================================================

    if (event === "subscription.completed") {
      const subEntity = payload?.subscription?.entity;

      if (subEntity?.id) {
        await db.query(
          `
          UPDATE users
          SET
            autopay_enabled = 0,
            autopay_status = 'completed',
            subscription_updated_at = NOW()
          WHERE razorpay_subscription_id = ?
          `,
          [subEntity.id],
        );
      }

      return res.status(200).send("OK");
    }

    // ==========================================================
    // DEFAULT
    // ==========================================================

    console.log(`RAZORPAY WEBHOOK IGNORED: ${event}`);

    return res.status(200).send("OK");
  } catch (err) {
    console.error("WEBHOOK ERROR:", err);

    /*
     * Return 500 so Razorpay can retry the webhook.
     * This is preferable to acknowledging a webhook that
     * our application failed to process.
     */

    return res.status(500).json({
      message: "Webhook execution error",
    });
  }
};
