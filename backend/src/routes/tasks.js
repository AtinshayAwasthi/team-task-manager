const router = require('express').Router({ mergeParams: true });
const auth = require('../middleware/auth');
const c = require('../controllers/taskController');

router.use(auth);
router.get('/dashboard', c.getDashboard);
router.get('/', c.getTasks);
router.post('/', c.createTask);
router.put('/:taskId', c.updateTask);
router.delete('/:taskId', c.deleteTask);

module.exports = router;
