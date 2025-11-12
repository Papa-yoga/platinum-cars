const express = require('express');
const router = express.Router();
const { login, createUser, listUsers } = require('../controllers/usersController');

router.post('/login', login);
router.post('/create', createUser);
router.get('/list', listUsers);

module.exports = router;
