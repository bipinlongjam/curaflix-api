const db = require("../../services/database");

// ADD
exports.addTreatmentHistory = async (req, res) => {
  try {
    const { user_id, treatmenthistory } = req.body;

    if (!user_id || !treatmenthistory) {
      return res.status(400).json({
        success: false,
        message: "user_id and treatmenthistory are required",
      });
    }

    await db.query(
      "INSERT INTO treatment_history (user_id, treatmenthistory) VALUES (?, ?)",
      [user_id, treatmenthistory]
    );

    res.status(201).json({
      success: true,
      message: "Treatment history saved successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET BY USER
exports.getTreatmentHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM treatment_history WHERE user_id = ?",
      [userId]
    );

    res.json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// UPDATE
exports.updateTreatmentHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { treatmenthistory } = req.body;

    if (!treatmenthistory) {
      return res.status(400).json({
        success: false,
        message: "treatmenthistory is required",
      });
    }

    const [result] = await db.query(
      "UPDATE treatment_history SET treatmenthistory = ? WHERE id = ?",
      [treatmenthistory, id]
    );

    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ success: false, message: "Record not found" });

    res.json({
      success: true,
      message: "Treatment history updated successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// DELETE
exports.deleteTreatmentHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM treatment_history WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ success: false, message: "Record not found" });

    res.json({
      success: true,
      message: "Treatment history deleted successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
