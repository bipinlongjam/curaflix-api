const db = require("../../services/database");

// ADD
exports.addFamilyHistory = async (req, res) => {
  try {
    const { user_id, similar_illness, autoimmune_disease, consanguinity } = req.body;

    if (!user_id)
      return res.status(400).json({ success: false, message: "user_id is required" });

    await db.query(
      `INSERT INTO family_history 
      (user_id, similar_illness, autoimmune_disease, consanguinity)
      VALUES (?, ?, ?, ?)`,
      [user_id, similar_illness, autoimmune_disease, consanguinity]
    );

    res.status(201).json({
      success: true,
      message: "Family history saved successfully",
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// GET BY USER
exports.getFamilyHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM family_history WHERE user_id = ?",
      [userId]
    );

    res.json({ success:true, data: result });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// UPDATE
exports.updateFamilyHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { similar_illness, autoimmune_disease, consanguinity } = req.body;

    const [result] = await db.query(
      `UPDATE family_history
       SET similar_illness=?, autoimmune_disease=?, consanguinity=?
       WHERE id=?`,
      [similar_illness, autoimmune_disease, consanguinity, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"Family history updated successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// DELETE
exports.deleteFamilyHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM family_history WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"Family history deleted successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};
