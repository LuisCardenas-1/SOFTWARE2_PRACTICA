import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../../config/env.js';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  registerSchema,
  loginSchema,
  forgotSchema,
  resetSchema
} from './schemas.js';
import * as controller from './controller.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'DEMASIADAS_PETICIONES',
      message: 'Demasiados intentos. Intenta de nuevo más tarde.',
      details: []
    }
  }
});

router.post('/register', authLimiter, validate({ body: registerSchema }), controller.register);
router.post('/login', authLimiter, validate({ body: loginSchema }), controller.login);
router.post('/logout', authenticate, controller.logout);
router.get('/me', authenticate, controller.me);
router.post('/forgot-password', authLimiter, validate({ body: forgotSchema }), controller.forgotPassword);
router.post('/reset-password', authLimiter, validate({ body: resetSchema }), controller.resetPassword);

export default router;
