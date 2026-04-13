const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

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

app.use("/images", express.static("images"));

// Routes
app.use("/api/user", userRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/patient-data", patientDataRoutes);
app.use("/api/contact", clientContactRoutes);
app.use("/api/features", featureRoutes);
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

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on port ${port}`));
