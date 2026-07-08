import express from 'express';
import contactRoutes from './routes/contact.routes';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/contacts', contactRoutes);

// Basic error handler so unexpected errors don't leak stack traces to clients.
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: { message: 'Internal server error' } });
});

export default app;
