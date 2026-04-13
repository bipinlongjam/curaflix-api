const db = require("../../services/database");



exports.getDemographicByUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId)
      return res.status(400).json({ success: false, message: "userId is required" });

    const sql = `
      SELECT 
        u.full_name AS name,
        u.age,
        u.gender AS sex,
        d.address,
        d.occupation,
        d.marital_status,
        d.religion,
        d.socioeconomic_status,
        d.reliability_of_information,
        d.created_at,
        d.updated_at
      FROM users u
      LEFT JOIN user_demographics d ON d.user_id = u.id
      WHERE u.id = ?
      LIMIT 1
    `;

    db.query(sql, [userId], (err, result) => {
      if (err) return res.status(500).json({ success: false, message: "DB Error", err });

      if (!result.length)
        return res.status(404).json({ success: false, message: "No record found" });

      return res.json({
        success: true,
        data: result[0],
      });
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error });
  }
};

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

    console.log(req.body);
    if (!user_id)
      return res.status(400).json({ success: false, message: "user_id is required" });

    const userSql = `
      UPDATE users 
      SET 
        full_name = COALESCE(?, full_name),
        age = COALESCE(?, age),
        gender = COALESCE(?, gender)
      WHERE id = ?
    `;

    db.query(userSql, [name, age, sex, user_id], (err) => {
      if (err) return res.status(500).json({ success: false, message: "DB Error", err });

      // Insert demographics
      const sql = `
        INSERT INTO user_demographics 
        (user_id, address, occupation, marital_status, religion, socioeconomic_status, reliability_of_information)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          user_id,
          address || null,
          occupation || null,
          marital_status || null,
          religion || null,
          socioeconomic_status || null,
          reliability_of_information ?? 1
        ],
        (err2, result) => {
          if (err2) return res.status(500).json({ success: false, message: "DB Error", err2 });

          return res.status(201).json({
            success: true,
            message: "Demographic & user data added successfully",
            demographic_id: result.insertId
          });
        }
      );
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error });
  }
};

exports.updateDemographic = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId)
      return res.status(400).json({ success: false, message: "userId is required" });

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
    console.log(req.body);
    // Update users table
    const userSql = `
      UPDATE users
      SET 
        full_name = COALESCE(?, full_name),
        age = COALESCE(?, age),
        gender = COALESCE(?, gender)
      WHERE id = ?
    `;

    db.query(userSql, [name, age, sex, userId], (err) => {
      if (err) return res.status(500).json({ success: false, message: "DB Error", err });

      // Update demographic
      const sql = `
        UPDATE user_demographics
        SET 
          address = COALESCE(?, address),
          occupation = COALESCE(?, occupation),
          marital_status = COALESCE(?, marital_status),
          religion = COALESCE(?, religion),
          socioeconomic_status = COALESCE(?, socioeconomic_status),
          reliability_of_information = COALESCE(?, reliability_of_information)
          updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
      `;

      db.query(
        sql,
        [
          address ?? null,
          occupation ?? null,
          marital_status ?? null,
          religion ?? null,
          socioeconomic_status ?? null,
          reliability_of_information ?? null,
          userId
        ],
        (err2, result) => {
          if (err2) return res.status(500).json({ success: false, message: "DB Error", err2 });

          if (result.affectedRows === 0)
            return res.status(404).json({ success: false, message: "Demographic record not found" });

          return res.json({
            success: true,
            message: "User & Demographic updated successfully"
          });
        }
      );
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error });
  }
};

exports.deleteDemographic = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId)
      return res.status(400).json({ success: false, message: "userId is required" });

    const sql = `DELETE FROM user_demographics WHERE user_id = ?`;

    db.query(sql, [userId], (err, result) => {
      if (err) return res.status(500).json({ success: false, message: "DB Error", err });

      if (result.affectedRows === 0)
        return res.status(404).json({ success: false, message: "No demographic record found" });

      return res.json({
        success: true,
        message: "Demographic record deleted successfully"
      });
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error });
  }
};
