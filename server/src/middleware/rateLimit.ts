
import { Request, Response, NextFunction } from 'express';

interface TokenBucket {
    tokens: number;
    lastRefill: number;
}

// Basic token bucket rate limiter
// Used to prevent abuse of the API.
// "burst" allows for a short spike in traffic, while "rate" (tokens per minute)
// ensures a steady limit over time.
export function rateLimiter(limitPerMinute: number = 10, burst: number = 5) {
    // Map IP -> { tokens, lastRefill }
    const buckets = new Map<string, { tokens: number, lastRefill: number }>();

    return (req: Request, res: Response, next: NextFunction) => {
        const ip = req.ip || 'unknown';
        const now = Date.now();
        const refillRateMs = 60000 / limitPerMinute;

        if (!buckets.has(ip)) {
            buckets.set(ip, { tokens: burst, lastRefill: now });
        }

        const bucket = buckets.get(ip)!;

        // Refill bucket based on time elapsed
        const timePassed = now - bucket.lastRefill;
        const tokensToAdd = Math.floor(timePassed / refillRateMs);

        if (tokensToAdd > 0) {
            bucket.tokens = Math.min(burst, bucket.tokens + tokensToAdd);
            bucket.lastRefill = now;
        }

        // Consume a token
        if (bucket.tokens > 0) {
            bucket.tokens--;
            next();
        } else {
            console.warn(`Rate limit hit for IP: ${ip}`);
            res.status(429).json({ error: 'Too many requests, please slow down.' });
        }
    };
}
