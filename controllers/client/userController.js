const db = require("../../services/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sendWhatsApp, sendSMS } = require("../../services/twilioService");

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

// REGISTER USER
exports.registerUser = async (req, res) => {
  try {
    const { full_name, phone, password, personadded  } = req.body;

    if (!full_name || !phone || !password)
      return res.status(400).json({ message: "All fields required" });

    const [existingUser] = await db.query(
      "SELECT id FROM users WHERE phone = ?",
      [phone],
    );

    if (existingUser.length > 0)
      return res.status(400).json({ message: "User already registered" });

    const patientId = await generatePatientId();
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (full_name, phone, password, patientId, personadded) VALUES (?, ?, ?, ?, ?)",
      [full_name, phone, hashedPassword, patientId, personadded],
    );

    // ================= MESSAGE =================
    const message = `Welcome to CuraFlix 🏥

      Patient ID: ${patientId}

      Use this ID for consultations and medical records.

      Stay Healthy 💙`;

    // Send BOTH
    await sendWhatsApp(phone, message);
    await sendSMS(phone, message);

    res.status(201).json({
      message: "User registered successfully",
      patientId,
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// LOGIN USER
exports.loginUser = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password)
      return res.status(400).json({ message: "Phone and password required" });

    const [rows] = await db.query("SELECT * FROM users WHERE phone = ?", [
      phone,
    ]);

    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = rows[0];

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid password" });

    // Create JWT Token
    const token = jwt.sign(
      {
        id: user.id,
        patientId: user.patientId,
        phone: user.phone,
        role: "patient",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        phone: user.phone,
        email: user.email,
        patientId: user.patientId,
        photo: user.photo,
        gender: user.gender,
        age: user.age,
        subscription: user.subscription,
        subscription_start: user.subscription_start,
        subscription_end: user.subscription_end,
      },
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE USER
// UPDATE USER
exports.updateUserDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Fetch OLD VALUES first
    const [existingRows] = await db.query("SELECT * FROM users WHERE id = ?", [
      id,
    ]);

    if (existingRows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const oldUser = existingRows[0];

    // 2. New incoming values
    const { patientId, full_name, gender, age, phone, email } = req.body;

    // 3. Handle image (keep old if not provided)
    const newPhoto = req.file ? `/images/${req.file.filename}` : oldUser.photo;

    // 4. Update by keeping old values for missing fields
    const updatedData = {
      patientId: patientId || oldUser.patientId,
      full_name: full_name || oldUser.full_name,
      gender: gender || oldUser.gender,
      age: age || oldUser.age,
      phone: phone || oldUser.phone,
      email: email || oldUser.email,
      photo: newPhoto,
    };

    // 5. Run update
    await db.query(
      `UPDATE users 
       SET patientId=?, full_name=?, gender=?, age=?, phone=?, email=?, photo=? 
       WHERE id=?`,
      [
        updatedData.patientId,
        updatedData.full_name,
        updatedData.gender,
        updatedData.age,
        updatedData.phone,
        updatedData.email,
        updatedData.photo,
        id,
      ],
    );

    res.json({
      message: "User updated successfully",
      updatedUser: updatedData,
    });
  } catch (err) {
    console.error("UPDATE USER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// FETCH USER DETAILS BY ID
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const [rows] = await db.query(
      "SELECT id, full_name, phone, email, patientId, photo, gender, age, subscription, subscription_start, subscription_end FROM users WHERE id = ?",
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      success: true,
      user: rows[0],
    });
  } catch (err) {
    console.error("FETCH USER ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
