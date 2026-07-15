require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || process.env.MONGO_URL;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/contacts', require('./routes/contacts'));
app.use('/api/activities', require('./routes/activities'));

app.get('/', (req, res) => {
  res.json({ status: 'Contact Management API', version: '1.0' });
});

function startServer() {
  if (!mongoUri) {
    throw new Error('MongoDB connection string is missing. Set MONGO_URI in backend/.env');
  }

  return mongoose.connect(mongoUri)
    .then(() => app.listen(port, () => console.log(`Backend Connected on ${port}`)));
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
