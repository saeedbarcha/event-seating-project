
import { LRUCache } from '../lib/cache';
import { defaultQueue } from '../lib/queue';

export interface User {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

// Mock Database
const MOCK_DB = new Map<string, User>();
// Pre-seed some data
for (let i = 1; i <= 1000; i++) {
    MOCK_DB.set(i.toString(), {
        id: i.toString(),
        name: `User ${i}`,
        email: `user${i}@example.com`,
        createdAt: new Date().toISOString()
    });
}

const userCache = new LRUCache<string, User>(100, 60); // 100 capacity, 60s TTL

// Map to track in-flight requests for coalescing
const pendingRequests = new Map<string, Promise<User | undefined>>();

export const userService = {
    getUser: async (id: string): Promise<User | undefined> => {
        // Fast path: Check cache first
        const cached = userCache.get(id);
        if (cached) {
            console.log(`[Cache] Hit for ${id}`);
            return cached;
        }

        // Check if already in-flight
        if (pendingRequests.has(id)) {
            console.log(`[Coalesce] Joining in-flight request for ${id}`);
            return pendingRequests.get(id);
        }

        console.log(`[Cache] Miss for ${id}`);

        // Create promise
        const requestPromise = (async () => {
            try {
                // Slow path: Fetch from DB (simulated delay)
                await new Promise(resolve => setTimeout(resolve, 200));

                const user = MOCK_DB.get(id);

                if (user) {
                    userCache.set(id, user);
                }
                return user;
            } finally {
                pendingRequests.delete(id);
            }
        })();

        pendingRequests.set(id, requestPromise);
        return requestPromise;
    },

    createUser: (userData: Omit<User, 'id' | 'createdAt'>): string => {
        // Offload heavy writing to the background queue so the API returns instantly
        const jobId = defaultQueue.add(userData, async (data) => {
            // Expensive DB write operation...
            await new Promise(resolve => setTimeout(resolve, 500));

            const id = (MOCK_DB.size + 1).toString();
            const newUser: User = {
                id,
                ...data,
                createdAt: new Date().toISOString()
            };
            MOCK_DB.set(id, newUser);

            // Warm up the cache for immediate subsequent reads
            userCache.set(id, newUser);
            console.log(`[DB] Created user ${id}`);
        });

        return jobId;
    },

    clearCache: () => {
        userCache.clear();
    },

    getCacheStats: () => {
        return userCache.getStats();
    },

    stop: () => {
        userCache.stopCleanup();
    }
};
