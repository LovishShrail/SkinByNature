import express from 'express';
import { 
  registerUser, 
  loginUser, 
  getUserProfile, 
  updateUserProfile,
  addAddress,
  deleteAddress,
  subscribeNewsletter,
  unsubscribeNewsletter
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/subscribe', subscribeNewsletter);
router.get('/unsubscribe', unsubscribeNewsletter);

// Protected profile routes
router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

// Protected address book routes
router.route('/addresses')
  .post(protect, addAddress);

router.route('/addresses/:id')
  .delete(protect, deleteAddress);

export default router;
