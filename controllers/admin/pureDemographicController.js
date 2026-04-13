const db = require("../../services/database");

// -------------------------------------
// GET BY USER ID
// -------------------------------------
exports.getDemographicByUser = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" });
    }

    const sql = `
      SELECT 
        user_id,
        name,
        age,
        sex,
        address,
        occupation,
        marital_status,
        religion,
        socioeconomic_status,
        reliability_of_information,
        updated_at
      FROM user_demographics
      WHERE user_id = ?
      LIMIT 1
    `;

    const [rows] = await db.query(sql, [userId]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "No demographic record found" });
    }

    return res.json({ success: true, data: rows[0] });

  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error", error });
  }
};

// -------------------------------------
// ADD DEMOGRAPHIC
// -------------------------------------
exports.addDemographic = async (req, res) => {
  try {
    const {
      user_id,
      name,
      age,
      sex,
      address,
      occupation,
      marital_status,
      religion,
      socioeconomic_status,
      reliability_of_information
    } = req.body;

    if (!user_id) {
      return res.status(400).json({ success: false, message: "user_id is required" });
    }

    const sql = `
      INSERT INTO user_demographics 
      (user_id, name, age, sex, address, occupation, marital_status, religion, socioeconomic_status, reliability_of_information)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      user_id,
      name || null,
      age || null,
      sex || null,
      address || null,
      occupation || null,
      marital_status || null,
      religion || null,
      socioeconomic_status || null,
      reliability_of_information ?? 1
    ]);

    return res.status(201).json({
      success: true,
      message: "Demographic record added successfully",
      demographic_id: result.insertId
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error", error });
  }
};

// -------------------------------------
// UPDATE DEMOGRAPHIC
// -------------------------------------

 exports.updateDemographic = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" });
    }

    const {
      name,
      age,
      sex,
      address,
      occupation,
      marital_status,
      religion,
      socioeconomic_status,
      reliability_of_information
    } = req.body;

    // Optional validation only for marital_status
    const allowedMarital = ["Single", "Married", "Divorced", "Widowed"];

    if (marital_status && !allowedMarital.includes(marital_status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid marital_status"
      });
    }

    const sql = `
      UPDATE user_demographics
      SET 
        name = COALESCE(?, name),
        age = COALESCE(?, age),
        sex = COALESCE(?, sex),
        address = COALESCE(?, address),
        occupation = COALESCE(?, occupation),
        marital_status = COALESCE(?, marital_status),
        religion = COALESCE(?, religion),
        socioeconomic_status = COALESCE(?, socioeconomic_status),
        reliability_of_information = COALESCE(?, reliability_of_information)
      WHERE user_id = ?
    `;

    const [result] = await db.query(sql, [
      name ?? null,
      age ?? null,
      sex ?? null,
      address ?? null,
      occupation ?? null,
      marital_status ?? null,
      religion ?? null,
      socioeconomic_status ?? null,
      reliability_of_information ?? null,
      userId
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found"
      });
    }

    return res.json({
      success: true,
      message: "Demographic updated successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error
    });
  }
};
// -------------------------------------
// DELETE DEMOGRAPHIC
// -------------------------------------
exports.deleteDemographic = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" });
    }

    const sql = `DELETE FROM user_demographics WHERE user_id = ?`;

    const [result] = await db.query(sql, [userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }

    return res.json({ success: true, message: "Demographic deleted successfully" });

  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error", error });
  }
};
