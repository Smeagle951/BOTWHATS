const path = require('path');

function uploadComprovante(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'Arquivo não enviado.' });
  }

  return res.status(201).json({
    fileName: req.file.filename,
    filePath: `/uploads/${path.basename(req.file.filename)}`
  });
}

module.exports = { uploadComprovante };
