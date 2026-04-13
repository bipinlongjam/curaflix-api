const db = require("../../services/database");


exports.getFeatures = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, title, description 
      FROM features 
      ORDER BY id ASC
    `);

    res.json(rows);
  } catch (err) {
    console.error("Fetch features error:", err);
    res.status(500).json({ error: "Failed to fetch features" });
  }
};



// =============================
// ADMIN → CREATE FEATURE
// =============================
exports.createFeature = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const sql = `
      INSERT INTO features (title, description)
      VALUES (?, ?)
    `;

    await db.query(sql, [title, description]);

    return res.status(201).json({
      success: true,
      message: "Feature created successfully",
    });
  } catch (err) {
    console.error("Create feature error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to create feature",
    });
  }
};



// =============================
// ADMIN → UPDATE FEATURE
// =============================
exports.updateFeature = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const sql = `
      UPDATE features
      SET title = ?, description = ?
      WHERE id = ?
    `;

    const [result] = await db.query(sql, [title, description, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Feature not found",
      });
    }

    return res.json({
      success: true,
      message: "Feature updated successfully",
    });
  } catch (err) {
    console.error("Update feature error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update feature",
    });
  }
};



// =============================
// ADMIN → DELETE FEATURE
// =============================
exports.deleteFeature = async (req, res) => {
  try {
    const { id } = req.params;

    const sql = `DELETE FROM features WHERE id = ?`;

    const [result] = await db.query(sql, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Feature not found",
      });
    }

    return res.json({
      success: true,
      message: "Feature deleted successfully",
    });
  } catch (err) {
    console.error("Delete feature error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete feature",
    });
  }
};
