const db = require("../../services/database");

// ADD
exports.addGPE = async (req, res) => {
  try {
    const {
      user_id,
      height,
      weight,
      bmi,
      pulse,
      blood_pressure,
      respiratory_rate,
      temperature,
      pallor,
      icterus,
      cyanosis,
      clubbing,
      lymphadenopathy,
      edema,
      remarks
    } = req.body;

    if (!user_id)
      return res.status(400).json({ success:false, message:"user_id is required" });

    await db.query(
      `INSERT INTO general_physical_exam 
      (user_id, height, weight, bmi, pulse, blood_pressure, respiratory_rate, temperature,
       pallor, icterus, cyanosis, clubbing, lymphadenopathy, edema, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        height,
        weight,
        bmi,
        pulse,
        blood_pressure,
        respiratory_rate,
        temperature,
        pallor,
        icterus,
        cyanosis,
        clubbing,
        lymphadenopathy,
        edema,
        remarks
      ]
    );

    res.status(201).json({
      success:true,
      message:"General Physical Examination saved successfully"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// GET BY USER
exports.getGPEByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const [result] = await db.query(
      "SELECT * FROM general_physical_exam WHERE user_id = ?",
      [userId]
    );

    res.json({ success:true, data: result });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// UPDATE
exports.updateGPE = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      height,
      weight,
      bmi,
      pulse,
      blood_pressure,
      respiratory_rate,
      temperature,
      pallor,
      icterus,
      cyanosis,
      clubbing,
      lymphadenopathy,
      edema,
      remarks
    } = req.body;

    const [result] = await db.query(
      `UPDATE general_physical_exam
       SET height=?, weight=?, bmi=?, pulse=?, blood_pressure=?, respiratory_rate=?, temperature=?,
           pallor=?, icterus=?, cyanosis=?, clubbing=?, lymphadenopathy=?, edema=?, remarks=?
       WHERE id=?`,
      [
        height,
        weight,
        bmi,
        pulse,
        blood_pressure,
        respiratory_rate,
        temperature,
        pallor,
        icterus,
        cyanosis,
        clubbing,
        lymphadenopathy,
        edema,
        remarks,
        id
      ]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"General Physical Examination updated successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};

// DELETE
exports.deleteGPE = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM general_physical_exam WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success:false, message:"Record not found" });

    res.json({ success:true, message:"General Physical Examination deleted successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success:false, message:"Server Error" });
  }
};
