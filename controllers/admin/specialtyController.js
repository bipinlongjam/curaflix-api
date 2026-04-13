const db = require("../../services/database");

// GET ALL SPECIALTIES
exports.getSpecialties = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM specialties ORDER BY name");
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("GET SPECIALTIES ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ADD SPECIALTY
exports.addSpecialty = async (req, res) => {
  try {
    const { name } = req.body;

    await db.query("INSERT INTO specialties (name) VALUES (?)", [name]);

    res.json({ success: true, message: "Specialty added successfully" });
  } catch (err) {
    console.error("ADD SPECIALTY ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// UPDATE SPECIALTY
exports.updateSpecialty = async (req, res) => {
  try {
    const { name } = req.body;
    const { id } = req.params;

    await db.query("UPDATE specialties SET name=? WHERE id=?", [name, id]);

    res.json({ success: true, message: "Specialty updated successfully" });
  } catch (err) {
    console.error("UPDATE SPECIALTY ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE SPECIALTY
exports.deleteSpecialty = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM specialties WHERE id=?", [id]);

    res.json({ success: true, message: "Specialty deleted successfully" });
  } catch (err) {
    console.error("DELETE SPECIALTY ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
