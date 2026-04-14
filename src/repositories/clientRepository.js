const prisma = require('../models/prismaClient');

async function findByPhone(telefone) {
  return prisma.cliente.findUnique({ where: { telefone } });
}

async function create(data) {
  return prisma.cliente.create({ data });
}

async function update(id, data) {
  return prisma.cliente.update({ where: { id }, data });
}

module.exports = { findByPhone, create, update };
