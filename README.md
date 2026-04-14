# BOTWHATS - Atendimento automatizado WhatsApp Cloud API

Backend profissional em Node.js + Express + Prisma para automação de atendimento com fluxo inteligente, protocolo e upload de comprovantes.

## Stack
- Node.js + Express
- Prisma ORM
- SQLite (MVP) ou PostgreSQL
- WhatsApp Cloud API (Meta)
- Axios, Multer, UUID

## Estrutura

```bash
/src
  /controllers
  /services
  /flows
  /repositories
  /models
  /routes
  /integrations
  /utils
```

## Pré-requisitos
1. Node.js 20+
2. Conta Meta Developer com WhatsApp Cloud API
3. Token, phone_number_id e verify token

## Configuração

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

## Webhook
- Verificação: `GET /webhook`
- Recebimento: `POST /webhook`

### Validação
Configure no painel da Meta:
- Callback URL: `https://seu-dominio/webhook`
- Verify token: mesmo valor de `WHATSAPP_VERIFY_TOKEN`

## Fluxo implementado
1. **Início**
   - Identifica cliente por telefone
   - Se não existe: inicia cadastro (`nome`, `documento`, `email`)
2. **Menu principal** (mensagem interativa list)
3. **Financeiro**
   - Informar pagamento
   - Segunda via boleto
   - Renegociar
4. **Informar pagamento**
   - Pergunta data (`hoje`, `ontem`, `mais de 2 dias`)
   - Solicita comprovante (imagem)
   - Faz download da mídia da Cloud API
   - Salva em `/uploads`
   - Registra em `pagamentos`
5. **Protocolo automático**
   - UUID por atendimento

## Estados
Persistidos em `atendimentos.currentState`:
- `menu_principal`
- `financeiro`
- `aguardando_data`
- `aguardando_comprovante`
- estados de cadastro (`cadastro_nome`, `cadastro_documento`, `cadastro_email`)

## Segurança
- `helmet`
- rate limit global
- sanitização básica de inputs
- validação de verify token no webhook

## Banco de dados (Prisma)
- `clientes`
- `atendimentos`
- `mensagens`
- `pagamentos`

## Integração futura FortSmart
- `GET /cliente/:telefone`
- `GET /relatorio/:id`

## IA conversacional (diferencial)
Defina `AI_PROVIDER_URL` e `AI_API_KEY` para ativar respostas de IA em perguntas abertas.

