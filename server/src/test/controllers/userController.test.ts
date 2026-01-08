
import { userController } from '../../controllers/userController';
import { userService } from '../../services/userService';

// Mock the service
jest.mock('../../services/userService', () => ({
    userService: {
        getUser: jest.fn(),
        createUser: jest.fn(),
        clearCache: jest.fn(),
        getCacheStats: jest.fn(),
        stop: jest.fn(),
    }
}));

const mockRequest = (params = {}, body = {}) => ({
    params,
    body
} as any);

const mockResponse = () => {
    const res: any = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

describe('UserController', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should return user when found', async () => {
        (userService.getUser as jest.Mock).mockResolvedValue({ id: '1', name: 'Test' });

        const req = mockRequest({ id: '1' });
        const res = mockResponse();

        await userController.getUser(req, res);

        expect(res.json).toHaveBeenCalledWith({ id: '1', name: 'Test' });
    });

    it('should return 404 when user not found', async () => {
        (userService.getUser as jest.Mock).mockResolvedValue(undefined);

        const req = mockRequest({ id: '999' });
        const res = mockResponse();

        await userController.getUser(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('should create user and return 202', () => {
        (userService.createUser as jest.Mock).mockReturnValue('job-123');

        const req = mockRequest({}, { name: 'New', email: 'new@test.com' });
        const res = mockResponse();

        userController.createUser(req, res);

        expect(res.status).toHaveBeenCalledWith(202);
        expect(res.json).toHaveBeenCalledWith({
            message: 'User creation accepted',
            jobId: 'job-123'
        });
    });
});
