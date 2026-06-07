require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const Stripe = require("stripe");

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: [process.env.CLIENT_URL || "http://localhost:3000"],
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

// ─── MongoDB Connection ────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI, { dbName: "startupforge" })
  .then(() => console.log("✅ MongoDB connected to startupforge"))
  .catch((err) => console.error("❌ MongoDB error:", err));

// ─── Mongoose Schemas & Models ─────────────────────────────────────────────────

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: { type: String, default: "" },
    role: { type: String, enum: ["founder", "collaborator", "admin"], default: "collaborator" },
    isBlocked: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
    skills: [String],
    bio: { type: String, default: "" },
  },
  { timestamps: true }
);

const startupSchema = new mongoose.Schema(
  {
    startup_name: { type: String, required: true },
    logo: { type: String, default: "" },
    industry: { type: String, required: true },
    description: { type: String, required: true },
    funding_stage: { type: String, required: true },
    founder_email: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  },
  { timestamps: true }
);

const opportunitySchema = new mongoose.Schema(
  {
    startup_id: { type: mongoose.Schema.Types.ObjectId, ref: "Startup", required: true },
    startup_name: { type: String },
    founder_email: { type: String, required: true },
    role_title: { type: String, required: true },
    required_skills: [String],
    work_type: { type: String, enum: ["remote", "onsite", "hybrid"], required: true },
    commitment_level: { type: String, enum: ["full-time", "part-time", "contract"], required: true },
    deadline: { type: Date, required: true },
    industry: { type: String },
  },
  { timestamps: true }
);

const applicationSchema = new mongoose.Schema(
  {
    opportunity_id: { type: mongoose.Schema.Types.ObjectId, ref: "Opportunity", required: true },
    applicant_email: { type: String, required: true },
    portfolio_link: { type: String, default: "" },
    motivation: { type: String, required: true },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
    applied_at: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const paymentSchema = new mongoose.Schema(
  {
    user_email: { type: String, required: true },
    amount: { type: Number, required: true },
    transaction_id: { type: String, required: true },
    payment_status: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
    paid_at: { type: Date },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
const Startup = mongoose.model("Startup", startupSchema);
const Opportunity = mongoose.model("Opportunity", opportunitySchema);
const Application = mongoose.model("Application", applicationSchema);
const Payment = mongoose.model("Payment", paymentSchema);

// ─── JWT Middleware ────────────────────────────────────────────────────────────
const verifyJWT = (req, res, next) => {
  const token = req.cookies?.token || req.headers?.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized: No token" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(403).json({ message: "Forbidden: Invalid token" });
  }
};

const verifyAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Forbidden: Admins only" });
  next();
};

const verifyFounder = (req, res, next) => {
  if (req.user?.role !== "founder") return res.status(403).json({ message: "Forbidden: Founders only" });
  next();
};

// ─── Routes ────────────────────────────────────────────────────────────────────

app.get("/", (req, res) => res.json({ message: "StartupForge API is running 🚀" }));

// ── Auth: Issue JWT ──
app.post("/api/auth/jwt", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email required" });

    let user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.isBlocked) return res.status(403).json({ message: "Your account has been blocked" });

    const token = jwt.sign(
      { email: user.email, role: user.role, id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Auth: Register / Upsert User ──
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, image, role } = req.body;
    if (!name || !email || !role) return res.status(400).json({ message: "Name, email and role are required" });

    let user = await User.findOne({ email });
    if (user) {
      // Update existing user info
      user.name = name;
      user.image = image || user.image;
      await user.save();
    } else {
      user = await User.create({ name, email, image: image || "", role });
    }

    const token = jwt.sign(
      { email: user.email, role: user.role, id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Auth: Logout ──
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.json({ success: true });
});

// ── Auth: Get current user ──
app.get("/api/auth/me", verifyJWT, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.user.email });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── User Routes ──────────────────────────────────────────────────────────────

// Get all users (admin)
app.get("/api/users", verifyJWT, verifyAdmin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Block / Unblock user (admin)
app.patch("/api/users/:id/block", verifyJWT, verifyAdmin, async (req, res) => {
  try {
    const { isBlocked } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isBlocked }, { new: true });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update user profile
app.patch("/api/users/profile", verifyJWT, async (req, res) => {
  try {
    const { name, image, skills, bio } = req.body;
    const user = await User.findOneAndUpdate(
      { email: req.user.email },
      { name, image, skills, bio },
      { new: true }
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user by email
app.get("/api/users/email/:email", verifyJWT, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Admin Stats ──────────────────────────────────────────────────────────────
app.get("/api/admin/stats", verifyJWT, verifyAdmin, async (req, res) => {
  try {
    const [totalUsers, totalStartups, totalOpportunities, revenueData] = await Promise.all([
      User.countDocuments(),
      Startup.countDocuments(),
      Opportunity.countDocuments(),
      Payment.aggregate([
        { $match: { payment_status: "completed" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);
    const totalRevenue = revenueData[0]?.total || 0;
    res.json({ totalUsers, totalStartups, totalOpportunities, totalRevenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Startup Routes ───────────────────────────────────────────────────────────

// Get all startups (public)
app.get("/api/startups", async (req, res) => {
  try {
    const { status, limit, page, search, industry } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { startup_name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (industry) {
      filter.industry = industry;
    }
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;
    const [startups, total] = await Promise.all([
      Startup.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Startup.countDocuments(filter),
    ]);
    res.json({ startups, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get startup by ID (public)
app.get("/api/startups/:id", async (req, res) => {
  try {
    const startup = await Startup.findById(req.params.id);
    if (!startup) return res.status(404).json({ message: "Startup not found" });
    res.json(startup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my startup (founder)
app.get("/api/startups/founder/mine", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const startup = await Startup.findOne({ founder_email: req.user.email });
    res.json(startup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create startup (founder)
app.post("/api/startups", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const { startup_name, logo, industry, description, funding_stage } = req.body;
    const existing = await Startup.findOne({ founder_email: req.user.email });
    if (existing) return res.status(400).json({ message: "You already have a startup. Update or delete it first." });
    const startup = await Startup.create({
      startup_name,
      logo,
      industry,
      description,
      funding_stage,
      founder_email: req.user.email,
      status: "pending",
    });
    res.status(201).json(startup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update startup (founder)
app.patch("/api/startups/:id", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const startup = await Startup.findOne({ _id: req.params.id, founder_email: req.user.email });
    if (!startup) return res.status(404).json({ message: "Not found or unauthorized" });
    const updated = await Startup.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete startup (founder)
app.delete("/api/startups/:id", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const startup = await Startup.findOne({ _id: req.params.id, founder_email: req.user.email });
    if (!startup) return res.status(404).json({ message: "Not found or unauthorized" });
    await Startup.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve / Reject startup (admin)
app.patch("/api/startups/:id/status", verifyJWT, verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const startup = await Startup.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!startup) return res.status(404).json({ message: "Startup not found" });
    res.json(startup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Opportunity Routes ───────────────────────────────────────────────────────

// Get all opportunities (public) with search, filter, pagination
app.get("/api/opportunities", async (req, res) => {
  try {
    const { search, work_type, industry, page, limit, startup_id } = req.query;
    const filter = {};
    if (startup_id) filter.startup_id = startup_id;

    if (search) {
      filter.$or = [
        { role_title: { $regex: search, $options: "i" } },
        { required_skills: { $elemMatch: { $regex: search, $options: "i" } } },
      ];
    }
    if (work_type) {
      const types = work_type.split(",");
      filter.work_type = { $in: types };
    }
    if (industry) {
      const industries = industry.split(",");
      filter.industry = { $in: industries };
    }

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 9;
    const skip = (pageNum - 1) * limitNum;

    const [opportunities, total] = await Promise.all([
      Opportunity.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Opportunity.countDocuments(filter),
    ]);

    res.json({ opportunities, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get opportunity by ID (public)
app.get("/api/opportunities/:id", async (req, res) => {
  try {
    const opp = await Opportunity.findById(req.params.id).populate("startup_id");
    if (!opp) return res.status(404).json({ message: "Opportunity not found" });
    res.json(opp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get founder's opportunities
app.get("/api/opportunities/founder/mine", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const opps = await Opportunity.find({ founder_email: req.user.email }).sort({ createdAt: -1 });
    res.json(opps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create opportunity (founder)
app.post("/api/opportunities", verifyJWT, verifyFounder, async (req, res) => {
  try {
    // Check premium gate: founders can only post 3 without premium
    const oppCount = await Opportunity.countDocuments({ founder_email: req.user.email });
    const user = await User.findOne({ email: req.user.email });
    if (oppCount >= 3 && !user?.isPremium) {
      return res.status(403).json({ message: "PREMIUM_REQUIRED", oppCount });
    }

    const { startup_id, role_title, required_skills, work_type, commitment_level, deadline, startup_name, industry } =
      req.body;
    const opp = await Opportunity.create({
      startup_id,
      startup_name,
      industry,
      founder_email: req.user.email,
      role_title,
      required_skills,
      work_type,
      commitment_level,
      deadline,
    });
    res.status(201).json(opp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update opportunity (founder)
app.patch("/api/opportunities/:id", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const opp = await Opportunity.findOne({ _id: req.params.id, founder_email: req.user.email });
    if (!opp) return res.status(404).json({ message: "Not found or unauthorized" });
    const updated = await Opportunity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete opportunity (founder)
app.delete("/api/opportunities/:id", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const opp = await Opportunity.findOne({ _id: req.params.id, founder_email: req.user.email });
    if (!opp) return res.status(404).json({ message: "Not found or unauthorized" });
    await Opportunity.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Application Routes ───────────────────────────────────────────────────────

// Apply to opportunity (collaborator)
app.post("/api/applications", verifyJWT, async (req, res) => {
  try {
    const { opportunity_id, portfolio_link, motivation } = req.body;

    // Check if already applied
    const existing = await Application.findOne({
      opportunity_id,
      applicant_email: req.user.email,
    });
    if (existing) return res.status(400).json({ message: "You have already applied to this opportunity" });

    const app_doc = await Application.create({
      opportunity_id,
      applicant_email: req.user.email,
      portfolio_link,
      motivation,
    });
    res.status(201).json(app_doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my applications (collaborator)
app.get("/api/applications/mine", verifyJWT, async (req, res) => {
  try {
    const applications = await Application.find({ applicant_email: req.user.email })
      .populate("opportunity_id")
      .sort({ applied_at: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get applications for founder's opportunities
app.get("/api/applications/founder", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const myOpps = await Opportunity.find({ founder_email: req.user.email }).select("_id");
    const oppIds = myOpps.map((o) => o._id);
    const applications = await Application.find({ opportunity_id: { $in: oppIds } })
      .populate("opportunity_id")
      .sort({ applied_at: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update application status (founder accept/reject)
app.patch("/api/applications/:id/status", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!application) return res.status(404).json({ message: "Application not found" });
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Founder Dashboard Stats
app.get("/api/founder/stats", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const myOpps = await Opportunity.find({ founder_email: req.user.email }).select("_id");
    const oppIds = myOpps.map((o) => o._id);
    const [totalOpportunities, totalApplications, acceptedMembers] = await Promise.all([
      Opportunity.countDocuments({ founder_email: req.user.email }),
      Application.countDocuments({ opportunity_id: { $in: oppIds } }),
      Application.countDocuments({ opportunity_id: { $in: oppIds }, status: "accepted" }),
    ]);
    res.json({ totalOpportunities, totalApplications, acceptedMembers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Payment Routes ───────────────────────────────────────────────────────────

// Create Stripe Checkout Session
app.post("/api/payments/create-checkout", verifyJWT, verifyFounder, async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "StartupForge Premium",
              description: "Unlock unlimited opportunity postings",
            },
            unit_amount: 2999, // $29.99
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/dashboard`,
      customer_email: req.user.email,
      metadata: { user_email: req.user.email },
    });

    // Create pending payment record
    await Payment.create({
      user_email: req.user.email,
      amount: 29.99,
      transaction_id: session.id,
      payment_status: "pending",
    });

    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Stripe Webhook
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const email = session.metadata?.user_email;
    await Payment.findOneAndUpdate(
      { transaction_id: session.id },
      { payment_status: "completed", paid_at: new Date() }
    );
    await User.findOneAndUpdate({ email }, { isPremium: true });
  }

  res.json({ received: true });
});

// Verify payment and activate premium (called after success redirect)
app.post("/api/payments/verify", verifyJWT, async (req, res) => {
  try {
    const { session_id } = req.body;
    const session = await stripe.checkout.sessions.retrieve(session_id);
    if (session.payment_status === "paid") {
      await Payment.findOneAndUpdate(
        { transaction_id: session_id },
        { payment_status: "completed", paid_at: new Date() }
      );
      await User.findOneAndUpdate({ email: req.user.email }, { isPremium: true });
      res.json({ success: true });
    } else {
      res.status(400).json({ message: "Payment not completed" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all payments (admin)
app.get("/api/payments", verifyJWT, verifyAdmin, async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 8080;
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
}
module.exports = app;

