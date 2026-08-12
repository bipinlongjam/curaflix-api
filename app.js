// const express = require("express");
// const cors = require("cors");
// require("dotenv").config();

// const app = express();


// app.use(
//   "/api/payment/webhook", 
//   express.raw({ type: "application/json" }), 
//   (req, res, next) => {
//     // Razorpay needs the exact string buffer to verify signatures.
//     // We store the raw buffer into req.rawBody for your controller.
//     req.rawBody = req.body; 
    
//     // Also parse it into req.body as an object so you don't break 
//     // your controller's "req.body.event" or "req.body.payload" checks.
//     try {
//       if (req.rawBody && req.rawBody.length) {
//         req.body = JSON.parse(req.rawBody.toString());
//       }
//     } catch (e) {
//       console.error("Failed to parse raw webhook body:", e);
//     }
//     next();
// });

// // 2. Standard JSON parser for all other API endpoints
// app.use((req, res, next) => {
//   if (req.originalUrl === "/api/payment/webhook") {
//     next();
//   } else {
//     express.json()(req, res, next);
//   }
// });

// app.use(express.urlencoded({ extended: true }));



// const corsOptions = {
//   origin: (origin, callback) => {
//     // allow non-browser requests (Postman, curl, mobile)
//     if (!origin) return callback(null, true);

//     // reflect the request origin dynamically
//     callback(null, origin);
//   },
//   credentials: false,
//   methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization"],
// };

// app.use(cors(corsOptions));

// // Client Routes
// const userRoutes = require("./routes/client/userRoutes");
// const paymentRoutes = require("./routes/client/paymentRoutes");
// const featureRoutes = require("./routes/client/featureRoutes");
// const patientDataRoutes = require("./routes/client/patientDataRoutes");
// const clientContactRoutes = require("./routes/client/contact.routes");
// const voiceAgentRoutes = require("./routes/client/voiceAgentRoutes");

// // Admin Routes
// const adminUserRoutes = require("./routes/admin/adminUserRoutes");
// const manageUserRoutes = require("./routes/admin/manageUserRoutes");
// const adminOtpRoutes = require("./routes/admin/adminOtpRoutes");
// const specialtyRoutes = require("./routes/admin/specialtyRoutes");
// const subSpecialtyRoutes = require("./routes/admin/subSpecialtyRoutes");
// const specialtyItemRoutes = require("./routes/admin/specialtyItemRoutes");  
// const demographicRoutes = require("./routes/admin/pureDemographicRoutes");
// const chiefComplaintRoutes = require("./routes/admin/chiefComplaintRoutes");
// const hpiRoutes = require("./routes/admin/hpiRoutes");
// const treatmentHistoryRoutes = require("./routes/admin/treatmentHistoryRoutes");
// const historyRoutes = require("./routes/admin/historyRoutes");
// const personalHistoryRoutes = require("./routes/admin/personalHistoryRoutes");
// const moRoutes = require("./routes/admin/menstrualObstetricRoutes");
// const familyHistoryRoutes = require("./routes/admin/familyHistoryRoutes");
// const drugHistoryRoutes = require("./routes/admin/drugHistoryRoutes");
// const allergyHistoryRoutes = require("./routes/admin/allergyHistoryRoutes");
// const immunizationHistoryRoutes = require("./routes/admin/immunizationHistoryRoutes");
// const travelHistoryRoutes = require("./routes/admin/travelHistoryRoutes");
// const gpeRoutes = require("./routes/admin/generalPhysicalExamRoutes");
// const labRoutes = require("./routes/admin/laboratoryDataRoutes");
// const labParameterRoutes = require("./routes/admin/laboratoryParameterRoutes");
// const imagingTestsRoutes = require("./routes/admin/imagingTestsRoutes");
// const featureManageRoutes = require("./routes/admin/featureManageRoutes")
// const adminMessageRoutes = require("./routes/admin/adminMessageRoutes");
// const aisummaryRoutes = require("./routes/admin/aisummaryRoutes")
// const paymentAdminRoutes = require("./routes/admin/paymentRoutes");
// const admindashboardRoutes = require("./routes/admin/admindashboardRoutes");
// const adminSubscriptionRoutes = require("./routes/admin/adminSubscriptionRoutes");
// const msg91Routes = require("./routes/admin/msg91Routes");  

// app.use("/images", express.static("images"));

// // Routes
// app.use("/api/user", userRoutes);
// app.use("/api/payment", paymentRoutes);
// app.use("/api/patient-data", patientDataRoutes);
// app.use("/api/contact", clientContactRoutes);
// app.use("/api/features", featureRoutes);
// app.use("/api/voice-agent", voiceAgentRoutes);
// // Admin Routes
// app.use("/api/admin", adminUserRoutes);
// app.use("/api/admin/manage-users", manageUserRoutes);
// app.use("/api/admin/otp", adminOtpRoutes);
// app.use("/api/admin/specialties", specialtyRoutes);
// app.use("/api/admin/sub-specialties", subSpecialtyRoutes);
// app.use("/api/admin/specialty-items", specialtyItemRoutes);
// app.use("/api/admin/demographic", demographicRoutes);
// app.use("/api/chief-complaints", chiefComplaintRoutes);
// app.use("/api/hpi", hpiRoutes);
// app.use("/api/treatment-history", treatmentHistoryRoutes);
// app.use("/api/history", historyRoutes);
// app.use("/api/personal-history", personalHistoryRoutes);
// app.use("/api/menstrual-obstetric", moRoutes);
// app.use("/api/family-history", familyHistoryRoutes);
// app.use("/api/drug-history", drugHistoryRoutes);
// app.use("/api/allergy-history", allergyHistoryRoutes);
// app.use("/api/immunization-history", immunizationHistoryRoutes);
// app.use("/api/travel-history", travelHistoryRoutes);
// app.use("/api/gpe", gpeRoutes);
// app.use("/api/laboratory", labRoutes);
// app.use("/api/laboratory/parameters", labParameterRoutes);
// app.use('/api/imaging-tests', imagingTestsRoutes);
// app.use('/api/admin/featureManage', featureManageRoutes);
// app.use('/api/admin/aisummary', aisummaryRoutes);
// app.use("/api/admin/messages", adminMessageRoutes);
// app.use("/api/admin/payment", paymentAdminRoutes);
// app.use("/api/admin/dashboard", admindashboardRoutes);
// app.use("/api/admin/subscription", adminSubscriptionRoutes);
// app.use("/api/msg91", msg91Routes);

// const port = process.env.PORT || 5000;
// app.listen(port, () => console.log(`Server running on port ${port}`));


const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ============================================================
// FIX: previously there was a raw-body parser mounted HERE for
// "/api/payment/webhook" AND a second express.json({verify}) parser
// inside paymentRoutes.js for the same path. The first parser
// consumed the entire request stream, so the second one always
// received an empty buffer and overwrote req.rawBody with an
// empty Buffer. That made the HMAC signature check in
// handleWebhook fail on EVERY webhook call (valid or not), so
// Razorpay's autopay-charge webhooks were always rejected with
// "Invalid webhook signature" and the DB was never updated.
//
// The raw-body capture now happens ONLY ONCE, inside
// routes/client/paymentRoutes.js, right on the /webhook route.
// Here we just make sure the generic express.json() below does
// NOT touch the webhook route at all.
// ============================================================

app.use((req, res, next) => {
  if (req.originalUrl === "/api/payment/webhook") {
    // Skip generic JSON parsing here entirely — the webhook route
    // itself owns raw-body parsing (see paymentRoutes.js).
    next();
  } else {
    express.json()(req, res, next);
  }
});

app.use(express.urlencoded({ extended: true }));

const corsOptions = {
  origin: (origin, callback) => {
    // allow non-browser requests (Postman, curl, mobile)
    if (!origin) return callback(null, true);

    // reflect the request origin dynamically
    callback(null, origin);
  },
  credentials: false,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// Client Routes
const userRoutes = require("./routes/client/userRoutes");
const paymentRoutes = require("./routes/client/paymentRoutes");
const featureRoutes = require("./routes/client/featureRoutes");
const patientDataRoutes = require("./routes/client/patientDataRoutes");
const clientContactRoutes = require("./routes/client/contact.routes");
const voiceAgentRoutes = require("./routes/client/voiceAgentRoutes");

// Admin Routes
const adminUserRoutes = require("./routes/admin/adminUserRoutes");
const manageUserRoutes = require("./routes/admin/manageUserRoutes");
const adminOtpRoutes = require("./routes/admin/adminOtpRoutes");
const specialtyRoutes = require("./routes/admin/specialtyRoutes");
const subSpecialtyRoutes = require("./routes/admin/subSpecialtyRoutes");
const specialtyItemRoutes = require("./routes/admin/specialtyItemRoutes");
const demographicRoutes = require("./routes/admin/pureDemographicRoutes");
const chiefComplaintRoutes = require("./routes/admin/chiefComplaintRoutes");
const hpiRoutes = require("./routes/admin/hpiRoutes");
const treatmentHistoryRoutes = require("./routes/admin/treatmentHistoryRoutes");
const historyRoutes = require("./routes/admin/historyRoutes");
const personalHistoryRoutes = require("./routes/admin/personalHistoryRoutes");
const moRoutes = require("./routes/admin/menstrualObstetricRoutes");
const familyHistoryRoutes = require("./routes/admin/familyHistoryRoutes");
const drugHistoryRoutes = require("./routes/admin/drugHistoryRoutes");
const allergyHistoryRoutes = require("./routes/admin/allergyHistoryRoutes");
const immunizationHistoryRoutes = require("./routes/admin/immunizationHistoryRoutes");
const travelHistoryRoutes = require("./routes/admin/travelHistoryRoutes");
const gpeRoutes = require("./routes/admin/generalPhysicalExamRoutes");
const labRoutes = require("./routes/admin/laboratoryDataRoutes");
const labParameterRoutes = require("./routes/admin/laboratoryParameterRoutes");
const imagingTestsRoutes = require("./routes/admin/imagingTestsRoutes");
const featureManageRoutes = require("./routes/admin/featureManageRoutes")
const adminMessageRoutes = require("./routes/admin/adminMessageRoutes");
const aisummaryRoutes = require("./routes/admin/aisummaryRoutes")
const paymentAdminRoutes = require("./routes/admin/paymentRoutes");
const admindashboardRoutes = require("./routes/admin/admindashboardRoutes");
const adminSubscriptionRoutes = require("./routes/admin/adminSubscriptionRoutes");
const msg91Routes = require("./routes/admin/msg91Routes");

app.use("/images", express.static("images"));

// Routes
app.use("/api/user", userRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/patient-data", patientDataRoutes);
app.use("/api/contact", clientContactRoutes);
app.use("/api/features", featureRoutes);
app.use("/api/voice-agent", voiceAgentRoutes);
// Admin Routes
app.use("/api/admin", adminUserRoutes);
app.use("/api/admin/manage-users", manageUserRoutes);
app.use("/api/admin/otp", adminOtpRoutes);
app.use("/api/admin/specialties", specialtyRoutes);
app.use("/api/admin/sub-specialties", subSpecialtyRoutes);
app.use("/api/admin/specialty-items", specialtyItemRoutes);
app.use("/api/admin/demographic", demographicRoutes);
app.use("/api/chief-complaints", chiefComplaintRoutes);
app.use("/api/hpi", hpiRoutes);
app.use("/api/treatment-history", treatmentHistoryRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/personal-history", personalHistoryRoutes);
app.use("/api/menstrual-obstetric", moRoutes);
app.use("/api/family-history", familyHistoryRoutes);
app.use("/api/drug-history", drugHistoryRoutes);
app.use("/api/allergy-history", allergyHistoryRoutes);
app.use("/api/immunization-history", immunizationHistoryRoutes);
app.use("/api/travel-history", travelHistoryRoutes);
app.use("/api/gpe", gpeRoutes);
app.use("/api/laboratory", labRoutes);
app.use("/api/laboratory/parameters", labParameterRoutes);
app.use('/api/imaging-tests', imagingTestsRoutes);
app.use('/api/admin/featureManage', featureManageRoutes);
app.use('/api/admin/aisummary', aisummaryRoutes);
app.use("/api/admin/messages", adminMessageRoutes);
app.use("/api/admin/payment", paymentAdminRoutes);
app.use("/api/admin/dashboard", admindashboardRoutes);
app.use("/api/admin/subscription", adminSubscriptionRoutes);
app.use("/api/msg91", msg91Routes);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on port ${port}`));