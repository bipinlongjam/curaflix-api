const express = require("express");
const router = express.Router();

const {
    getImagingTests,
  addImagingTest,
  updateImagingTest,
  deleteImagingTest
} = require('../../controllers/admin/imagingTestsController.js');


router.get('/get', getImagingTests);
router.post('/', addImagingTest);
router.put('/:id', updateImagingTest);
router.delete('/:id', deleteImagingTest);

module.exports = router;
