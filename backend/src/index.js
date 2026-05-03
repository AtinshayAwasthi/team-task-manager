require('dotenv').config();
const express = require('express');
const cors = require('cors');
const initDB = require('./config/schema');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/projects/:projectId/tasks', require('./routes/tasks'));
app.use('/api/dashboard', require('./routes/tasks'));

app.get('/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
initDB().then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)));
