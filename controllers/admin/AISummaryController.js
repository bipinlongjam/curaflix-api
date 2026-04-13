const db = require('../../services/database')
const client = require("../../services/openaiClient");

exports.generateAISummary = async (req, res) => {
  try {
    const { userId } = req.params;
    const { refresh } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "user_id is required",
      });
    }

    /* ------------------------------------------------
       1️⃣ Check cached summary (Admin can refresh)
    ------------------------------------------------ */
    const [existing] = await db.query(
      "SELECT summary FROM ai_health_summary WHERE user_id = ?",
      [userId]
    );

    if (existing.length && refresh !== "true") {
      return res.json({
        success: true,
        summary: existing[0].summary,
        source: "database",
      });
    }

    /* ------------------------------------------------
       2️⃣ Fetch Clinical Data
    ------------------------------------------------ */
    const queries = {
      demographics: "SELECT * FROM user_demographics WHERE user_id=? LIMIT 1",
      chief: "SELECT * FROM chief_complaints WHERE user_id=?",
      hpi: "SELECT * FROM history_present_illness WHERE user_id=?",
      treatment: "SELECT * FROM treatment_history WHERE user_id=?",
      history: "SELECT * FROM personal_history WHERE user_id=?",
      personal: "SELECT * FROM patient_history WHERE user_id=?",
      menstrual: "SELECT * FROM menstrual_obstetric_history WHERE user_id=?",
      family: "SELECT * FROM family_history WHERE user_id=?",
      drug: "SELECT * FROM drug_history WHERE user_id=?",
      allergy: "SELECT * FROM allergy_history WHERE user_id=?",
      immunization: "SELECT * FROM immunization_history WHERE user_id=?",
      travel: "SELECT * FROM travel_history WHERE user_id=?",
      gpe: "SELECT * FROM general_physical_exam WHERE user_id=?",
    };

    let data = {};
    for (const key in queries) {
      const [rows] = await db.query(queries[key], [userId]);
      data[key] = rows.length === 1 ? rows[0] : rows;
    }

    /* ------------------------------------------------
       3️⃣ Fetch LAB + IMAGING
    ------------------------------------------------ */
    const [labRows] = await db.query(
      `
      SELECT
        lr.parameter_id,
        lr.img_test_id,
        COALESCE(lp.name, it.name) AS test_name,
        lp.unit,
        lr.value,
        lr.lab_name,
        lr.report_date
      FROM laboratory_results lr
      LEFT JOIN lab_parameters lp ON lp.id = lr.parameter_id
      LEFT JOIN imaging_tests it ON it.id = lr.img_test_id
      WHERE lr.user_id = ?
      ORDER BY test_name ASC, lr.report_date DESC
      `,
      [userId]
    );

    const groupedLab = labRows.reduce((acc, row) => {
      const key = row.parameter_id
        ? `param_${row.parameter_id}`
        : `img_${row.img_test_id}`;

      if (!acc[key]) {
        acc[key] = {
          test_name: row.test_name || "Unknown Test",
          test_type: row.parameter_id ? "LAB" : "IMAGING",
          unit: row.unit || null,
          results: [],
        };
      }

      acc[key].results.push({
        value: row.value,
        lab_name: row.lab_name,
        report_date: row.report_date,
      });

      return acc;
    }, {});

    const laboratory = Object.values(groupedLab).map(test => ({
      test_name: test.test_name,
      test_type: test.test_type,
      unit: test.unit,
      latest_result: test.results[0] || null,
      recent_history: test.results.slice(0, 3),
    }));

    data.laboratory = laboratory;

    /* ------------------------------------------------
       4️⃣ AI Prompt
    ------------------------------------------------ */
const prompt = `
You are a clinical documentation assistant supporting physicians.

Generate a concise, physician-grade clinical summary in structured narrative paragraph format.

Rules:
- Do NOT use headings, bullet points, numbering, or section labels.
- Maintain a neutral, objective, hospital-documentation tone.
- Highlight abnormal findings clearly within the narrative when present.
- Do NOT make definitive diagnoses.
- Do NOT provide treatment or management recommendations.
- Do NOT speculate beyond the information provided.
- Only describe laboratory or imaging results factually as documented.
- If information is missing, state that the information is unavailable.

After the main summary, add a clearly separated paragraph beginning exactly with:

AI-Generated Clinical Considerations (For Physician Review Only):

In that paragraph:
- List possible diagnostic considerations based strictly on the provided data.
- Use cautious language such as “may represent,” “consider,” “consistent with,” or “requires clinical correlation.”
- Avoid certainty.
- Do NOT prioritize or rank diagnoses.
- Clearly state that the final diagnosis rests with the supervising physician.

Patient Data:
${JSON.stringify(data, null, 2)}
`;

    /* ------------------------------------------------
       5️⃣ OpenAI Call
    ------------------------------------------------ */
    const aiResponse = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [{ role: "user", content: prompt }],
    });

    const summary = aiResponse.choices[0].message.content;

    /* ------------------------------------------------
       6️⃣ Save / Update
    ------------------------------------------------ */
    await db.query(
      `
      INSERT INTO ai_health_summary (user_id, summary)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE summary = VALUES(summary)
      `,
      [userId, summary]
    );

    return res.json({
      success: true,
      summary,
      source: "ai",
    });

  } catch (error) {
    console.error("Admin AI Summary Error:", error);
    res.status(500).json({
      success: false,
      message: "AI summary generation failed",
    });
  }
};