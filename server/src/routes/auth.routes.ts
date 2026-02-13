import { Router } from 'express';
import { registerHandler, loginHandler, logoutHandler } from '../controllers/auth.controller';
import { loginRateLimit } from '../middleware/rateLimit';

const router = Router();

router.post('/register', registerHandler);
router.post('/login', loginRateLimit, loginHandler);
router.post('/logout', logoutHandler);

export default router;

