const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

app.get('/', (req, res) => {
  res.json({ 
    message: 'Test server running',
    port: PORT,
    env: process.env.NODE_ENV,
    mongoConfigured: !!process.env.MONGODB_URI
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, HOST, () => {
  console.log(`Test server running on ${HOST}:${PORT}`);
});
