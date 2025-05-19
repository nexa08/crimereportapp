const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../db');
const verifyToken = require('../middleware/authmiddleware');
const router = express.Router();
const nodemailer = require('nodemailer');
require('dotenv').config();

// Register
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ message: 'All fields required' });
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  if(rows.length > 0) return res.status(401).json({message: 'Email already registered!, try another or login!'});
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
    await pool.query(query, [username, email, hashedPassword]);
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to register, try again' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email}, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.json({ token, user: { id: user.id, username: user.username, email : user.email, password : user.password }});
  } catch (err) {
    res.status(500).json({ message: 'Login error' });
  }
});


// send OTP to email
router.post('/sendOTP', async (req, res) => {
  const { email } = req.body;
  const db = pool;
    try {
  const [user] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (user.length === 0) return res.status(404).json({ message: 'User not found' });
  const otp = Math.floor(10000000 + Math.random() * 90000000).toString(); //8 digit OTP
  const expiration = new Date().toISOString().slice(0, 19).replace('T', ' '); 
    await db.query('UPDATE users SET reset_token = ?, reset_expires = ? WHERE email = ?', [otp, expiration, email]);
  const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
         user: process.env.EMAIL_USER,
         pass: process.env.EMAIL_PASS,
  },
});
    await transporter.sendMail({
      from: `"Crime Report App" <${process.env.EMAIL}>`,
      to: email,
      subject: 'OTP Verification',
      html: `<p>Your OTP is: <strong>${otp}</strong>. Valid For 1 hour only.</p>`
    });

    res.json({ message: 'OTP sent via email ' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

//verifyOTP if valid and correct
router.post('/verifyOTP', async (req, res) => {
  const {otp,email} = req.body;
  const db = pool;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    const OTPSentTime = user.reset_expires; // time otp sent in database
    const OTPVerificationTime = new Date().toISOString().slice(0, 19).replace('T', ' '); //verification time of otp in timestamp format
    const anHour = 60*60*1000;
    const OTPStored = user.reset_token;

    if ((OTPVerificationTime - OTPSentTime) > anHour ||OTPStored !== otp ) return res.status(401).json({ message: 'OTP Expired or incorrect OTP'});
    if(OTPStored == otp) return res.status(201).json({message: 'OTP Verified!✅'});
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
}
});

//enter new password
router.post('/newPassword', async (req, res) => {
  const { email,password } = req.body;
  const db =pool;
  try {
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  const newSecure = await bcrypt.hash(password,10);
   await db.query('UPDATE users SET password = ? WHERE email= ?',[newSecure,email]);
   res.status(201).json({message: 'Password Updated!'});
  } catch (err) {
    console.error('Reset error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

//Profile Update
router.post('/UpdateProfile', async(req,res)=>{
    const { username, email, password, OldEmail } = req.body;
  // if (!username || !email || !password) return res.status(400).json({ message: 'All fields required' });
  // const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = 'UPDATE users SET username = ?, email = ?, password = ? WHERE email = ?';
    await pool.query(query, [username, email, hashedPassword, OldEmail]);
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to register, try again' });
  }

});

// Protected route example
router.get('/tab', verifyToken, (req, res) => {
  res.json({ message: `Welcome, user ${req.user.username}` });
});
 

// Get user profile
router.get('/Profile', verifyToken, async (req, res) => {
  const db = pool;
  const email = req.user.email;
 
 const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
 return res.json(rows); // ✅ only this runs if the user exists
});

module.exports = router;
