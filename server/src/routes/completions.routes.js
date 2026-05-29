const express = require('express');
const router = express.Router();
const {
  toggleCompletion,
  logSession,
  bulkToggle,
  getCompletions,
  updateCompletionNote,
  deleteSession,
} = require('../controllers/completions.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', getCompletions);
router.post('/toggle/:habitId', toggleCompletion);
router.post('/session/:habitId', logSession);
router.delete('/session/:habitId', deleteSession);
router.post('/bulk', bulkToggle);
router.put('/:id/note', updateCompletionNote);

module.exports = router;
