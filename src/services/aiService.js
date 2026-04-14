const { askAI } = require('../integrations/aiIntegration');

const fallbackPatterns = [
  /boleto/i,
  /plano/i,
  /vencimento/i,
  /pagamento/i,
  /contrato/i
];

async function getSmartAnswer(input, context) {
  const eligible = fallbackPatterns.some((p) => p.test(input));
  if (!eligible) return null;

  try {
    return await askAI(input, context);
  } catch {
    return null;
  }
}

module.exports = { getSmartAnswer };
