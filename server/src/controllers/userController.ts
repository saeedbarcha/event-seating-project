
import { Request, Response } from 'express';
import { userService } from '../services/userService';

export const userController = {
    getUser: async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const user = await userService.getUser(id);

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            res.json(user);
        } catch (err) {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    createUser: (req: Request, res: Response) => {
        try {
            const { name, email } = req.body;
            if (!name || !email) {
                res.status(400).json({ error: 'Name and email are required' });
                return;
            }

            const jobId = userService.createUser({ name, email });
            res.status(202).json({
                message: 'User creation accepted',
                jobId
            });
        } catch (err) {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    getCacheStatus: (req: Request, res: Response) => {
        const stats = userService.getCacheStats();
        res.json(stats);
    },

    clearCache: (req: Request, res: Response) => {
        userService.clearCache();
        res.json({ message: 'Cache cleared' });
    }
};
