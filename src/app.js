const express = require('express');
const path = require('path');
const { helmet, limiter } = require('./middlewares/security');
const webhookRoutes = require('./routes/webhookRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const fortsmartRoutes = require('./routes/fortsmartRoutes');

const app = express();

app.use(helmet());
app.use(limiter);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use(webhookRoutes);
app.use(uploadRoutes);
app.use(fortsmartRoutes);

app.use((err, _req, res, _next) => {
  return res.status(400).json({ error: err.message || 'Erro de requisição' });
});

module.exports = app;
