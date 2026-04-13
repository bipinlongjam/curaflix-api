const db = require("../../services/database");

// ------------------------------------
// GET ALL PARAMETERS
// ------------------------------------
exports.getParameters = async (req, res) => {
  try {
    const [data] = await db.query(
      "SELECT id, name, unit FROM lab_parameters ORDER BY name ASC"
    );

    res.json({ success: true, data });
  } catch (err) {
    console.error("GET PARAMETERS ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ------------------------------------
// ADD PARAMETER
// ------------------------------------
exports.addParameter = async (req, res) => {
  try {
    const { name, unit } = req.body;

    if (!name || !unit) {
      return res.status(400).json({
        success: false,
        message: "Parameter name and unit are required",
      });
    }

    await db.query(
      "INSERT INTO lab_parameters (name, unit) VALUES (?, ?)",
      [name.trim(), unit.trim()]
    );

    res.json({
      success: true,
      message: "Parameter added successfully",
    });
  } catch (err) {
    console.error("ADD PARAMETER ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ------------------------------------
// UPDATE PARAMETER
// ------------------------------------
exports.updateParameter = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, unit } = req.body;

    if (!name || !unit) {
      return res.status(400).json({
        success: false,
        message: "Parameter name and unit are required",
      });
    }

    const [result] = await db.query(
      "UPDATE lab_parameters SET name=?, unit=? WHERE id=?",
      [name.trim(), unit.trim(), id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Parameter not found",
      });
    }

    res.json({
      success: true,
      message: "Updated successfully",
    });
  } catch (err) {
    console.error("UPDATE PARAMETER ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ------------------------------------
// DELETE PARAMETER
// ------------------------------------
exports.deleteParameter = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM lab_parameters WHERE id=?",
      [id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Parameter not found",
      });
    }

    res.json({
      success: true,
      message: "Deleted successfully",
    });
  } catch (err) {
    console.error("DELETE PARAMETER ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
