import { Request, Response, NextFunction } from 'express';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    // Hook into response finish to log duration
    res.on('finish', () => {
        const duration = Date.now() - start;
        const status = res.statusCode;
        const color = status >= 400 ? '\x1b[31m' : '\x1b[32m'; // Red for error, Green for success
        const reset = '\x1b[0m';

        console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${color}${status}${reset} - ${duration}ms`);
    });

    next();
};
