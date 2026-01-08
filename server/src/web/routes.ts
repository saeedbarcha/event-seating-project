
import { Router } from 'express';
import { userController } from '../controllers/userController';

export const router = Router();

router.get('/users/:id', userController.getUser);
router.post('/users', userController.createUser);
router.delete('/cache', userController.clearCache);
router.get('/cache-status', userController.getCacheStatus);
