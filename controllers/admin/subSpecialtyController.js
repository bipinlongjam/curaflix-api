const db = require("../../services/database");

// GET SUB-SPECIALTIES
exports.getSubSpecialties = async (req, res) => {
  try {
    const { specialty_id } = req.query;

    const [rows] = await db.query(
      "SELECT * FROM sub_specialties WHERE specialty_id=? ORDER BY name",
      [specialty_id]
    );

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("GET SUBSPECIALTY ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ADD SUB-SPECIALTY
exports.addSubSpecialty = async (req, res) => {
  try {
    const { specialty_id, name } = req.body;

    await db.query(
      "INSERT INTO sub_specialties (specialty_id, name) VALUES (?, ?)",
      [specialty_id, name]
    );

    res.json({ success: true, message: "Sub-specialty added successfully" });
  } catch (err) {
    console.error("ADD SUBSPECIALTY ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// UPDATE SUB-SPECIALTY
exports.updateSubSpecialty = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    await db.query(
      "UPDATE sub_specialties SET name=? WHERE id=?",
      [name, id]
    );

    res.json({ success: true, message: "Sub-specialty updated successfully" });
  } catch (err) {
    console.error("UPDATE SUBSPECIALTY ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE SUB-SPECIALTY
exports.deleteSubSpecialty = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM sub_specialties WHERE id=?", [id]);

    res.json({ success: true, message: "Sub-specialty deleted successfully" });
  } catch (err) {
    console.error("DELETE SUBSPECIALTY ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
