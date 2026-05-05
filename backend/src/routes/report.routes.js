const express = require('express');
const reportController = require('../controllers/report.controller');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/', asyncHandler(reportController.getReports));
router.delete('/:id', asyncHandler(reportController.deleteReport));

module.exports = router;
