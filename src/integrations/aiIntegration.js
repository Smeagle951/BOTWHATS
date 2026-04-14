const axios = require('axios');
const config = require('../config');

async function askAI(question, context = '') {
  if (!config.ai.providerUrl || !config.ai.apiKey) {
    return null;
  }

  const response = await axios.post(
    config.ai.providerUrl,
    {
      model: config.ai.model,
      messages: [
        {
          role: 'system',
          content:
            'Você é assistente de atendimento WhatsApp de ISP. Seja objetivo, educado e não invente dados.'
        },
        {
          role: 'user',
          content: `Contexto: ${context}\nPergunta: ${question}`
        }
      ],
      temperature: 0.2
    },
    {
      headers: {
        Authorization: `Bearer ${config.ai.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 20000
    }
  );

  return response.data?.choices?.[0]?.message?.content || null;
}

module.exports = { askAI };
