const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/projectController');

router.use(auth);
router.get('/', c.getProjects);
router.post('/', c.createProject);
router.get('/:id', c.getProject);
router.put('/:id', c.updateProject);
router.delete('/:id', c.deleteProject);
router.post('/:id/members', c.addMember);
router.delete('/:id/members/:userId', c.removeMember);

module.exports = router;
