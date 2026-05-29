const express = require('express');
const router = express.Router();
const { getHabits, getHabit, createHabit, updateHabit, deleteHabit, reorderHabits } = require('../controllers/habits.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', getHabits);
router.get('/:id', getHabit);
router.post('/', createHabit);
router.put('/reorder', reorderHabits);
router.put('/:id', updateHabit);
router.delete('/:id', deleteHabit);

module.exports = router;
