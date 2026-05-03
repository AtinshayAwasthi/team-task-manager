const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const { signup, login } = require('../controllers/authController');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

router.post('/signup',
  [body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 })],
  validate, signup
);
router.post('/login',
  [body('email').isEmail(), body('password').notEmpty()],
  validate, login
);

module.exports = router;
