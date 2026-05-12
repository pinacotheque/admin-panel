import express from 'express';
import { config } from './config/index.js';
import configRoutes from './routes/routes.js';

if (!config.apiToken) {
  console.error('API_TOKEN environment variable is not there');
  process.exit(1);
}

const app = express();

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});
app.use(express.json());

app.use('/api', configRoutes);

app.get('/', (req, res) => {
  res.send('Server is running');
});

const PORT = config.port || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;