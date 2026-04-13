const db = require("../../services/database");

// ADD
exports.addPatientHistory = async (req, res) => {
  try {
    const {
      user_id,
      medical_history,
      surgical_history,
      hospitalization,
      blood_transfusion
    } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: "user_id is required",
      });
    }

    await db.query(
      `INSERT INTO patient_history 
      (user_id, medical_history, surgical_history, hospitalization, blood_transfusion)
      VALUES (?, ?, ?, ?, ?)`,
      [user_id, medical_history, surgical_history, hospitalization, blood_transfusion]
    );

    res.status(201).json({
      success: true,
      message: "Patient history saved successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET BY USER
exports.getPatientHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM patient_history WHERE user_id = ?",
      [userId]
    );

    res.json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// UPDATE
exports.updatePatientHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      medical_history,
      surgical_history,
      hospitalization,
      blood_transfusion
    } = req.body;

    const [result] = await db.query(
      `UPDATE patient_history 
       SET medical_history = ?, surgical_history = ?, hospitalization = ?, blood_transfusion = ?
       WHERE id = ?`,
      [medical_history, surgical_history, hospitalization, blood_transfusion, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: "Record not found" });

    res.json({ success: true, message: "Patient history updated successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// DELETE
exports.deletePatientHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM patient_history WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: "Record not found" });

    res.json({
      success: true,
      message: "Patient history deleted successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
