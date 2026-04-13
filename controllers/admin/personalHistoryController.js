const db = require("../../services/database");

// ADD
exports.addPersonalHistory = async (req, res) => {
  try {
    const {
      user_id,
      diet,
      appetite_weight_change,
      sleep,
      bowel_bladder,
      alcohol,
      smoking,
      tobacco,
      iv_drug_use,
      other_addiction,
      safe_practices,
      sexual_orientation,
      partners,
      std_history,
      high_risk_behaviours,
      contraception,
    } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: "user_id is required",
      });
    }

    await db.query(
      `INSERT INTO personal_history 
      (user_id, diet, appetite_weight_change, sleep, bowel_bladder, alcohol, smoking, tobacco, iv_drug_use, other_addiction,
       safe_practices, sexual_orientation, partners, std_history, high_risk_behaviours, contraception)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        diet,
        appetite_weight_change,
        sleep,
        bowel_bladder,
        alcohol,
        smoking,
        tobacco,
        iv_drug_use,
        other_addiction,
        safe_practices,
        sexual_orientation,
        partners,
        std_history,
        high_risk_behaviours,
        contraception,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Personal history saved successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET BY USER
exports.getPersonalHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM personal_history WHERE user_id = ?",
      [userId]
    );

    res.json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// UPDATE
exports.updatePersonalHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      diet,
      appetite_weight_change,
      sleep,
      bowel_bladder,
      alcohol,
      smoking,
      tobacco,
      iv_drug_use,
      other_addiction,
      safe_practices,
      sexual_orientation,
      partners,
      std_history,
      high_risk_behaviours,
      contraception,
    } = req.body;

    const [result] = await db.query(
      `UPDATE personal_history 
       SET diet=?, appetite_weight_change=?, sleep=?, bowel_bladder=?, alcohol=?, smoking=?, tobacco=?, iv_drug_use=?, other_addiction=?,
           safe_practices=?, sexual_orientation=?, partners=?, std_history=?, high_risk_behaviours=?, contraception=?
       WHERE id=?`,
      [
        diet,
        appetite_weight_change,
        sleep,
        bowel_bladder,
        alcohol,
        smoking,
        tobacco,
        iv_drug_use,
        other_addiction,
        safe_practices,
        sexual_orientation,
        partners,
        std_history,
        high_risk_behaviours,
        contraception,
        id,
      ]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: "Record not found" });

    res.json({ success: true, message: "Personal history updated successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// DELETE
exports.deletePersonalHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM personal_history WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: "Record not found" });

    res.json({
      success: true,
      message: "Personal history deleted successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
