const db = require("../../services/database");


exports.getImagingTests = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT id, name, output_result 
       FROM imaging_tests
       ORDER BY name ASC`
    );

    res.json({
      success: true,
      message: "Imaging tests fetched successfully",
      data: rows
    });

  } catch (error) {
    console.error("Get Imaging Tests Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

exports.addImagingTest = async (req, res) => {
  try {
    const { name, output_result } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Imaging test name is required'
      });
    }

    const [result] = await db.execute(
      `INSERT INTO imaging_tests (name, output_result) VALUES (?, ?)`,
      [name, output_result || null]
    );

    res.status(201).json({
      success: true,
      message: 'Imaging test added successfully',
      data: {
        id: result.insertId,
        name,
        output_result: output_result || null
      }
    });

  } catch (error) {
    console.error('Add Imaging Test Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};


/**
 * ✏️ EDIT Imaging Test
 * PUT /api/imaging-tests/:id
 */
exports.updateImagingTest = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, output_result } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Imaging test ID is required'
      });
    }

    const [existing] = await db.execute(
      `SELECT id FROM imaging_tests WHERE id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Imaging test not found'
      });
    }

    await db.execute(
      `UPDATE imaging_tests 
       SET name = COALESCE(?, name),
           output_result = COALESCE(?, output_result)
       WHERE id = ?`,
      [name, output_result, id]
    );

    res.json({
      success: true,
      message: 'Imaging test updated successfully'
    });

  } catch (error) {
    console.error('Update Imaging Test Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};


/**
 * 🗑 DELETE Imaging Test
 * DELETE /api/imaging-tests/:id
 */
exports.deleteImagingTest = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.execute(
      `SELECT id FROM imaging_tests WHERE id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Imaging test not found'
      });
    }

    await db.execute(
      `DELETE FROM imaging_tests WHERE id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Imaging test deleted successfully'
    });

  } catch (error) {
    console.error('Delete Imaging Test Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};