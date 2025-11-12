const express = require('express'); const router = express.Router();
const { listOffers, createOffer, bookTestDrive } = require('../controllers/offersController');
router.get('/', listOffers);
router.post('/', createOffer);
router.post('/book', bookTestDrive);
module.exports = router;
