const db = require('../../services/database')


exports.addComplaint = async (req, res) => {
  try {
    const { user_id, complaint } = req.body;

    if (!user_id || !complaint) {
      return res.status(400).json({
        success: false,
        message: "user_id and complaint are required",
      });
    }

    await db.query(
      "INSERT INTO chief_complaints (user_id, complaint) VALUES (?, ?)",
      [user_id, complaint]
    );

    res.status(201).json({
      success: true,
      message: "Complaint added successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// Get Complaints by User
exports.getComplaintsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM chief_complaints WHERE user_id = ?",
      [userId]
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { complaint } = req.body;

    if (!complaint) {
      return res.status(400).json({
        success: false,
        message: "complaint is required",
      });
    }

    const [result] = await db.query(
      "UPDATE chief_complaints SET complaint = ? WHERE id = ?",
      [complaint, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    res.json({
      success: true,
      message: "Complaint updated successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// Delete Complaint
exports.deleteComplaint = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM chief_complaints WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    res.json({
      success: true,
      message: "Complaint deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};