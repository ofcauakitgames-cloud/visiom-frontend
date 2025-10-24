const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const app = express();
const port = process.env.PORT || 4000;
const api = require('./routes');
const fs = require('fs');

// ensure upload dir exists
const UP = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
fs.mkdirSync(UP, { recursive: true });

app.use(express.json({ limit: '20mb' }));
app.use('/uploads', express.static(UP));
app.use('/api', api);

// static front (optional) - serve public UI
app.use(express.static(path.resolve(__dirname, '../public')));

app.listen(port, ()=> console.log(`Visiom API rodando em http://localhost:${port}`));
