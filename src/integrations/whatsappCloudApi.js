const axios = require('axios');
const config = require('../config');

const api = axios.create({
  baseURL: `https://graph.facebook.com/${config.whatsapp.apiVersion}`,
  headers: {
    Authorization: `Bearer ${config.whatsapp.token}`,
    'Content-Type': 'application/json'
  },
  timeout: 15000
});

function ensureConfig() {
  if (!config.whatsapp.token || !config.whatsapp.phoneNumberId) {
    throw new Error('Configuração WhatsApp ausente (token ou phone_number_id).');
  }
}

async function send(payload) {
  ensureConfig();
  return api.post(`/${config.whatsapp.phoneNumberId}/messages`, payload);
}

async function fetchMediaUrl(mediaId) {
  ensureConfig();
  const { data } = await api.get(`/${mediaId}`);
  return data.url;
}

async function downloadMediaBinary(url) {
  ensureConfig();
  return axios.get(url, {
    responseType: 'arraybuffer',
    headers: { Authorization: `Bearer ${config.whatsapp.token}` },
    timeout: 30000
  });
}

module.exports = { send, fetchMediaUrl, downloadMediaBinary };
