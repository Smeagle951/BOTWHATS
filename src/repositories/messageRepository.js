const prisma = require('../models/prismaClient');

async function create(data) {
  return prisma.mensagem.create({ data });
}

module.exports = { create };
