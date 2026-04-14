const prisma = require('../models/prismaClient');

async function create(data) {
  return prisma.pagamento.create({ data });
}

module.exports = { create };
