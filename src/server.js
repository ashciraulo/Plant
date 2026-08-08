require('dotenv').config();

const path = require('path');
const express = require('express');
const plantsRouter = require('./routes/plants');
const { startScheduler } = require('./services/scheduler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/plants', plantsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Plant Care Tracker listening on http://localhost:${PORT}`);
  startScheduler();
});
