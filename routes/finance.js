const express = require('express'); const router = express.Router();
const { listProviders, calculate } = require('../controllers/financeController');
router.get('/providers', listProviders);
router.post('/calculate', calculate);
module.exports = router;
