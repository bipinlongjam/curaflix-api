const db = require("../../services/database");

// ADD
exports.addTravelHistory = async (req, res) => {
  try {
    const { user_id, travel_details } = req.body;

    if (!user_id)
      return res
        .status(400)
        .json({ success: false, message: "user_id is required" });

    // CHECK IF RECORD EXISTS
    const [existing] = await db.query(
      "SELECT id FROM travel_history WHERE user_id = ? LIMIT 1",
      [user_id]
    );

    if (existing.length > 0) {
      // UPDATE INSTEAD OF INSERT
      await db.query(
        "UPDATE travel_history SET travel_details = ? WHERE user_id = ?",
        [travel_details, user_id]
      );

      return res.json({
        success: true,
        message: "Travel history updated successfully",
      });
    }

    // INSERT NEW
    await db.query(
      "INSERT INTO travel_history (user_id, travel_details) VALUES (?, ?)",
      [user_id, travel_details]
    );

    res.status(201).json({
      success: true,
      message: "Travel history saved successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET BY USER
exports.getTravelHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM travel_history WHERE user_id = ?",
      [userId]
    );

    res.json({ success:true, data: result });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// UPDATE
exports.updateTravelHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { travel_details } = req.body;

    const [result] = await db.query(
      `UPDATE travel_history
       SET travel_details=?
       WHERE id=?`,
      [travel_details, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"Travel history updated successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// DELETE
exports.deleteTravelHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM travel_history WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"Travel history deleted successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};
