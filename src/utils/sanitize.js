function sanitizeText(value) {
  if (!value) return '';
  return String(value).trim().replace(/[<>]/g, '');
}

function normalizePhone(value) {
  if (!value) return '';
  return String(value).replace(/\D/g, '');
}

module.exports = { sanitizeText, normalizePhone };
