const { sendListMessage, sendMessage, sendButtonsMessage } = require('../services/whatsappService');

const MAIN_MENU_SECTIONS = [
  {
    title: 'Setores',
    rows: [
      { id: 'financeiro', title: 'Financeiro 💰', description: 'Pagamentos, boletos e negociação' },
      { id: 'comercial', title: 'Comercial 🤝', description: 'Planos e contratações' },
      { id: 'suporte', title: 'Suporte Técnico 🛠', description: 'Conexão e suporte técnico' },
      { id: 'segunda_via', title: '2ª Via Boleto 📄', description: 'Solicitar novo boleto' },
      { id: 'cancelamento', title: 'Cancelamento 🚫', description: 'Solicitar cancelamento' },
      { id: 'encerrar', title: 'Encerrar Atendimento ✅', description: 'Finalizar conversa atual' }
    ]
  }
];

async function showMainMenu(to) {
  return sendListMessage(to, {
    header: 'Central de Atendimento',
    body: 'Selecione o setor desejado:',
    sections: MAIN_MENU_SECTIONS,
    buttonLabel: 'Menu principal'
  });
}

async function showFinanceMenu(to) {
  return sendListMessage(to, {
    header: 'Financeiro 💰',
    body: 'Escolha uma opção financeira:',
    sections: [
      {
        title: 'Financeiro',
        rows: [
          { id: 'informar_pagamento', title: 'Informar pagamento', description: 'Enviar comprovante' },
          { id: 'segunda_via', title: 'Segunda via boleto', description: 'Receber nova via' },
          { id: 'renegociar', title: 'Renegociar', description: 'Renegociação de débitos' }
        ]
      }
    ],
    buttonLabel: 'Ver opções'
  });
}

async function askPaymentDate(to) {
  await sendMessage(to, 'Qual a data do pagamento?');
  return sendButtonsMessage(to, 'Escolha uma opção:', [
    { id: 'data_hoje', title: 'Hoje' },
    { id: 'data_ontem', title: 'Ontem' },
    { id: 'data_2dias', title: 'Mais de 2 dias' }
  ]);
}

module.exports = { showMainMenu, showFinanceMenu, askPaymentDate };
