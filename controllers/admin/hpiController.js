const db = require("../../services/database");

// ADD
exports.addHPI = async (req, res) => {
  try {
    const { user_id, patiendillness } = req.body;

    if (!user_id || !patiendillness) {
      return res.status(400).json({
        success: false,
        message: "user_id and patiendillness are required",
      });
    }

    await db.query(
      "INSERT INTO history_present_illness (user_id, patiendillness) VALUES (?, ?)",
      [user_id, patiendillness]
    );

    res.status(201).json({
      success: true,
      message: "History of Present Illness saved successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET BY USER
exports.getHPIByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM history_present_illness WHERE user_id = ?",
      [userId]
    );

    res.json({ success: true, data: result });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// UPDATE
exports.updateHPI = async (req, res) => {
  try {
    const { id } = req.params;
    const { patiendillness } = req.body;

    if (!patiendillness) {
      return res.status(400).json({
        success: false,
        message: "patiendillness is required",
      });
    }

    const [result] = await db.query(
      "UPDATE history_present_illness SET patiendillness = ? WHERE id = ?",
      [patiendillness, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: "Record not found" });

    res.json({ success: true, message: "History updated successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// DELETE
exports.deleteHPI = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM history_present_illness WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: "Record not found" });

    res.json({ success: true, message: "History deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
