const express = require('express');
const router = express.Router();
const { 
    listValuationCompanies, 
    submitValuationRequest, 
    listValuationRequests 
} = require('../controllers/valuationController');

router.get('/companies', listValuationCompanies);
router.post('/request', submitValuationRequest);
router.get('/requests', listValuationRequests);

module.exports = router;
