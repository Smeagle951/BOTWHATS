const { Router } = require('express');
const { verifyWebhook, receiveWebhook } = require('../controllers/webhookController');

const router = Router();

router.get('/webhook', verifyWebhook);
router.post('/webhook', receiveWebhook);

module.exports = router;
