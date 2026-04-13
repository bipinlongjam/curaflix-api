const db = require("../../services/database");

// GET ITEMS (optional filters)
exports.getItems = async (req, res) => {
  try {
    const { specialty_id, sub_specialty_id } = req.query;

    let sql = "SELECT * FROM specialty_items WHERE 1=1";
    let params = [];

    if (specialty_id) {
      sql += " AND specialty_id=?";
      params.push(specialty_id);
    }

    if (sub_specialty_id) {
      sql += " AND sub_specialty_id=?";
      params.push(sub_specialty_id);
    }

    const [rows] = await db.query(sql, params);

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("GET ITEMS ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ADD ITEM
exports.addItem = async (req, res) => {
  try {
    const {
      specialty_id,
      sub_specialty_id,
      item_type,
      item_name,
      description,
      procedure_code,
      complexity_level,
      price
    } = req.body;

    await db.query(
      `INSERT INTO specialty_items 
        (specialty_id, sub_specialty_id, item_type, item_name, description, procedure_code, complexity_level, price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        specialty_id,
        sub_specialty_id,
        item_type,
        item_name,
        description,
        procedure_code,
        complexity_level,
        price
      ]
    );

    res.json({ success: true, message: "Item added successfully" });
  } catch (err) {
    console.error("ADD ITEM ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// UPDATE ITEM
exports.updateItem = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      specialty_id,
      sub_specialty_id,
      item_type,
      item_name,
      description,
      procedure_code,
      complexity_level,
      price
    } = req.body;

    await db.query(
      `UPDATE specialty_items SET 
        specialty_id=?, sub_specialty_id=?, item_type=?, item_name=?, description=?,
        procedure_code=?, complexity_level=?, price=?
       WHERE id=?`,
      [
        specialty_id,
        sub_specialty_id,
        item_type,
        item_name,
        description,
        procedure_code,
        complexity_level,
        price,
        id
      ]
    );

    res.json({ success: true, message: "Item updated successfully" });
  } catch (err) {
    console.error("UPDATE ITEM ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE ITEM
exports.deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM specialty_items WHERE id=?", [id]);

    res.json({ success: true, message: "Item deleted successfully" });
  } catch (err) {
    console.error("DELETE ITEM ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
