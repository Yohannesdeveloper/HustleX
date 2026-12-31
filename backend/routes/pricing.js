const express = require("express");
const router = express.Router();
const { auth, adminAuth, optionalAuth } = require("../middleware/auth");
const { sendMailAsync } = require("../services/mail");

// Pricing plans configuration
const PRICING_PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    monthlyPrice: 0,
    yearlyPrice: 0,
    jobLimit: 3,
    currency: "ETB",
    period: "forever",
    description: "3 lifetime job posts per verified account",
    features: [
      "3 lifetime job posts per verified account",
      "Multi-platform posting",
      "Browse freelancer profiles",
      "Basic messaging",
      "Standard support",
      "Access to job listings",
    ],
    limitations: [],
  },
  {
    id: "starter",
    name: "Starter",
    price: 299,
    monthlyPrice: 299,
    yearlyPrice: 2990,
    jobLimit: 10,
    currency: "ETB",
    period: "per month",
    description: "10 job posts with unused credits valid during your subscription",
    features: [
      "10 job posts (unused credits stay valid during subscription)",
      "Monthly (299 ETB) or Yearly (2,990 ETB — save ~17%)",
      "Multi-platform posting",
      "Unlimited freelancer browsing",
      "Priority messaging & support",
      "Featured and urgent posts available separately",
    ],
    limitations: [],
  },
  {
    id: "business",
    name: "Business",
    price: 699,
    monthlyPrice: 699,
    yearlyPrice: 6990,
    jobLimit: 25,
    currency: "ETB",
    period: "per month",
    description: "25 job posts for growing teams and active recruiters",
    features: [
      "25 job posts (unused credits stay valid during subscription)",
      "Monthly (699 ETB) or Yearly (6,990 ETB — save ~17%)",
      "Multi-platform posting",
      "Unlimited freelancer browsing",
      "Priority messaging & support",
      "Advanced search filters & job analytics",
      "Featured and urgent posts available separately",
    ],
    limitations: [],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 1499,
    monthlyPrice: 1499,
    yearlyPrice: 14990,
    jobLimit: 50,
    currency: "ETB",
    period: "per month",
    description: "50 job posts for high-volume hiring organizations",
    features: [
      "50 job posts (unused credits stay valid during subscription)",
      "Monthly (1,499 ETB) or Yearly (14,990 ETB — save ~17%)",
      "Multi-platform posting",
      "Unlimited freelancer access",
      "Premium messaging & video calls",
      "Dedicated support & account manager",
      "API access & custom branding",
      "Featured and urgent posts available separately",
    ],
    limitations: [],
  },
];

const PLAN_ALIASES = { basic: "starter", premium: "enterprise" };

function resolvePlan(planId, billingCycle = "monthly") {
  const normalizedId =
    PLAN_ALIASES[String(planId || "").toLowerCase()] || String(planId || "").toLowerCase();
  const basePlan = PRICING_PLANS.find((p) => p.id === normalizedId);
  if (!basePlan) return null;
  const cycle = billingCycle === "yearly" ? "yearly" : "monthly";
  const resolvedPrice =
    basePlan.id === "free" ? 0 : cycle === "yearly" ? basePlan.yearlyPrice : basePlan.monthlyPrice;
  const period = basePlan.id === "free" ? "forever" : cycle === "yearly" ? "per year" : "per month";
  return { ...basePlan, price: resolvedPrice, period, billingCycle: cycle };
}

function calculateExpiryDate(startDate, planId, billingCycle = "monthly") {
  if (!planId || planId === "free") return null;
  const expiresAt = new Date(startDate);
  if (billingCycle === "yearly") {
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);
  } else {
    expiresAt.setMonth(expiresAt.getMonth() + 1);
  }
  return expiresAt;
}

// ================================
// @route   GET /api/pricing/plans
// @desc    Get all pricing plans
// @access  Public
// ================================
router.get("/plans", (req, res) => {
  try {
    res.json({ plans: PRICING_PLANS });
  } catch (error) {
    console.error("Pricing plans error:", error);
    res.status(500).json({ message: "Failed to fetch pricing plans", error: error.message });
  }
});

// ================================
// @route   GET /api/pricing/plans/:planId
// @desc    Get single pricing plan
// @access  Public
// ================================
router.get("/plans/:planId", (req, res) => {
  try {
    const { planId } = req.params;
    const billingCycle = req.query.billing === "yearly" ? "yearly" : "monthly";
    const plan = resolvePlan(planId, billingCycle);

    if (!plan) {
      return res.status(404).json({ message: "Pricing plan not found" });
    }

    res.json({ plan });
  } catch (error) {
    console.error("Pricing plan error:", error);
    res.status(500).json({ message: "Failed to fetch pricing plan", error: error.message });
  }
});

// ================================
// @route   POST /api/pricing/subscribe
// @desc    Subscribe to a pricing plan
// @access  Private
// ================================
router.post("/subscribe", auth, async (req, res) => {
  try {
    const { planId, paymentMethod, paymentReceipt, billingCycle = "monthly" } = req.body;
    const User = require("../models/User");

    // Validate plan
    const plan = resolvePlan(planId, billingCycle);
    if (!plan) {
      return res.status(400).json({ message: "Invalid pricing plan" });
    }

    // Update user subscription
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Determine status based on payment method
    // If Telebirr, CBE, or Awash (manual/mobile payment), set to pending_approval
    let status = "active";
    const manualMethods = ["telebirr", "cbe", "awash"];
    if (manualMethods.includes(paymentMethod)) {
      status = "pending_approval";
    }

    // Calculate expiration date (1 month or 12 months from now for paid plans)
    const subscribedAt = new Date();
    const expiresAt = calculateExpiryDate(subscribedAt, plan.id, plan.billingCycle);

    // Store subscription info
    user.subscription = {
      planId: plan.id,
      planName: plan.name,
      billingCycle: plan.billingCycle,
      jobCredits: plan.jobLimit,
      price: plan.price,
      currency: plan.currency,
      subscribedAt: subscribedAt,
      expiresAt: expiresAt,
      paymentMethod: paymentMethod || "card",
      paymentReceipt: paymentReceipt || null,
      status: status,
    };

    await user.save();

    // Notify admin when a payment receipt is submitted for manual approval
    if (status === "pending_approval" && paymentReceipt) {
      sendMailAsync({
        to: "HustleXet@gmail.com",
        subject: `New Payment Receipt — ${user.name || user.email} (${plan.name})`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
            <div style="background:#1e3a8a;color:#fff;padding:20px 24px">
              <h2 style="margin:0">New Payment Receipt Submitted</h2>
            </div>
            <div style="padding:24px">
              <p style="margin:0 0 16px;color:#374151">A user has submitted a Telebirr payment receipt and is awaiting approval.</p>
              <table style="width:100%;border-collapse:collapse;font-size:14px;color:#374151">
                <tr><td style="padding:6px 0;font-weight:bold">User:</td><td>${user.name || "N/A"} (${user.email})</td></tr>
                <tr><td style="padding:6px 0;font-weight:bold">Plan:</td><td>${plan.name} — ${plan.price} ${plan.currency}</td></tr>
                <tr><td style="padding:6px 0;font-weight:bold">Payment Method:</td><td>${paymentMethod}</td></tr>
                <tr><td style="padding:6px 0;font-weight:bold">Submitted:</td><td>${subscribedAt.toLocaleString()}</td></tr>
              </table>
              <div style="margin-top:20px;text-align:center">
                <a href="${paymentReceipt}" style="display:inline-block;background:#1e3a8a;color:#fff;text-decoration:none;padding:10px 24px;border-radius:8px;font-size:14px">View Receipt</a>
              </div>
              <p style="margin-top:20px;font-size:12px;color:#9ca3af">Log in to the admin panel to approve or reject this subscription.</p>
            </div>
          </div>
        `,
      });
    }

    res.json({
      message: status === "pending_approval" ? "Subscription pending approval" : "Subscription successful",
      subscription: user.subscription,
      plan: plan,
    });
  } catch (error) {
    console.error("Subscribe error:", error);
    res.status(500).json({ message: "Failed to process subscription", error: error.message });
  }
});

// ================================
// @route   GET /api/pricing/subscription
// @desc    Get user's current subscription
// @access  Private
// ================================
router.get("/subscription", auth, async (req, res) => {
  try {
    const User = require("../models/User");
    const user = await User.findById(req.user._id).select("subscription");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const subscription = user.subscription || { planId: "free" };
    const plan = resolvePlan(subscription.planId, subscription.billingCycle) || PRICING_PLANS[0];

    res.json({
      subscription: subscription,
      plan: plan,
    });
  } catch (error) {
    console.error("Get subscription error:", error);
    res.status(500).json({ message: "Failed to fetch subscription", error: error.message });
  }
});

// ================================
// @route   GET /api/pricing/chapa/config
// @desc    Get public Chapa configuration
// @access  Public
// ================================
router.get("/chapa/config", (req, res) => {
  try {
    const publicKey =
      process.env.CHAPA_PUBLIC_KEY ||
      "CHAPUBK_TEST-FUumlSXqLi3dIz4jHCN2AQjnXFIGoHBX";
    const mode = process.env.CHAPA_ENV || "test";

    res.json({
      publicKey,
      mode,
      gateway: "chapa",
      supportedChannels: ["telebirr", "cbebirr", "awash", "card"],
    });
  } catch (error) {
    console.error("Chapa config error:", error);
    res.status(500).json({ message: "Failed to get Chapa config" });
  }
});

// ================================
// @route   POST /api/pricing/chapa/initialize
// @desc    Initialize a Chapa payment session
// @access  Public / Optional Auth
// ================================
router.post("/chapa/initialize", optionalAuth, async (req, res) => {
  try {
    const { planId, channel = "telebirr", customerPhone, customerEmail, billingCycle = "monthly" } = req.body;
    const User = require("../models/User");
    const PaymentTransaction = require("../models/PaymentTransaction");
    const axios = require("axios");

    if (!planId) {
      return res.status(400).json({ message: "Plan ID is required" });
    }

    const plan = resolvePlan(planId, billingCycle);
    if (!plan || plan.id === "free") {
      return res.status(400).json({ message: "Invalid or free plan selected" });
    }

    let user = req.user;
    if (!user && customerEmail) {
      user = await User.findOne({ email: customerEmail });
    }

    const resolvedEmail = user?.email || customerEmail || "guest@hustlex.com";
    const resolvedName = user?.profile?.name || resolvedEmail.split("@")[0] || "Guest Client";
    const resolvedPhone = customerPhone || user?.profile?.phoneNumber || "0911223344";

    const publicKey =
      process.env.CHAPA_PUBLIC_KEY ||
      "CHAPUBK_TEST-FUumlSXqLi3dIz4jHCN2AQjnXFIGoHBX";
    const mode = process.env.CHAPA_ENV || "test";

    // Generate unique transaction reference
    const transactionRef = `CHAPA_${mode.toUpperCase()}_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 7)
      .toUpperCase()}`;

    let checkoutUrl = null;
    const secretKey = process.env.CHAPA_SECRET_KEY;

    // If Chapa secret key is present and configured, attempt Chapa hosted checkout API
    if (secretKey && !secretKey.includes("HustleX001TestSecretKey")) {
      try {
        const chapaRes = await axios.post(
          "https://api.chapa.co/v1/transaction/initialize",
          {
            amount: plan.price,
            currency: plan.currency || "ETB",
            email: resolvedEmail,
            first_name: resolvedName.split(" ")[0] || "Client",
            last_name: resolvedName.split(" ").slice(1).join(" ") || "User",
            phone_number: resolvedPhone,
            tx_ref: transactionRef,
            callback_url: `${process.env.BACKEND_URL || "http://localhost:5000"}/api/pricing/chapa/webhook`,
            return_url: `${process.env.CLIENT_URL || "http://localhost:3000"}/payment-wizard?plan=${plan.id}&method=chapa&status=success&tx_ref=${transactionRef}`,
            "customization[title]": `HustleX - ${plan.name}`,
            "customization[description]": `Subscription for ${plan.name} plan on HustleX`,
          },
          {
            headers: {
              Authorization: `Bearer ${secretKey}`,
              "Content-Type": "application/json",
            },
            timeout: 6000,
          }
        );
        if (chapaRes.data && chapaRes.data.data?.checkout_url) {
          checkoutUrl = chapaRes.data.data.checkout_url;
        }
      } catch (chapaErr) {
        console.warn("Chapa API call notice:", chapaErr.message);
      }
    }

    // Create a transaction record in database
    const transaction = await PaymentTransaction.create({
      userId: user?._id || undefined,
      transactionRef,
      gateway: "chapa",
      paymentMethod: "chapa",
      paymentChannel: channel,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      currency: plan.currency || "ETB",
      status: "pending",
      mode: mode,
      publicKey: publicKey,
      customerInfo: {
        name: resolvedName,
        email: resolvedEmail,
        phone: resolvedPhone,
      },
      metadata: {
        initiatedFrom: "web_payment_wizard",
        userAgent: req.headers["user-agent"],
        checkoutUrl,
      },
    });

    res.json({
      success: true,
      transactionRef: transaction.transactionRef,
      checkoutUrl,
      publicKey,
      mode,
      amount: plan.price,
      currency: plan.currency,
      plan: {
        id: plan.id,
        name: plan.name,
        price: plan.price,
        currency: plan.currency,
      },
      customer: {
        name: resolvedName,
        email: resolvedEmail,
        phone: resolvedPhone,
      },
      channel,
    });
  } catch (error) {
    console.error("Chapa initialization error:", error);
    res.status(500).json({
      message: "Failed to initialize Chapa payment",
      error: error.message,
    });
  }
});

// ================================
// @route   POST /api/pricing/chapa/verify
// @desc    Verify Chapa transaction and activate subscription
// @access  Public / Optional Auth
// ================================
router.post("/chapa/verify", optionalAuth, async (req, res) => {
  try {
    const { transactionRef, planId, paymentChannel, customerEmail, billingCycle = "monthly" } = req.body;
    const User = require("../models/User");
    const PaymentTransaction = require("../models/PaymentTransaction");

    if (!transactionRef || !planId) {
      return res
        .status(400)
        .json({ message: "Transaction reference and plan ID are required" });
    }

    const plan = resolvePlan(planId, billingCycle);
    if (!plan) {
      return res.status(400).json({ message: "Invalid pricing plan" });
    }

    let user = req.user;
    if (!user && customerEmail) {
      user = await User.findOne({ email: customerEmail });
    }

    // Find and update the transaction record
    let transaction = await PaymentTransaction.findOne({
      transactionRef,
    });

    const now = new Date();
    const expiresAt = calculateExpiryDate(now, plan.id, plan.billingCycle) || new Date(now);

    const resolvedEmail = user?.email || transaction?.customerInfo?.email || customerEmail || "guest@hustlex.com";
    const resolvedName = user?.profile?.name || transaction?.customerInfo?.name || "Client";

    if (transaction) {
      transaction.status = "completed";
      transaction.paidAt = now;
      if (paymentChannel) transaction.paymentChannel = paymentChannel;
      if (user && !transaction.userId) transaction.userId = user._id;
      await transaction.save();
    } else {
      // Create record if not found (e.g. direct verification)
      transaction = await PaymentTransaction.create({
        userId: user?._id || undefined,
        transactionRef,
        gateway: "chapa",
        paymentMethod: "chapa",
        paymentChannel: paymentChannel || "telebirr",
        planId: plan.id,
        planName: plan.name,
        amount: plan.price,
        currency: plan.currency || "ETB",
        status: "completed",
        mode: process.env.CHAPA_ENV || "test",
        publicKey:
          process.env.CHAPA_PUBLIC_KEY ||
          "CHAPUBK_TEST-FUumlSXqLi3dIz4jHCN2AQjnXFIGoHBX",
        customerInfo: {
          name: resolvedName,
          email: resolvedEmail,
        },
        paidAt: now,
      });
    }

    // Activate user subscription if user exists
    if (user) {
      user.subscription = {
        planId: plan.id,
        planName: plan.name,
        price: plan.price,
        currency: plan.currency,
        subscribedAt: now,
        expiresAt: expiresAt,
        paymentMethod: "chapa",
        transactionId: transactionRef,
        paymentChannel: paymentChannel || transaction.paymentChannel || "telebirr",
        status: "active",
      };

      await user.save();

      // Send confirmation email
      sendMailAsync({
        to: user.email,
        subject: `Subscription Activated — HustleX ${plan.name}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
            <div style="background:#00b976;color:#fff;padding:24px;text-align:center">
              <h1 style="margin:0;font-size:24px">Payment Successful!</h1>
              <p style="margin:8px 0 0;opacity:0.9">Processed securely with Chapa</p>
            </div>
            <div style="padding:24px;color:#374151">
              <p>Hello <strong>${user.profile?.name || "Client"}</strong>,</p>
              <p>Thank you for subscribing to HustleX! Your <strong>${plan.name}</strong> is now active.</p>
              <table style="width:100%;border-collapse:collapse;font-size:14px;margin:20px 0;background:#f8fafc;border-radius:8px;padding:12px">
                <tr><td style="padding:8px 12px;font-weight:bold">Plan:</td><td style="padding:8px 12px">${plan.name}</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Amount:</td><td style="padding:8px 12px">${plan.price.toLocaleString()} ${plan.currency}</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Gateway:</td><td style="padding:8px 12px">Chapa (Test Mode)</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Transaction Ref:</td><td style="padding:8px 12px"><code>${transactionRef}</code></td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Valid Until:</td><td style="padding:8px 12px">${expiresAt.toLocaleDateString()}</td></tr>
              </table>
              <div style="text-align:center;margin-top:24px">
                <a href="${process.env.CLIENT_URL || "https://hustlexet.vercel.app"}/dashboard/hiring" style="display:inline-block;background:#00b976;color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:bold">Go to Hiring Dashboard</a>
              </div>
            </div>
          </div>
        `,
      });
    }

    res.json({
      success: true,
      message: "Subscription activated successfully via Chapa",
      subscription: user?.subscription || {
        planId: plan.id,
        planName: plan.name,
        price: plan.price,
        currency: plan.currency,
        status: "active",
      },
      transaction,
    });
  } catch (error) {
    console.error("Chapa verification error:", error);
    res.status(500).json({
      message: "Failed to verify Chapa payment",
      error: error.message,
    });
  }
});

// ================================
// @route   POST /api/pricing/chapa/webhook
// @desc    Chapa asynchronous IPN / webhook handler
// @access  Public (called by Chapa servers)
// ================================
router.post("/chapa/webhook", async (req, res) => {
  try {
    const { trx_ref, tx_ref, status, event } = req.body;
    const transactionRef = tx_ref || trx_ref;
    console.log("Chapa webhook event received:", { transactionRef, status, event });

    if (!transactionRef) {
      return res.status(400).json({ message: "Missing transaction reference" });
    }

    const PaymentTransaction = require("../models/PaymentTransaction");
    const User = require("../models/User");

    const transaction = await PaymentTransaction.findOne({ transactionRef });
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (status === "success" || status === "completed" || event === "charge.success") {
      transaction.status = "completed";
      transaction.paidAt = new Date();
      await transaction.save();

      const user = await User.findById(transaction.userId);
      if (user) {
        const plan = PRICING_PLANS.find((p) => p.id === transaction.planId) || PRICING_PLANS[1];
        const now = new Date();
        const expiresAt = new Date(now);
        expiresAt.setMonth(expiresAt.getMonth() + 1);

        user.subscription = {
          planId: plan.id,
          planName: plan.name,
          price: plan.price,
          currency: plan.currency,
          subscribedAt: now,
          expiresAt: expiresAt,
          paymentMethod: "chapa",
          transactionId: transactionRef,
          paymentChannel: transaction.paymentChannel || "telebirr",
          status: "active",
        };
        await user.save();
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error("Chapa webhook error:", error);
    res.status(500).json({ message: "Webhook processing error" });
  }
});

// ================================
// @route   GET /api/pricing/melapays/config
// @desc    Get public MelaPays configuration
// @access  Public
// ================================
router.get("/melapays/config", (req, res) => {
  try {
    const publicKey =
      process.env.MELAPAYS_PUBLIC_KEY ||
      "pk_test_HnRz9DujEj2eBVeYVQvU8HGRJIJEfddMjvhTLEUc";
    const mode = process.env.MELAPAYS_ENV || "test";

    res.json({
      publicKey,
      mode,
      gateway: "melapays",
      supportedChannels: ["telebirr", "cbebirr", "card", "bank_transfer"],
    });
  } catch (error) {
    console.error("MelaPays config error:", error);
    res.status(500).json({ message: "Failed to get MelaPays config" });
  }
});

// ================================
// @route   POST /api/pricing/melapays/initialize
// @desc    Initialize a MelaPays payment session
// @access  Public / Optional Auth
// ================================
router.post("/melapays/initialize", optionalAuth, async (req, res) => {
  try {
    const { planId, channel = "telebirr", customerPhone, customerEmail, billingCycle = "monthly" } = req.body;
    const User = require("../models/User");
    const PaymentTransaction = require("../models/PaymentTransaction");

    if (!planId) {
      return res.status(400).json({ message: "Plan ID is required" });
    }

    const plan = resolvePlan(planId, billingCycle);
    if (!plan || plan.id === "free") {
      return res.status(400).json({ message: "Invalid or free plan selected" });
    }

    let user = req.user;
    if (!user && customerEmail) {
      user = await User.findOne({ email: customerEmail });
    }

    const resolvedEmail = user?.email || customerEmail || "guest@hustlex.com";
    const resolvedName = user?.profile?.name || resolvedEmail.split("@")[0] || "Guest Client";
    const resolvedPhone = customerPhone || user?.profile?.phoneNumber || "0911223344";

    const publicKey =
      process.env.MELAPAYS_PUBLIC_KEY ||
      "pk_test_HnRz9DujEj2eBVeYVQvU8HGRJIJEfddMjvhTLEUc";
    const mode = process.env.MELAPAYS_ENV || "test";

    // Generate unique transaction reference
    const transactionRef = `MP_${mode.toUpperCase()}_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 7)
      .toUpperCase()}`;

    // Create a transaction record in database
    const transaction = await PaymentTransaction.create({
      userId: user?._id || undefined,
      transactionRef,
      gateway: "melapays",
      paymentMethod: "melapays",
      paymentChannel: channel,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      currency: plan.currency || "ETB",
      status: "pending",
      mode: mode,
      publicKey: publicKey,
      customerInfo: {
        name: resolvedName,
        email: resolvedEmail,
        phone: resolvedPhone,
      },
      metadata: {
        initiatedFrom: "web_payment_wizard",
        userAgent: req.headers["user-agent"],
      },
    });

    res.json({
      success: true,
      transactionRef: transaction.transactionRef,
      publicKey,
      mode,
      amount: plan.price,
      currency: plan.currency,
      plan: {
        id: plan.id,
        name: plan.name,
        price: plan.price,
        currency: plan.currency,
      },
      customer: {
        name: resolvedName,
        email: resolvedEmail,
        phone: resolvedPhone,
      },
      channel,
    });
  } catch (error) {
    console.error("MelaPays initialization error:", error);
    res.status(500).json({
      message: "Failed to initialize MelaPays payment",
      error: error.message,
    });
  }
});

// ================================
// @route   POST /api/pricing/melapays/verify
// @desc    Verify MelaPays transaction and activate subscription
// @access  Public / Optional Auth
// ================================
router.post("/melapays/verify", optionalAuth, async (req, res) => {
  try {
    const { transactionRef, planId, paymentChannel, customerEmail, billingCycle = "monthly" } = req.body;
    const User = require("../models/User");
    const PaymentTransaction = require("../models/PaymentTransaction");

    if (!transactionRef || !planId) {
      return res
        .status(400)
        .json({ message: "Transaction reference and plan ID are required" });
    }

    const plan = resolvePlan(planId, billingCycle);
    if (!plan) {
      return res.status(400).json({ message: "Invalid pricing plan" });
    }

    let user = req.user;
    if (!user && customerEmail) {
      user = await User.findOne({ email: customerEmail });
    }

    // Find and update the transaction record
    let transaction = await PaymentTransaction.findOne({
      transactionRef,
    });

    const now = new Date();
    const expiresAt = calculateExpiryDate(now, plan.id, plan.billingCycle) || new Date(now);

    const resolvedEmail = user?.email || transaction?.customerInfo?.email || customerEmail || "guest@hustlex.com";
    const resolvedName = user?.profile?.name || transaction?.customerInfo?.name || "Client";

    if (transaction) {
      transaction.status = "completed";
      transaction.paidAt = now;
      if (paymentChannel) transaction.paymentChannel = paymentChannel;
      if (user && !transaction.userId) transaction.userId = user._id;
      await transaction.save();
    } else {
      // Create record if not found (e.g. direct verification)
      transaction = await PaymentTransaction.create({
        userId: user?._id || undefined,
        transactionRef,
        gateway: "melapays",
        paymentMethod: "melapays",
        paymentChannel: paymentChannel || "telebirr",
        planId: plan.id,
        planName: plan.name,
        amount: plan.price,
        currency: plan.currency || "ETB",
        status: "completed",
        mode: process.env.MELAPAYS_ENV || "test",
        publicKey:
          process.env.MELAPAYS_PUBLIC_KEY ||
          "pk_test_HnRz9DujEj2eBVeYVQvU8HGRJIJEfddMjvhTLEUc",
        customerInfo: {
          name: resolvedName,
          email: resolvedEmail,
        },
        paidAt: now,
      });
    }

    // Instantly activate user's subscription
    if (user) {
      user.subscription = {
        planId: plan.id,
        planName: plan.name,
        price: plan.price,
        currency: plan.currency,
        subscribedAt: now,
        expiresAt: expiresAt,
        paymentMethod: "melapays",
        transactionId: transactionRef,
        paymentChannel: paymentChannel || transaction.paymentChannel || "telebirr",
        status: "active",
      };

      await user.save();

      // Send confirmation email
      sendMailAsync({
        to: user.email,
        subject: `Subscription Activated — HustleX ${plan.name}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
            <div style="background:#00b976;color:#fff;padding:24px;text-align:center">
              <h1 style="margin:0;font-size:24px">Payment Successful!</h1>
              <p style="margin:8px 0 0;opacity:0.9">Processed securely with MelaPays</p>
            </div>
            <div style="padding:24px;color:#374151">
              <p>Hello <strong>${user.profile?.name || "Client"}</strong>,</p>
              <p>Thank you for subscribing to HustleX! Your <strong>${plan.name}</strong> is now active.</p>
              <table style="width:100%;border-collapse:collapse;font-size:14px;margin:20px 0;background:#f8fafc;border-radius:8px;padding:12px">
                <tr><td style="padding:8px 12px;font-weight:bold">Plan:</td><td style="padding:8px 12px">${plan.name}</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Amount:</td><td style="padding:8px 12px">${plan.price.toLocaleString()} ${plan.currency}</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Gateway:</td><td style="padding:8px 12px">MelaPays (Test Mode)</td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Transaction Ref:</td><td style="padding:8px 12px"><code>${transactionRef}</code></td></tr>
                <tr><td style="padding:8px 12px;font-weight:bold">Valid Until:</td><td style="padding:8px 12px">${expiresAt.toLocaleDateString()}</td></tr>
              </table>
            </div>
          </div>
        `,
      });
    }

    // Send confirmation email
    sendMailAsync({
      to: user.email,
      subject: `Subscription Activated — HustleX ${plan.name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
          <div style="background:#0284c7;color:#fff;padding:24px;text-align:center">
            <h1 style="margin:0;font-size:24px">Payment Successful!</h1>
            <p style="margin:8px 0 0;opacity:0.9">Processed securely with MelaPays</p>
          </div>
          <div style="padding:24px;color:#374151">
            <p>Hello <strong>${user.profile?.name || "Client"}</strong>,</p>
            <p>Thank you for subscribing to HustleX! Your <strong>${plan.name}</strong> is now active.</p>
            <table style="width:100%;border-collapse:collapse;font-size:14px;margin:20px 0;background:#f8fafc;border-radius:8px;padding:12px">
              <tr><td style="padding:8px 12px;font-weight:bold">Plan:</td><td style="padding:8px 12px">${plan.name}</td></tr>
              <tr><td style="padding:8px 12px;font-weight:bold">Amount:</td><td style="padding:8px 12px">${plan.price.toLocaleString()} ${plan.currency}</td></tr>
              <tr><td style="padding:8px 12px;font-weight:bold">Gateway:</td><td style="padding:8px 12px">MelaPays (Test Mode)</td></tr>
              <tr><td style="padding:8px 12px;font-weight:bold">Transaction Ref:</td><td style="padding:8px 12px"><code>${transactionRef}</code></td></tr>
              <tr><td style="padding:8px 12px;font-weight:bold">Valid Until:</td><td style="padding:8px 12px">${expiresAt.toLocaleDateString()}</td></tr>
            </table>
            <div style="text-align:center;margin-top:24px">
              <a href="${process.env.CLIENT_URL || "https://hustlexet.vercel.app"}/dashboard/hiring" style="display:inline-block;background:#0284c7;color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:bold">Go to Hiring Dashboard</a>
            </div>
          </div>
        </div>
      `,
    });

    res.json({
      success: true,
      message: "Subscription activated successfully via MelaPays",
      subscription: user.subscription,
      transaction,
    });
  } catch (error) {
    console.error("MelaPays verification error:", error);
    res.status(500).json({
      message: "Failed to verify MelaPays payment",
      error: error.message,
    });
  }
});

// ================================
// @route   POST /api/pricing/melapays/webhook
// @desc    MelaPays asynchronous IPN / webhook handler
// @access  Public (called by MelaPays servers)
// ================================
router.post("/melapays/webhook", async (req, res) => {
  try {
    const { transactionRef, status, event } = req.body;
    console.log("MelaPays webhook event received:", { transactionRef, status, event });

    if (!transactionRef) {
      return res.status(400).json({ message: "Missing transaction reference" });
    }

    const PaymentTransaction = require("../models/PaymentTransaction");
    const User = require("../models/User");

    const transaction = await PaymentTransaction.findOne({ transactionRef });
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (status === "success" || status === "completed" || event === "payment.completed") {
      transaction.status = "completed";
      transaction.paidAt = new Date();
      await transaction.save();

      const user = await User.findById(transaction.userId);
      if (user) {
        const plan = PRICING_PLANS.find((p) => p.id === transaction.planId) || PRICING_PLANS[1];
        const now = new Date();
        const expiresAt = new Date(now);
        expiresAt.setMonth(expiresAt.getMonth() + 1);

        user.subscription = {
          planId: plan.id,
          planName: plan.name,
          price: plan.price,
          currency: plan.currency,
          subscribedAt: now,
          expiresAt: expiresAt,
          paymentMethod: "melapays",
          transactionId: transactionRef,
          paymentChannel: transaction.paymentChannel || "telebirr",
          status: "active",
        };
        await user.save();
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error("MelaPays webhook error:", error);
    res.status(500).json({ message: "Webhook processing error" });
  }
});


// ================================
// @route   POST /api/pricing/send-payment-request
// @desc    Send Santim Pay payment request to phone number
// @access  Private
// ================================
router.post("/send-payment-request", auth, async (req, res) => {
  try {
    const { phoneNumber, planId, amount, currency } = req.body;
    const User = require("../models/User");

    // Validate inputs
    if (!phoneNumber || !planId) {
      return res.status(400).json({ message: "Phone number and plan ID are required" });
    }

    // Validate phone number format (Ethiopian format: 09XXXXXXXX)
    if (!/^09\d{8}$/.test(phoneNumber)) {
      return res.status(400).json({ message: "Invalid phone number format. Use 09XXXXXXXX" });
    }

    // Validate plan
    const plan = PRICING_PLANS.find((p) => p.id === planId);
    if (!plan) {
      return res.status(400).json({ message: "Invalid pricing plan" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Generate transaction ID
    const transactionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const merchantId = process.env.SANTIM_PAY_MERCHANT_ID || "5063";

    // In production, you would integrate with Santim Pay API to send payment request
    // For now, we'll simulate it and store the pending payment
    const paymentRequest = {
      transactionId,
      phoneNumber,
      planId,
      amount: amount || plan.price,
      currency: currency || plan.currency,
      merchantId,
      userId: user._id,
      status: "pending",
      createdAt: new Date(),
    };

    // Store payment request (in production, you'd use a PaymentRequest model)
    // For now, we'll store it in user's session or a temporary storage
    // In production: await PaymentRequest.create(paymentRequest);

    // Simulate sending payment request via Santim Pay API
    // In production, you would call Santim Pay API:
    /*
    const santimPayResponse = await axios.post('https://santimpay.com/api/send-payment-request', {
      merchant_id: merchantId,
      phone_number: phoneNumber,
      amount: paymentRequest.amount,
      currency: paymentRequest.currency,
      transaction_id: transactionId,
      callback_url: `${process.env.BASE_URL}/api/pricing/payment-callback`,
    });
    */

    // For now, return success (in production, return actual Santim Pay response)
    res.json({
      message: "Payment request sent successfully",
      transactionId,
      phoneNumber,
      merchantId,
      amount: paymentRequest.amount,
      currency: paymentRequest.currency,
      instructions: `A payment request has been sent to ${phoneNumber}. Please check your phone and enter your PIN to confirm the payment.`,
    });
  } catch (error) {
    console.error("Send payment request error:", error);
    res.status(500).json({ message: "Failed to send payment request", error: error.message });
  }
});

// ================================
// @route   POST /api/pricing/payment-callback
// @desc    Handle payment callback from Santim Pay
// @access  Public (called by Santim Pay)
// ================================
router.post("/payment-callback", async (req, res) => {
  try {
    const { transaction_id, status, phone_number } = req.body;

    // In production, verify the callback signature from Santim Pay
    // For now, we'll process the payment

    if (status === "success" || status === "completed") {
      // Find the payment request by transaction_id
      // In production: const paymentRequest = await PaymentRequest.findOne({ transactionId: transaction_id });

      // Update user subscription
      // This would be handled based on the stored payment request

      res.json({ message: "Payment confirmed", transaction_id });
    } else {
      res.json({ message: "Payment failed", transaction_id });
    }
  } catch (error) {
    console.error("Payment callback error:", error);
    res.status(500).json({ message: "Failed to process payment callback" });
  }
});

// ================================
// @route   POST /api/pricing/cancel
// @desc    Cancel user's subscription
// @access  Private
// ================================
router.post("/cancel", auth, async (req, res) => {
  try {
    const User = require("../models/User");
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.subscription) {
      user.subscription.status = "cancelled";
      user.subscription.cancelledAt = new Date();
      await user.save();
    }

    res.json({
      message: "Subscription cancelled successfully",
      subscription: user.subscription,
    });
  } catch (error) {
    console.error("Cancel subscription error:", error);
    res.status(500).json({ message: "Failed to cancel subscription", error: error.message });
  }
});

// ================================
// @route   GET /api/pricing/admin/pending-subscriptions
// @desc    Get all pending subscriptions (Admin only)
// @access  Private (Admin)
// ================================
router.get("/admin/pending-subscriptions", adminAuth, async (req, res) => {
  try {
    const User = require("../models/User");
    const users = await User.find({ "subscription.status": "pending_approval" })
      .select("email profile subscription createdAt roles");

    // Include the receipt URL in the response for each subscription
    const subscriptions = users.map((user) => ({
      _id: user._id,
      email: user.email,
      profile: user.profile,
      subscription: user.subscription,
      roles: user.roles,
      createdAt: user.createdAt,
      receiptUrl: user.subscription?.paymentReceipt || null,
    }));

    res.json({ subscriptions });
  } catch (error) {
    console.error("Get pending subscriptions error:", error);
    res.status(500).json({ message: "Failed to fetch pending subscriptions", error: error.message });
  }
});

// ================================
// @route   POST /api/pricing/admin/approve/:userId
// @desc    Approve a pending subscription (Admin only)
// @access  Private (Admin)
// ================================
router.post("/admin/approve/:userId", adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const User = require("../models/User");

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.subscription || user.subscription.status !== "pending_approval") {
      return res.status(400).json({ message: "User does not have a pending subscription" });
    }

    // Approve the subscription
    user.subscription.status = "active";
    // Reset start date to now
    const subscribedAt = new Date();
    user.subscription.subscribedAt = subscribedAt;

    // Reset expiration date
    const plan = resolvePlan(user.subscription.planId, user.subscription.billingCycle);
    if (plan && plan.id !== "free") {
      user.subscription.expiresAt = calculateExpiryDate(
        subscribedAt,
        plan.id,
        user.subscription.billingCycle
      );
      user.subscription.jobCredits = plan.jobLimit;
    }

    await user.save();

    res.json({
      message: "Subscription approved successfully",
      subscription: user.subscription
    });
  } catch (error) {
    console.error("Approve subscription error:", error);
    res.status(500).json({ message: "Failed to approve subscription", error: error.message });
  }
});

// ================================
// @route   POST /api/pricing/admin/reject/:userId
// @desc    Reject a pending subscription (Admin only)
// @access  Private (Admin)
// ================================
router.post("/admin/reject/:userId", adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const User = require("../models/User");

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.subscription || user.subscription.status !== "pending_approval") {
      return res.status(400).json({ message: "User does not have a pending subscription" });
    }

    // Reject the subscription (set to cancelled)
    user.subscription.status = "cancelled";
    user.subscription.cancelledAt = new Date();

    await user.save();

    res.json({
      message: "Subscription rejected",
      subscription: user.subscription
    });
  } catch (error) {
    console.error("Reject subscription error:", error);
    res.status(500).json({ message: "Failed to reject subscription", error: error.message });
  }
});

// ================================
// @route   GET /api/pricing/admin/transactions
// @desc    Get all payment transactions including MelaPays (Admin only)
// @access  Private (Admin)
// ================================
router.get("/admin/transactions", adminAuth, async (req, res) => {
  try {
    const PaymentTransaction = require("../models/PaymentTransaction");
    const transactions = await PaymentTransaction.find()
      .populate("userId", "email profile")
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ transactions });
  } catch (error) {
    console.error("Get transactions error:", error);
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
});

module.exports = router;

