const db = require("../../services/database");

// Get parameter list
exports.getParameters = async (req, res) => {
  const [data] = await db.query("SELECT * FROM lab_parameters ORDER BY name ASC");
  res.json({ success: true, data });
};

// Get imaging test list
exports.getImagingTests = async (req, res) => {
  try {
    const [data] = await db.query(
      "SELECT id, name FROM imaging_tests ORDER BY name ASC"
    );
    res.json({ success: true, data });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Add new result
// exports.addLabResult = async (req, res) => {
//   try {
//     const { user_id, parameter_id, value, lab_name, report_date } = req.body;

//     if (!user_id || !parameter_id)
//       return res.status(400).json({ success:false, message:"Missing fields" });

//     await db.query(
//       `INSERT INTO laboratory_results 
//        (user_id, parameter_id, value, lab_name, report_date)
//        VALUES (?, ?, ?, ?, ?)`,
//       [user_id, parameter_id, value, lab_name, report_date]
//     );

//     res.json({ success:true, message:"Lab result added" });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ success:false, message:"Server error" });
//   }
// };

exports.addLabResult = async (req, res) => {
  try {
    const {
      user_id,
      parameter_id,
      img_test_id,
      value,
      lab_name,
      report_date,
    } = req.body;

    if (!user_id) {
      return res
        .status(400)
        .json({ success: false, message: "user_id is required" });
    }

    // ❌ both missing
    if (!parameter_id && !img_test_id) {
      return res.status(400).json({
        success: false,
        message: "Either parameter_id or img_test_id is required",
      });
    }

    // ❌ both present
    if (parameter_id && img_test_id) {
      return res.status(400).json({
        success: false,
        message:
          "Only one of parameter_id or img_test_id is allowed at a time",
      });
    }

    await db.query(
      `INSERT INTO laboratory_results
       (user_id, parameter_id, img_test_id, value, lab_name, report_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        parameter_id || null,
        img_test_id || null,
        value,
        lab_name,
        report_date,
      ]
    );

    res.json({
      success: true,
      message: parameter_id
        ? "Lab result added"
        : "Imaging result added",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get by User
// exports.getLabResultsByUser = async (req, res) => {
//   try {
//     const { userId } = req.params;

//     const [rows] = await db.query(
//       `SELECT 
//          lr.id,
//          lp.name AS parameter,
//          lp.unit AS unit,
//          lr.value,
//          lr.lab_name,
//          lr.report_date
//        FROM laboratory_results lr
//        JOIN lab_parameters lp ON lr.parameter_id = lp.id
//        WHERE lr.user_id = ?
//        ORDER BY lp.name ASC, lr.report_date DESC`,
//       [userId]
//     );

//     res.json({ success: true, data: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ success:false, message:"Server Error" });
//   }
// };

exports.getLabResultsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      `SELECT
         lr.id,
         COALESCE(lp.name, it.name) AS parameter,
         lp.unit AS unit,
         lr.value,
         lr.lab_name,
         lr.report_date,
         CASE
           WHEN lr.img_test_id IS NOT NULL THEN 'IMAGING'
           ELSE 'LAB'
         END AS type
       FROM laboratory_results lr
       LEFT JOIN lab_parameters lp ON lr.parameter_id = lp.id
       LEFT JOIN imaging_tests it ON lr.img_test_id = it.id
       WHERE lr.user_id = ?
       ORDER BY parameter ASC, lr.report_date DESC`,
      [userId]
    );

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// Update
exports.updateLabResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { value, lab_name, report_date } = req.body;

    const [result] = await db.query(
      `UPDATE laboratory_results
       SET value=?, lab_name=?, report_date=?
       WHERE id=?`,
      [value, lab_name, report_date, id]
    );

    if (!result.affectedRows)
      return res.status(404).json({ success:false, message:"Not found" });

    res.json({ success:true, message:"Updated" });
  } catch {
    res.status(500).json({ success:false, message:"Server error" });
  }
};

// Delete
exports.deleteLabResult = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("DELETE FROM laboratory_results WHERE id=?", [id]);
    res.json({ success:true, message:"Deleted" });
  } catch {
    res.status(500).json({ success:false, message:"Server error" });
  }
};
