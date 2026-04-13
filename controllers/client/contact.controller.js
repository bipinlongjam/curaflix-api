const db = require("../../services/database");


exports.getMessage = async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM contact_messages`);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};

exports.createMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required",
      });
    }

    const sql = `
      INSERT INTO contact_messages (name, email, message, is_read)
      VALUES (?, ?, ?, 'NO')
    `;

    await db.query(sql, [name, email, message]);

    // ✅ response ALWAYS completes now
    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (err) {
    console.error("Create message error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
};
