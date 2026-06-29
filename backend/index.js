const express = require('express');
const cors = require('cors');
require('dotenv').config();

const issueRoutes = require('./routes/issueRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/issues', issueRoutes);

app.get('/', (req, res) => {
  res.send('Community Hero API is running...');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});