const express = require('express');
const router = express.Router();
const { listProviders, calculate, getBestOffers } = require('../controllers/financeController');

router.get('/providers', listProviders);
router.post('/calculate', calculate);
router.post('/best-offers', getBestOffers);

module.exports = router;
