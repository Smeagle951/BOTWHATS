async function getClienteByTelefone(telefone) {
  return {
    telefone,
    plano: 'Plano Empresarial',
    statusContrato: 'ativo'
  };
}

async function getRelatorioById(id) {
  return {
    id,
    tipo: 'agronomico',
    resumo: 'Endpoint preparado para integração com FortSmart.'
  };
}

module.exports = { getClienteByTelefone, getRelatorioById };
