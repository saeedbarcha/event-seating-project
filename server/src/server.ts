
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { router } from './web/routes';
import { rateLimiter } from './middleware/rateLimit';

import { requestLogger } from './middleware/requestLogger';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(requestLogger);
app.use(cors());
app.use(bodyParser.json());

// Rate Limiting (Global or specific routes? Prompt says "Rate Limiting Requirements... Allow 10 requests per minute")
// Applying globally for simplicity as per requirements usually implies API wide
app.use(rateLimiter());

// Routes
app.use('/', router);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
