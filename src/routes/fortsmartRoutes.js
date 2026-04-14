const { Router } = require('express');
const { getCliente, getRelatorio } = require('../controllers/fortsmartController');

const router = Router();

router.get('/cliente/:telefone', getCliente);
router.get('/relatorio/:id', getRelatorio);

module.exports = router;
