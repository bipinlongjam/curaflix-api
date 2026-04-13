const db = require("../../services/database");

// ADD
exports.addMOHistory = async (req, res) => {
  try {
    const {
      user_id,
      age_menarche,
      cycle_regularity,
      duration,
      flow,
      lmp,
      gravida_para_abortions,
      mode_delivery,
      complications
    } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: "user_id is required",
      });
    }

    await db.query(
      `INSERT INTO menstrual_obstetric_history 
      (user_id, age_menarche, cycle_regularity, duration, flow, lmp,
       gravida_para_abortions, mode_delivery, complications)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        age_menarche,
        cycle_regularity,
        duration,
        flow,
        lmp,
        gravida_para_abortions,
        mode_delivery,
        complications
      ]
    );

    res.status(201).json({
      success: true,
      message: "Menstrual/Obstetric history saved successfully",
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message: "Server Error" });
  }
};

// GET BY USER
exports.getMOHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM menstrual_obstetric_history WHERE user_id = ?",
      [userId]
    );

    res.json({ success:true, data: result });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message: "Server Error" });
  }
};

// UPDATE
exports.updateMOHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      age_menarche,
      cycle_regularity,
      duration,
      flow,
      lmp,
      gravida_para_abortions,
      mode_delivery,
      complications
    } = req.body;

    const [result] = await db.query(
      `UPDATE menstrual_obstetric_history 
       SET age_menarche=?, cycle_regularity=?, duration=?, flow=?, lmp=?,
           gravida_para_abortions=?, mode_delivery=?, complications=?
       WHERE id=?`,
      [
        age_menarche,
        cycle_regularity,
        duration,
        flow,
        lmp,
        gravida_para_abortions,
        mode_delivery,
        complications,
        id
      ]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"History updated successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// DELETE
exports.deleteMOHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM menstrual_obstetric_history WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"History deleted successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};
