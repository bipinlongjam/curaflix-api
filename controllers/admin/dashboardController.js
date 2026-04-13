const db = require("../../services/database");

// -------------------------------------
// ADMIN DASHBOARD STATS
// -------------------------------------
exports.getAdminDashboard = async (req, res) => {
  try {
    const sql = `
      SELECT 
        COUNT(*) AS total_users,

        SUM(
          CASE 
            WHEN subscription_end IS NOT NULL 
            AND subscription_end >= CURDATE() 
            THEN 1 ELSE 0 
          END
        ) AS active_users,

        SUM(
          CASE 
            WHEN subscription_end IS NULL 
            OR subscription_end < CURDATE() 
            THEN 1 ELSE 0 
          END
        ) AS inactive_users,

        SUM(
          CASE 
            WHEN DATE(created_at) = CURDATE() 
            THEN 1 ELSE 0 
          END
        ) AS today_enrolled_users

      FROM users
    `;

    const [rows] = await db.query(sql);

    return res.json({
      success: true,
      data: rows[0]
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error
    });
  }
};

// controllers/admin/adminDashboardController.js

exports.getTodayEnrolledUsers = async (req, res) => {
  try {
    const sql = `
      SELECT id, full_name, phone, email, created_at
      FROM users
      WHERE DATE(created_at) = CURDATE()
      ORDER BY created_at DESC
    `;

    const [rows] = await db.query(sql);

    return res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error
    });
  }
};