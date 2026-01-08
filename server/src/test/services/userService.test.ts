import { userService } from '../../services/userService';

// Mock the queue to prevent actual background processing during tests
jest.mock('../../lib/queue', () => ({
    defaultQueue: {
        add: jest.fn().mockReturnValue('mock-job-id'),
        getStats: jest.fn().mockReturnValue({ queueLength: 0, activeWorkers: 0 })
    }
}));

describe('UserService', () => {
    beforeEach(() => {
        userService.clearCache();
        jest.clearAllMocks();
    });

    afterAll(() => {
        userService.stop();
    });

    it('should fetch user from "DB" on cache miss', async () => {
        const start = Date.now();
        const user = await userService.getUser('1');
        const duration = Date.now() - start;

        expect(user).toBeDefined();
        expect(user?.id).toBe('1');
        expect(duration).toBeGreaterThanOrEqual(190);
    });

    it('should fetch user from cache on second call', async () => {
        // Prime cache
        await userService.getUser('1');

        const start = Date.now();
        const user = await userService.getUser('1');
        const duration = Date.now() - start;

        expect(user).toBeDefined();
        // Second call should be instant
        expect(duration).toBeLessThan(50);
    });

    it('should create user async via queue', async () => {
        const jobId = userService.createUser({ name: 'Test', email: 'test@example.com' });
        expect(jobId).toBe('mock-job-id');
    });
});
