const db = require("../../services/database");

exports.getAllMessages = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, name, email, message, is_read, created_at
      FROM contact_messages
      ORDER BY created_at DESC
    `);

    return res.json({
      success: true,
      messages: rows,
    });

  } catch (err) {
    console.error("Fetch messages error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};

exports.openMessage = async (req, res) => {
  try {
    const { id } = req.params;

    // mark as read
    await db.query(
      `UPDATE contact_messages 
       SET is_read = 'YES' 
       WHERE id = ?`,
      [id]
    );

    // get message
    const [rows] = await db.query(
      `SELECT id, name, email, message, is_read, created_at
       FROM contact_messages
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    return res.json({
      success: true,
      message: rows[0],
    });

  } catch (err) {
    console.error("Open message error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to open message",
    });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if message exists
    const [rows] = await db.query(
      `SELECT id FROM contact_messages WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // Delete message
    await db.query(
      `DELETE FROM contact_messages WHERE id = ?`,
      [id]
    );

    return res.json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (err) {
    console.error("Delete message error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to delete message",
    });
  }
};