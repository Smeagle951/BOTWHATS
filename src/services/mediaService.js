const fs = require('fs');
const path = require('path');
const config = require('../config');
const whatsappApi = require('../integrations/whatsappCloudApi');

async function downloadAndSaveWhatsAppImage(mediaId, fileName) {
  const mediaUrl = await whatsappApi.fetchMediaUrl(mediaId);
  const binary = await whatsappApi.downloadMediaBinary(mediaUrl);
  const fullPath = path.join(config.uploadsDir, fileName);

  await fs.promises.mkdir(config.uploadsDir, { recursive: true });
  await fs.promises.writeFile(fullPath, binary.data);

  return `${config.publicBaseUrl}/uploads/${fileName}`;
}

module.exports = { downloadAndSaveWhatsAppImage };
