
const db = require("../../services/database");
const bcrypt = require("bcryptjs");

const generatePatientId = async () => {
  const prefix = "CUF";

  const [rows] = await db.query(`
    SELECT patientId 
    FROM users 
    WHERE patientId IS NOT NULL
    ORDER BY patientId DESC 
    LIMIT 1
  `);

  if (rows.length === 0) {
    return prefix + "001";
  }

  const lastId = rows[0].patientId;
  let num = parseInt(lastId.replace(prefix, "")) + 1;

  return prefix + String(num).padStart(3, "0");
};

// ===============================
exports.getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM users ORDER BY id DESC");

    res.json({
      success: true,
      users: rows,
    });
  } catch (err) {
    console.error("ADMIN FETCH USERS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);

    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    res.json({ success: true, user: rows[0] });

  } catch (err) {
    console.error("ADMIN FETCH USER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check user exists
    const [user] = await db.query(
      "SELECT id FROM users WHERE id = ?",
      [id]
    );

    if (user.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Delete child records first

    // Payments
    await db.query(
      "DELETE FROM payments WHERE user_id = ?",
      [id]
    );

    // User demographics
    await db.query(
      "DELETE FROM user_demographics WHERE user_id = ?",
      [id]
    );

    // Add more child tables here if they exist
    // await db.query("DELETE FROM appointments WHERE user_id = ?", [id]);
    // await db.query("DELETE FROM medical_records WHERE user_id = ?", [id]);

    // Finally delete user
    await db.query(
      "DELETE FROM users WHERE id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "User deleted successfully"
    });

  } catch (err) {
    console.error("ADMIN DELETE USER ERROR:", err);

    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.addUserDemographic = async (req, res) => {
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

    if (!user_id)
      return res.status(400).json({ success: false, message: "user_id is required" });

    const sql = `
      INSERT INTO user_demographics 
      (user_id, name, age, sex, address, occupation, marital_status, religion, socioeconomic_status, reliability_of_information)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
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
      ],
      (err, result) => {
        if (err) return res.status(500).json({ success: false, message: "DB Error", err });

        res.status(201).json({
          success: true,
          message: "Demographic record added successfully",
          demographic_id: result.insertId
        });
      }
    );

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    let { full_name, email, phone, age, gender } = req.body;

    // convert blank email to NULL
    email = email && email.trim() !== "" ? email : null;

    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const oldUser = rows[0];

    const newPhoto = req.file
      ? `/images/${req.file.filename}`
      : oldUser.photo;

    await db.query(
      `UPDATE users 
       SET full_name = ?, email = ?, phone = ?, age = ?, gender = ?, photo = ?
       WHERE id = ?`,
      [full_name, email, phone, age || null, gender || null, newPhoto, id]
    );

    res.json({
      success: true,
      message: "User updated successfully"
    });

  } catch (err) {
    console.error("UPDATE USER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createUser = async (req, res) => {
  console.log(req.body, "require body");
  try {
    const {
      full_name,
      email,
      phone,
      password,
      subscription,
      agent_name
    } = req.body;
    if (!full_name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, phone and password are required"
      });
    }

    // check if user already exists
    const [existing] = await db.query(
      "SELECT id FROM users WHERE phone = ?",
      [phone]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this phone"
      });
    }

    // ✅ Generate Patient ID using function
    const patientId = await generatePatientId();

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // handle photo
    let photo = null;
    if (req.file) {
      photo = `/images/${req.file.filename}`;
    }

    await db.query(
      `INSERT INTO users 
      (full_name, email, phone, password, patientId, subscription, personadded, photo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        full_name,
        email || null,
        phone,
        hashedPassword,
        patientId,
        subscription || null,
        agent_name || null,
        photo
      ]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully",
      patientId
    });

  } catch (err) {
    console.error("ADMIN CREATE USER ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};