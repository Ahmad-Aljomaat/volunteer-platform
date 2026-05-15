const express = require('express');


const {
    protect,
    authorize
  } = require('../middlewares/authMiddleware');



const router = express.Router();

const {
    registerUser,
    loginUser,
    getProfile
  } = require('../controllers/authController');



// Register Route
router.post('/register', registerUser);

router.post('/login', loginUser);


router.get('/profile', protect, getProfile);


router.get(
  '/organization-only',
  protect,
  authorize('organization'),
  (req, res) => {

    res.json({
      message: 'Welcome organization'
    });
  }
);


module.exports = router;