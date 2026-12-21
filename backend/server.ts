import express, { Express, Request, Response } from 'express';
import path from 'path';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const cors = require('cors');
import itemsRouter from './routers/items';
import contactRouter from './routers/contact';
import { UPLOAD_DIR } from './upload';
import { ROOT } from './paths';

const port = Number(process.env.PORT) || 3000;

const app: Express = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Serve the admin dashboard
app.get('/', (_req: Request, res: Response) => {
    res.sendFile(path.join(ROOT, 'index.html'), (err) => {
        if (err) {
            console.error(`Error serving index.html: ${err.message}`);
            res.status(500).json({
                result: 'error',
                errors: [{ status: 500, title: 'Server Error', details: 'Failed to load admin dashboard' }]
            });
        }
    });
});

// Serve uploaded images
app.use('/upload', express.static(UPLOAD_DIR));

// API routes (file uploads are handled inside the items router)
app.use('/api/items', itemsRouter);
app.use('/api/contact', contactRouter);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
