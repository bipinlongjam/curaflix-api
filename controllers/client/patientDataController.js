const db = require("../../services/database");
const client = require("../../services/openaiClient");
const genAI = require("../../services/geminiClient");

exports.getUserDemographics = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "user_id is required",
      });
    }

    const [rows] = await db.query(
      "SELECT * FROM user_demographics WHERE user_id = ? LIMIT 1",
      [userId],
    );

    if (!rows || rows.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Demographic data not found for this user",
      });
    }

    return res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching demographics:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

exports.getChiefComplaints = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "user_id is required",
      });
    }

    const [rows] = await db.query(
      "SELECT * FROM chief_complaints WHERE user_id = ?",
      [userId],
    );

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No Chief complaints found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching chief complaints:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

exports.getHistoryPresentIllness = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId)
      return res
        .status(400)
        .json({ success: false, message: "user_id is required" });

    const [rows] = await db.query(
      "SELECT * FROM history_present_illness WHERE user_id = ?",
      [userId],
    );

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No illness history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Present Illness Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getTreatmentHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM treatment_history WHERE user_id = ?",
      [userId],
    );

    // ✅ NO ERROR — just a message + empty data
    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No treatment history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Treatment History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getPersonalHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM patient_history WHERE user_id = ?",
      [userId],
    );

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No personal history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Personal History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM personal_history WHERE user_id = ?",
      [userId],
    );

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No  history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getMenstrualObstetricHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM menstrual_obstetric_history WHERE user_id = ?",
      [userId],
    );

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No mensuration history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Menstrual History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getFamilyHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM family_history WHERE user_id = ?",
      [userId],
    );

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No Family history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Family History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getDrugHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM drug_history WHERE user_id = ?",
      [userId],
    );

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No drug history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Drug History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getAllergyHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM allergy_history WHERE user_id = ?",
      [userId],
    );
    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No Allergy history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Allergy History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getImmunizationHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM immunization_history WHERE user_id = ?",
      [userId],
    );

    // ✅ NO ERROR — just a message + empty array
    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No immunization history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Immunization History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getTravelHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM travel_history WHERE user_id = ?",
      [userId],
    );

    // ✅ NO ERROR — normal empty state
    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No travel history found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Travel History Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getGeneralPhysicalExam = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM general_physical_exam WHERE user_id = ?",
      [userId],
    );

    // ✅ NO ERROR — normal empty state
    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No exam data found",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (e) {
    console.error("Physical Exam Error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: e.message,
    });
  }
};

exports.getGroupedLabHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const [rows] = await db.query(
      `
      SELECT
        lr.id,
        lr.user_id,
        lr.parameter_id,
        lr.img_test_id,

        -- Resolve test name dynamically
        COALESCE(lp.name, it.name) AS test_name,
        lp.unit,

        lr.value,
        lr.lab_name,
        lr.report_date,
        lr.created_at

      FROM laboratory_results lr

      LEFT JOIN lab_parameters lp 
        ON lp.id = lr.parameter_id

      LEFT JOIN imaging_tests it 
        ON it.id = lr.img_test_id

      WHERE lr.user_id = ?

      ORDER BY test_name ASC, lr.report_date DESC
      `,
      [userId],
    );

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No laboratory data found",
        data: [],
      });
    }

    // 🔥 GROUP RESULTS BY TEST (LAB / IMAGING)
    const groupedData = rows.reduce((acc, row) => {
      const key = row.parameter_id
        ? `param_${row.parameter_id}`
        : `img_${row.img_test_id}`;

      if (!acc[key]) {
        acc[key] = {
          test_id: row.parameter_id || row.img_test_id,
          test_type: row.parameter_id ? "LAB" : "IMAGING",
          test_name: row.test_name || "Unknown Test",
          unit: row.unit || null,
          results: [],
        };
      }

      acc[key].results.push({
        id: row.id,
        value: row.value,
        lab_name: row.lab_name,
        report_date: row.report_date,
        created_at: row.created_at,
      });

      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      data: Object.values(groupedData),
    });
  } catch (error) {
    console.error("Grouped Lab History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// exports.getFullMedicalReport = async (req, res) => {
//   try {
//     const { userId } = req.params;

//     if (!userId) {
//       return res.status(400).json({
//         success: false,
//         message: "userId is required",
//       });
//     }

//     // Helper function
//     const fetchData = async (query) => {
//       const [rows] = await db.query(query, [userId]);
//       return rows || [];
//     };

//     const report = {
//       demographics: await fetchData(
//         "SELECT * FROM user_demographics WHERE user_id = ? LIMIT 1",
//       ),

//       chiefComplaints: await fetchData(
//         "SELECT * FROM chief_complaints WHERE user_id = ?",
//       ),

//       presentIllness: await fetchData(
//         "SELECT * FROM history_present_illness WHERE user_id = ?",
//       ),

//       treatmentHistory: await fetchData(
//         "SELECT * FROM treatment_history WHERE user_id = ?",
//       ),

//       personalHistory: await fetchData(
//         "SELECT * FROM personal_history WHERE user_id = ?",
//       ),

//       menstrualHistory: await fetchData(
//         "SELECT * FROM menstrual_obstetric_history WHERE user_id = ?",
//       ),

//       familyHistory: await fetchData(
//         "SELECT * FROM family_history WHERE user_id = ?",
//       ),

//       drugHistory: await fetchData(
//         "SELECT * FROM drug_history WHERE user_id = ?",
//       ),

//       allergyHistory: await fetchData(
//         "SELECT * FROM allergy_history WHERE user_id = ?",
//       ),

//       immunizationHistory: await fetchData(
//         "SELECT * FROM immunization_history WHERE user_id = ?",
//       ),

//       travelHistory: await fetchData(
//         "SELECT * FROM travel_history WHERE user_id = ?",
//       ),

//       physicalExam: await fetchData(
//         "SELECT * FROM general_physical_exam WHERE user_id = ?",
//       ),
//     };

//     return res.status(200).json({
//       success: true,
//       data: report,
//     });
//   } catch (error) {
//     console.error("Full Medical Report Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//       error: error.message,
//     });
//   }
// };

exports.getFullMedicalReport = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const fetchData = async (query) => {
      const [rows] = await db.query(query, [userId]);
      return rows || [];
    };

    /* ================= NORMAL DATA ================= */
    const report = {
      demographics: await fetchData(
        "SELECT * FROM user_demographics WHERE user_id = ? LIMIT 1"
      ),

      chiefComplaints: await fetchData(
        "SELECT * FROM chief_complaints WHERE user_id = ?"
      ),

      presentIllness: await fetchData(
        "SELECT * FROM history_present_illness WHERE user_id = ?"
      ),

      treatmentHistory: await fetchData(
        "SELECT * FROM treatment_history WHERE user_id = ?"
      ),

      personalHistory: await fetchData(
        "SELECT * FROM personal_history WHERE user_id = ?"
      ),

      menstrualHistory: await fetchData(
        "SELECT * FROM menstrual_obstetric_history WHERE user_id = ?"
      ),

      familyHistory: await fetchData(
        "SELECT * FROM family_history WHERE user_id = ?"
      ),

      drugHistory: await fetchData(
        "SELECT * FROM drug_history WHERE user_id = ?"
      ),

      allergyHistory: await fetchData(
        "SELECT * FROM allergy_history WHERE user_id = ?"
      ),

      immunizationHistory: await fetchData(
        "SELECT * FROM immunization_history WHERE user_id = ?"
      ),

      travelHistory: await fetchData(
        "SELECT * FROM travel_history WHERE user_id = ?"
      ),

      physicalExam: await fetchData(
        "SELECT * FROM general_physical_exam WHERE user_id = ?"
      ),
    };

    /* ================= LAB + IMAGING DATA ================= */
    const [labRows] = await db.query(
      `
      SELECT
        lr.id,
        lr.user_id,
        lr.parameter_id,
        lr.img_test_id,
        COALESCE(lp.name, it.name) AS test_name,
        lp.unit,
        lr.value,
        lr.lab_name,
        lr.report_date,
        lr.created_at

      FROM laboratory_results lr

      LEFT JOIN lab_parameters lp 
        ON lp.id = lr.parameter_id

      LEFT JOIN imaging_tests it 
        ON it.id = lr.img_test_id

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
          test_id: row.parameter_id || row.img_test_id,
          test_type: row.parameter_id ? "LAB" : "IMAGING",
          test_name: row.test_name,
          unit: row.unit,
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

    report.labData = Object.values(groupedLab);

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error("Full Medical Report Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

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
       1️⃣ Check cached AI summary
    ------------------------------------------------ */
    const [existing] = await db.query(
      "SELECT summary FROM ai_health_summary WHERE user_id = ?",
      [userId],
    );

    if (existing.length && refresh !== "true") {
      return res.status(200).json({
        success: true,
        summary: existing[0].summary,
        source: "database",
      });
    }

    /* ------------------------------------------------
       2️⃣ Fetch Patient Clinical Data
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
       3️⃣ Fetch & Group LAB + IMAGING Data (SAFE)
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
        lr.report_date,
        lr.created_at

      FROM laboratory_results lr

      LEFT JOIN lab_parameters lp 
        ON lp.id = lr.parameter_id

      LEFT JOIN imaging_tests it 
        ON it.id = lr.img_test_id

      WHERE lr.user_id = ?

      ORDER BY test_name ASC, lr.report_date DESC
      `,
      [userId],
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

    /* ------------------------------------------------
       4️⃣ Normalize Lab Data for AI
    ------------------------------------------------ */
    const laboratory = Object.values(groupedLab).map((test) => ({
      test_name: test.test_name,
      test_type: test.test_type,
      unit: test.unit,
      latest_result: test.results[0] || null,
      recent_history: test.results.slice(0, 3),
    }));

    data.laboratory = laboratory;

    /* ------------------------------------------------
       5️⃣ AI Prompt (MEDICALLY SAFE)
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

    
    const aiResponse = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [{ role: "user", content: prompt }],
    });

    const summary = aiResponse.choices[0].message.content;

    await db.query(
      `
      INSERT INTO ai_health_summary (user_id, summary)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE summary = VALUES(summary)
      `,
      [userId, summary],
    );

    return res.status(200).json({
      success: true,
      summary,
      source: "ai",
    });
  } catch (error) {
    console.error("AI Summary Error:", error);
    return res.status(500).json({
      success: false,
      message: "AI summary generation failed",
      error: error.message,
    });
  }
};
