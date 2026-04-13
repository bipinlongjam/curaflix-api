
const express = require("express");
const router = express.Router();
const patientDataController = require("../../controllers/client/patientDataController");

router.get("/:userId/demographics", patientDataController.getUserDemographics);
router.get("/:userId/chief-complaints", patientDataController.getChiefComplaints);
router.get("/:userId/history-present-illness", patientDataController.getHistoryPresentIllness);
router.get("/:userId/treatment-history", patientDataController.getTreatmentHistory);
router.get("/:userId/history", patientDataController.getHistory);
router.get("/:userId/personal-history", patientDataController.getPersonalHistory);
router.get("/:userId/menstrual-obstetric", patientDataController.getMenstrualObstetricHistory);
router.get("/:userId/family-history", patientDataController.getFamilyHistory);
router.get("/:userId/drug-history", patientDataController.getDrugHistory);
router.get("/:userId/allergy-history", patientDataController.getAllergyHistory);
router.get("/:userId/immunization-history", patientDataController.getImmunizationHistory);
router.get("/:userId/travel-history", patientDataController.getTravelHistory);
router.get("/:userId/general-physical-exam", patientDataController.getGeneralPhysicalExam);
router.get("/:userId/laboratory-data", patientDataController.getGroupedLabHistoryByUser);
router.get("/full-medical-report/:userId", patientDataController.getFullMedicalReport);
router.get("/:userId/ai-summary",patientDataController.generateAISummary);
// router.get("/:userId/ai-summary",patientDataController.generateAISummary);


module.exports = router;
