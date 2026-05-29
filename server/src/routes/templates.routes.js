const express = require('express');
const router = express.Router();
const { getTemplates, createFromTemplate } = require('../controllers/templates.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', getTemplates);
router.post('/:id/use', createFromTemplate);

module.exports = router;
