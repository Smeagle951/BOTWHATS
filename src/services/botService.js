const path = require('path');
const { generateProtocol } = require('../utils/protocol');
const { sanitizeText, normalizePhone } = require('../utils/sanitize');
const clientRepository = require('../repositories/clientRepository');
const attendanceRepository = require('../repositories/attendanceRepository');
const messageRepository = require('../repositories/messageRepository');
const paymentRepository = require('../repositories/paymentRepository');
const { showMainMenu, showFinanceMenu, askPaymentDate } = require('../flows/menuFlow');
const { sendMessage } = require('./whatsappService');
const { getSmartAnswer } = require('./aiService');
const { downloadAndSaveWhatsAppImage } = require('./mediaService');

function extractPayload(message) {
  if (!message) return { text: '', selectedId: null, imageId: null };

  const selectedId =
    message?.interactive?.list_reply?.id || message?.interactive?.button_reply?.id || null;
  const text = sanitizeText(message?.text?.body || selectedId || '');
  const imageId = message?.image?.id || null;

  return { text, selectedId, imageId };
}

async function getOrCreateClient(phone) {
  let client = await clientRepository.findByPhone(phone);

  if (!client) {
    client = await clientRepository.create({ telefone: phone });
  }

  return client;
}

async function getOrCreateOpenAttendance(clientId) {
  let attendance = await attendanceRepository.findOpenByClient(clientId);

  if (!attendance) {
    attendance = await attendanceRepository.create({
      clienteId: clientId,
      protocolo: generateProtocol(),
      status: 'aberto',
      currentState: 'menu_principal'
    });
  }

  return attendance;
}

async function logMessage(atendimentoId, tipo, conteudo) {
  await messageRepository.create({ atendimentoId, tipo, conteudo: conteudo || '-' });
}

function mapPaymentDate(choice) {
  if (choice === 'data_hoje') return 'hoje';
  if (choice === 'data_ontem') return 'ontem';
  if (choice === 'data_2dias') return 'mais_de_2_dias';
  return null;
}

async function processIncomingMessage(incoming) {
  const from = normalizePhone(incoming.from);
  const { text, selectedId, imageId } = extractPayload(incoming);
  const userInput = selectedId || text;

  if (!from) return;

  const client = await getOrCreateClient(from);
  let attendance = await getOrCreateOpenAttendance(client.id);

  await logMessage(attendance.id, 'user', userInput || '[midia]');

  if (!client.nome) {
    if (attendance.currentState !== 'cadastro_nome') {
      await attendanceRepository.update(attendance.id, { currentState: 'cadastro_nome' });
      await sendMessage(from, 'Olá! Bem-vindo(a). Para iniciar, informe seu *nome completo* .');
      await logMessage(attendance.id, 'bot', 'Solicitado nome para cadastro.');
      return;
    }

    await clientRepository.update(client.id, { nome: text });
    await attendanceRepository.update(attendance.id, { currentState: 'cadastro_documento' });
    await sendMessage(from, 'Perfeito! Agora informe seu *documento* (CPF/CNPJ).');
    await logMessage(attendance.id, 'bot', 'Solicitado documento para cadastro.');
    return;
  }

  if (!client.documento && attendance.currentState === 'cadastro_documento') {
    await clientRepository.update(client.id, { documento: text });
    await attendanceRepository.update(attendance.id, { currentState: 'cadastro_email' });
    await sendMessage(from, 'Ótimo. Agora informe seu *e-mail* para contato.');
    return;
  }

  if (!client.email && attendance.currentState === 'cadastro_email') {
    await clientRepository.update(client.id, { email: text });
    attendance = await attendanceRepository.update(attendance.id, { currentState: 'menu_principal' });
    await sendMessage(from, `Cadastro concluído, ${client.nome}. Protocolo: ${attendance.protocolo}`);
    await showMainMenu(from);
    return;
  }

  switch (attendance.currentState) {
    case 'menu_principal': {
      if (!selectedId && !/menu/i.test(userInput)) {
        await sendMessage(from, `Olá ${client.nome}, confirme a opção desejada no menu.`);
        await showMainMenu(from);
        return;
      }

      if (userInput === 'financeiro') {
        await attendanceRepository.update(attendance.id, { currentState: 'financeiro' });
        await showFinanceMenu(from);
        return;
      }

      if (userInput === 'comercial' || userInput === 'suporte' || userInput === 'segunda_via' || userInput === 'cancelamento') {
        await sendMessage(from, `Você selecionou *${userInput}*. Em seguida um atendente humano pode assumir este fluxo.`);
        await showMainMenu(from);
        return;
      }

      if (userInput === 'encerrar') {
        await attendanceRepository.update(attendance.id, { status: 'encerrado', currentState: 'menu_principal' });
        await sendMessage(from, `Atendimento encerrado. Protocolo final: ${attendance.protocolo}`);
        return;
      }

      const aiAnswer = await getSmartAnswer(userInput, `Cliente: ${client.nome}.`);
      if (aiAnswer) {
        await sendMessage(from, aiAnswer);
      } else {
        await sendMessage(from, 'Não entendi sua solicitação. Vou te retornar ao menu principal.');
        await showMainMenu(from);
      }
      return;
    }

    case 'financeiro': {
      if (userInput === 'informar_pagamento') {
        await attendanceRepository.update(attendance.id, { currentState: 'aguardando_data' });
        await askPaymentDate(from);
        return;
      }

      if (userInput === 'segunda_via') {
        await sendMessage(from, 'Segunda via solicitada. Em breve você receberá o boleto atualizado.');
        await attendanceRepository.update(attendance.id, { currentState: 'menu_principal' });
        await showMainMenu(from);
        return;
      }

      if (userInput === 'renegociar') {
        await sendMessage(from, 'Pedido de renegociação registrado. Um especialista financeiro entrará em contato.');
        await attendanceRepository.update(attendance.id, { currentState: 'menu_principal' });
        await showMainMenu(from);
        return;
      }

      await showFinanceMenu(from);
      return;
    }

    case 'aguardando_data': {
      const mappedDate = mapPaymentDate(userInput);
      if (!mappedDate) {
        await sendMessage(from, 'Por favor, selecione uma das opções de data (Hoje, Ontem ou Mais de 2 dias).');
        await askPaymentDate(from);
        return;
      }

      await attendanceRepository.update(attendance.id, { status: `pagamento_${mappedDate}`, currentState: 'aguardando_comprovante' });
      await sendMessage(from, 'Perfeito. Agora envie a *imagem do comprovante* neste chat.');
      return;
    }

    case 'aguardando_comprovante': {
      if (!imageId) {
        await sendMessage(from, 'Ainda não recebi imagem. Por favor envie o comprovante em formato imagem.');
        return;
      }

      const fileName = `${attendance.protocolo}-${Date.now()}.jpg`;
      const comprovanteUrl = await downloadAndSaveWhatsAppImage(imageId, fileName);

      await paymentRepository.create({
        clienteId: client.id,
        atendimentoId: attendance.id,
        dataPagamento: attendance.status.replace('pagamento_', ''),
        comprovanteUrl,
        status: 'em_analise'
      });

      await attendanceRepository.update(attendance.id, {
        status: 'pagamento_registrado',
        currentState: 'menu_principal'
      });

      await sendMessage(
        from,
        `Comprovante recebido com sucesso ✅\nProtocolo: ${attendance.protocolo}\nArquivo: ${path.basename(comprovanteUrl)}`
      );
      await showMainMenu(from);
      return;
    }

    default:
      await attendanceRepository.update(attendance.id, { currentState: 'menu_principal' });
      await showMainMenu(from);
  }
}

module.exports = { processIncomingMessage };
