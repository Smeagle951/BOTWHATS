const fortsmart = require('../integrations/fortsmartIntegration');
const { normalizePhone } = require('../utils/sanitize');

async function getCliente(req, res) {
  const telefone = normalizePhone(req.params.telefone);
  const data = await fortsmart.getClienteByTelefone(telefone);
  res.json(data);
}

async function getRelatorio(req, res) {
  const data = await fortsmart.getRelatorioById(req.params.id);
  res.json(data);
}

module.exports = { getCliente, getRelatorio };
