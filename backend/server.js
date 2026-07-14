require('dotenv').config();

const express=require('express');
const mongoose=require('mongoose');
const cors=require('cors');

const app=express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || process.env.MONGO_URL;

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/contacts', require('./routes/contacts'));

if (!mongoUri) {
  throw new Error('MongoDB connection string is missing. Set MONGO_URI in backend/.env');
}

mongoose.connect(mongoUri)
.then(()=> app.listen(port, ()=> console.log('Backend Connected on 5000')))
.catch(err => console.log(err));

app.get("/", (req, res) => {
  res.redirect("https://contactmanagement-frontend.onrender.com")
});
