const express = require('express');
const analyzeController = require('../controllers/analyze.controller');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.post('/', asyncHandler(analyzeController.analyzeUrl));
router.post('/export', asyncHandler(analyzeController.exportReport));

module.exports = router;
