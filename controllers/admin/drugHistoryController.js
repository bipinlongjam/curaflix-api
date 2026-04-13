const db = require("../../services/database");

// ADD
exports.addDrugHistory = async (req, res) => {
  try {
    const {
      user_id,
      current_medication,
      long_term_drugs,
      otc_drugs,
      alternative_medications
    } = req.body;

    if (!user_id)
      return res.status(400).json({ success:false, message:"user_id is required" });

    await db.query(
      `INSERT INTO drug_history 
      (user_id, current_medication, long_term_drugs, otc_drugs, alternative_medications)
      VALUES (?, ?, ?, ?, ?)`,
      [
        user_id,
        current_medication,
        long_term_drugs,
        otc_drugs,
        alternative_medications
      ]
    );

    res.status(201).json({
      success:true,
      message:"Drug history saved successfully"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// GET BY USER
exports.getDrugHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM drug_history WHERE user_id = ?",
      [userId]
    );

    res.json({ success:true, data: result });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// UPDATE
exports.updateDrugHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      current_medication,
      long_term_drugs,
      otc_drugs,
      alternative_medications
    } = req.body;

    const [result] = await db.query(
      `UPDATE drug_history
       SET current_medication=?, long_term_drugs=?, otc_drugs=?, alternative_medications=?
       WHERE id=?`,
      [
        current_medication,
        long_term_drugs,
        otc_drugs,
        alternative_medications,
        id
      ]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"Drug history updated successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// DELETE
exports.deleteDrugHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM drug_history WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"Drug history deleted successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};
