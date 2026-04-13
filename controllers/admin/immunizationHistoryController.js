const db = require("../../services/database");

// ADD
exports.addImmunizationHistory = async (req, res) => {
  try {
    const { user_id, childhood_immunization, adult_immunization } = req.body;

    if (!user_id)
      return res.status(400).json({ success:false, message:"user_id is required" });

    await db.query(
      `INSERT INTO immunization_history 
      (user_id, childhood_immunization, adult_immunization)
      VALUES (?, ?, ?)`,
      [user_id, childhood_immunization, adult_immunization]
    );

    res.status(201).json({
      success:true,
      message:"Immunization history saved successfully"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// GET BY USER
exports.getImmunizationHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM immunization_history WHERE user_id = ?",
      [userId]
    );

    res.json({ success:true, data: result });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// UPDATE
exports.updateImmunizationHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { childhood_immunization, adult_immunization } = req.body;

    const [result] = await db.query(
      `UPDATE immunization_history
       SET childhood_immunization=?, adult_immunization=?
       WHERE id=?`,
      [childhood_immunization, adult_immunization, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"Immunization history updated successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// DELETE
exports.deleteImmunizationHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM immunization_history WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"Immunization history deleted successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};
