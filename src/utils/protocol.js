const { v4: uuidv4 } = require('uuid');

function generateProtocol() {
  return uuidv4();
}

module.exports = { generateProtocol };
