const prisma = require('../models/prismaClient');

async function findOpenByClient(clienteId) {
  return prisma.atendimento.findFirst({
    where: { clienteId, status: 'aberto' },
    orderBy: { createdAt: 'desc' }
  });
}

async function create(data) {
  return prisma.atendimento.create({ data });
}

async function update(id, data) {
  return prisma.atendimento.update({ where: { id }, data });
}

module.exports = { findOpenByClient, create, update };
