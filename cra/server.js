const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./route/authroute');

dotenv.config(); // Load .env

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api', authRoutes);

app.get('/', (req, res) => {
  res.send('Crime Report API is running');
});

app.listen(port, () => {
  console.log(`Server is live at http://192.168.17.158:${port}`);
});
