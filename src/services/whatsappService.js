const whatsappApi = require('../integrations/whatsappCloudApi');

async function sendMessage(to, message) {
  return whatsappApi.send({
    messaging_product: 'whatsapp',
    to,
    type: 'text',
    text: { body: message }
  });
}

async function sendListMessage(to, options) {
  return whatsappApi.send({
    messaging_product: 'whatsapp',
    to,
    type: 'interactive',
    interactive: {
      type: 'list',
      header: { type: 'text', text: options.header || 'Atendimento' },
      body: { text: options.body },
      footer: { text: options.footer || 'Selecione uma opção' },
      action: {
        button: options.buttonLabel || 'Ver opções',
        sections: options.sections
      }
    }
  });
}

async function sendButtonsMessage(to, body, buttons) {
  return whatsappApi.send({
    messaging_product: 'whatsapp',
    to,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: body },
      action: {
        buttons: buttons.map((button) => ({
          type: 'reply',
          reply: {
            id: button.id,
            title: button.title
          }
        }))
      }
    }
  });
}

async function sendImage(to, url, caption = '') {
  return whatsappApi.send({
    messaging_product: 'whatsapp',
    to,
    type: 'image',
    image: { link: url, caption }
  });
}

module.exports = { sendMessage, sendListMessage, sendButtonsMessage, sendImage };
