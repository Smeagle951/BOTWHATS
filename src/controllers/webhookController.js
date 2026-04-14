const config = require('../config');
const logger = require('../utils/logger');
const { processIncomingMessage } = require('../services/botService');

function verifyWebhook(req, res) {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === config.whatsapp.verifyToken) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
}

async function receiveWebhook(req, res) {
  try {
    const entry = req.body?.entry?.[0];
    const change = entry?.changes?.[0];
    const messages = change?.value?.messages || [];

    for (const message of messages) {
      await processIncomingMessage(message);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    logger.error('Erro no webhook:', error.message);
    return res.status(500).json({ error: 'Falha ao processar webhook.' });
  }
}

module.exports = { verifyWebhook, receiveWebhook };
