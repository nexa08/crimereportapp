const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../db');
const verifyToken = require('../middleware/authmiddleware');
const router = express.Router();
const nodemailer = require('nodemailer');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { report } = require('process');
require('dotenv').config();

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
};
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

const upload = multer({ storage });


// Register
router.post('/register', async (req, res) => {
  const { username, email, password,agility} = req.body;
console.log('info',req.body);
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields required' });
  }

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  if (rows.length > 0) {
    return res.status(401).json({ message: 'Email already registered!, try another or login!' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // 1. Insert the new user
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password,agility) VALUES (?,?, ?, ?)',
      [username, email, hashedPassword,agility]
    );

    const newUserId = result.insertId;

    // 2. Get all admin users
    const [admins] = await pool.query('SELECT id FROM users WHERE agility = "super"');

    // 3. Insert notification for each admin
    for (const admin of admins) {
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, related_id, related_type) VALUES (?, ?, ?, ?, ?)',
        [
          admin.id,
          'New User Registered',
          `User "${username}" with email "${email}" has just signed up.`,
          newUserId,
          'user'
        ]
      );
    }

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

    const token = jwt.sign({ id: user.id, email: user.email,loc: user.location, agility: user.agility}, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.json({ token, user: { id: user.id, username: user.username, email: user.email, password: user.password, agility: user.agility, location: user.location }});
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

//Profile update
router.put('/UpdateProfile', verifyToken, async (req, res) => {
  const db = pool;
  const { username, email } = req.body;
  const userID = req.user.id;  

  try {
    const query = await db.query(
      'UPDATE users SET username = ?, email = ? WHERE id = ?',
      [username, email, userID] 
    );
    res.status(200).json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update, try again' });
  }
});

router.post('/approve/:id', verifyToken, async (req, res) => {
  try {
    const reportId = req.params.id;
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'Status is missing' });
    const db = pool;
    await db.query(
      'UPDATE reports SET status = ? WHERE report_id = ?',[status, reportId]);
    const [reportRows] = await db.query(
      'SELECT id as user_id FROM reports WHERE report_id = ?',
      [reportId]);
    if (reportRows.length === 0) {
      return res.status(404).json({ message: 'Report not found' }); }
    const userId = reportRows[0].user_id;
    let title = 'Report Update';
    let message = `Your report #${reportId} status has been updated to "${status}".`;
    await db.query(
      'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
      [userId, title, message]);
    res.status(200).json({ message: 'Report Approved Successfully and user notified.' });
  } catch (err) {
    console.error('Error approving report:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

//reverse report approval
router.post('/reverse/:id', verifyToken, async (req, res) => {
  try {
    const reportId = req.params.id;
    const { status } = req.body;

    // Validate allowed statuses
    if (!['Denied', 'Resolved'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status provided' });
    }

    const db = pool;

    // 1. Update status
    const [result] = await db.query(
      'UPDATE reports SET status = ? WHERE report_id = ?',
      [status, reportId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // 2. Get user ID for the report
    const [userRows] = await db.query(
      'SELECT id AS user_id FROM reports WHERE report_id = ?',
      [reportId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ message: 'User not found for this report' });
    }

    const userId = userRows[0].user_id;

    // 3. Compose the notification
    const title = 'Report Status Updated';
    const message = `Your report #${reportId} status has been changed to "${status}".`;

    // 4. Insert into notifications table
    await db.query(
      'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
      [userId, title, message]
    );

    res.status(200).json({ message: `Status updated to ${status} and user notified.` });

  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});



//deny report
router.post('/deny/:id', verifyToken, async (req, res) => {
  try {
    const reportId = req.params.id;
    const { status } = req.body;

    // Validate status input
    if (!status || status !== 'Denied') {
      return res.status(400).json({ message: 'Invalid or missing status' });
    }

    const db = pool;

    // 1. Update the report status
    const [updateResult] = await db.query(
      'UPDATE reports SET status = ? WHERE report_id = ?',
      [status, reportId]
    );

    if (updateResult.affectedRows === 0) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // 2. Get the user ID for that report
    const [userRow] = await db.query(
      'SELECT id AS user_id FROM reports WHERE report_id = ?',
      [reportId]
    );

    if (userRow.length === 0) {
      return res.status(404).json({ message: 'User not found for this report' });
    }

    const userId = userRow[0].user_id;

    // 3. Insert notification
    const title = 'Report Denied';
    const message = `Your report #${reportId} has been denied. Please visit your local police station for more info.`;

    await db.query(
      'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
      [userId, title, message]
    );

    res.status(200).json({ message: 'Report denied and user notified.' });

  } catch (err) {
    console.error('Deny Error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});
  
// Get user profile
router.get('/Profile', verifyToken, async (req, res) => {
  const db = pool;
  const email = req.user.email;
 const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
 return res.json(rows);
});

// Report a crime
router.post('/reportCrime', verifyToken, upload.single('file'), async (req, res) => {
  const userId = req.user.id; 
  const loc =req.user.loc;
  const email =req.user.email;
  const db= pool;
  const { title, description, location,status } = req.body;
  let uri = null;
  if (req.file) {
  const filename = req.file.filename;
    uri = `/uploads/${filename}`;
    };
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
      subject: `Report receive`,
      html: `<p>Your report is received at : <strong>${location} POLICE STATION</strong>. You we be notified when review is done.<br>Other instruction will be sent to your email.<br>For more visit our app.<br><strong>THANK YOU. </strong>  </p>`
    });
    // 1. Insert new report
    const insertQuery = 'INSERT INTO reports (id, title, description, location, filepath, status) VALUES (?, ?, ?, ?, ?, ?)';
    const [result] = await db.execute(insertQuery, [userId, title, description, location, uri, status]);


  const reportId = result.insertId; // Get new report ID
    // 2. Get all admin users
  const [admins] = await db.query('SELECT id FROM users WHERE agility = "super"');
  const [staffs] = await db.query('SELECT id FROM users WHERE agility = "staff" AND  location ="loc" ');
    // 3. Insert notification for each admin
  const notifQuery = `INSERT INTO notifications (user_id, title, message, related_id, related_type) VALUES (?, ?, ?, ?, ?)`;
    for (const admin of admins) {
      await db.execute(notifQuery, [
        admin.id,
        'New Crime Report Submitted',
        `Case #${reportId} has been reported.`,
        reportId,
        'report',
      ]);
    };

        for (const staff of staffs) {
      await db.execute(notifQuery, [
        staff.id,
        'New Crime Report Submitted',
        `Case #${reportId} has been reported.`,
        reportId,
        'report',
      ]);
    }
    res.status(201).json({ message: 'Report submitted successfully.' });
   });

   //admin consulty
router.post('/contactUs', verifyToken, upload.single('file'), async (req, res) => {
  const db= pool;
  const agility = req.user.agility;
  const userId = req.user.id; 
  const {title, description} = req.body;

    const [result] = await db.execute(
      'INSERT INTO complaint (user_id, title, description,agility) VALUES (?, ?, ?, ?)',
      [userId, title, description,agility]
    );
    const complaintId = result.insertId;
    const [admins] = await db.query('SELECT id FROM users WHERE agility = "super"');
    const notifQuery = `INSERT INTO notifications (user_id, title, message, related_id, related_type) VALUES (?, ?, ?, ?, ?)`;

    for (const admin of admins) {
      await db.execute(notifQuery, [
        admin.id,
        'New Complaint Submitted',
        `Complaint #${complaintId} has been submitted.`,
        complaintId,
        'complaint',
      ]);
    }
    res.status(201).json({ message: 'Complain submitted successfully.' });
   });

      //staff message admin
router.post('/staffAdmin', verifyToken, upload.single('file'), async (req, res) => {
  const db= pool;
  const agility = req.user.agility;
  const userId = req.user.id; 
  const {title, description} = req.body;
  console.log('mesage',req.body );
    const [result] = await db.execute(
      'INSERT INTO complain (user_id, title, description,agility) VALUES (?, ?, ?, ?)',
      [userId, title, description,agility]
    );
    const complaintId = result.insertId;
    const [admins] = await db.query('SELECT id FROM users WHERE agility = "super"');
    const notifQuery = `INSERT INTO notifications (user_id, title, message, related_id, related_type) VALUES (?, ?, ?, ?, ?)`;

    for (const admin of admins) {
      await db.execute(notifQuery, [
        admin.id,
        'New message from staff Receivced!',
        `Message #${complaintId} has been Received.`,
        complaintId,
        'complaint',
      ]);
    }
    res.status(201).json({ message: 'Your message to admin submitted successfully.' });
   });


         // admin message staff
router.post('/adminStaff', verifyToken, upload.single('file'), async (req, res) => {
  const db= pool;
  const agility = req.user.agility;
  const userId = req.user.id; 
  const {title, description} = req.body;
  console.log('mesage',req.body );
    const [result] = await db.execute(
      'INSERT INTO complain (user_id, title, description,agility) VALUES (?, ?, ?, ?)',
      [userId, title, description,agility]
    );
    const complaintId = result.insertId;
    const [admins] = await db.query('SELECT id FROM users WHERE agility = "staff"');
    const notifQuery = `INSERT INTO notifications (user_id, title, message, related_id, related_type) VALUES (?, ?, ?, ?, ?)`;

    for (const admin of admins) {
      await db.execute(notifQuery, [
        admin.id,
        'New message from Admin Receivced!',
        `View to your admin messages inbox .`,
        complaintId,
        'complaint',
      ]);
    }
    res.status(201).json({ message: 'Your message to admin submitted successfully.' });
   });

// Get all reported crimes
router.get('/crimeReported', verifyToken, async (req, res) => {
  const db = pool;
  const userId = req.user.id; // From JWT token
  try {
    const [rows] = await db.execute(`
      SELECT 
        r.report_id,
        r.id,
        r.title,
        r.description,
        r.location,
        r.filepath AS image_url,
        r.status,
        r.created_at,
        u.username AS username
      FROM reports r
      JOIN users u ON r.id = u.id
      ORDER BY r.created_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
// Get all reported crimes by location
router.get('/staffcrimeReported', verifyToken, async (req, res) => {
  const loc =req.user.loc;
  const db = pool;
  const userId = req.user.id; // From JWT token
  try {
    const [rows] = await db.execute(`
      SELECT 
        r.report_id,
        r.id,
        r.title,
        r.description,
        r.location,
        r.filepath AS image_url,
        r.status,
        r.created_at,
        u.username AS username
      FROM reports r
      JOIN users u ON r.id = u.id
      WHERE r.location = ?
      ORDER BY r.created_at DESC
    `, [loc]);

    res.json(rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all reports by user
router.get('/ReportedCrime', verifyToken, async (req, res) => {
  const db = pool;
  const userId = req.user.id;
  try {
    const [rows] = await db.execute(`
      SELECT 
        r.report_id,
        r.id,
        r.title,
        r.description,
        r.location,
        r.filepath AS image_url,
        r.status,
        r.created_at,
        u.username AS username
      FROM reports r
      JOIN users u ON r.id = u.id
      WHERE r.id = ?
      ORDER BY r.created_at DESC
    `, [userId]);

    res.json(rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ message: 'Server error' });
  }
});



 //delete report
router.delete('/deleteReport/:id', verifyToken, async (req, res) => {
  const db = pool;
  const reportId = req.params.id;
  const userId = req.user.id;

  try {
    const [result] = await db.execute(
      'DELETE FROM reports WHERE report_id = ?',
      [reportId]
    );
    res.json({ message: 'Report deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


 //delete notification
router.delete('/deleteNotification/:id', verifyToken, async (req, res) => {
  const db = pool;
  const notifId = req.params.id;
  const userId = req.user.id;

  try {
    const [result] = await db.execute(
      'DELETE FROM notifications WHERE id = ?',
      [notifId]
    );
    res.json({ message: 'Notification deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
 
router.put('/editMedia/:id', verifyToken, upload.single('file'), async (req, res) => {
  const db = pool;
  const reportId = req.params.id;
  let uri = null;
  if (req.file) {
    const filename = req.file.filename;
    uri = `/uploads/${filename}`;
  }
  
  try {
    const query = `
      UPDATE reports 
      SET filepath = ?
      WHERE report_id = ?
    `;
    await db.execute(query, [uri, reportId]);
    res.status(200).json({ message: 'Media updated successfully.' });
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ message: 'Failed to update media' });
  }
});

router.put('/editReport/:id', verifyToken,upload.single('file'), async (req, res) => {
  const db = pool;
  const reportId = req.params.id;
  const { title, description, location, status } = req.body;
  console.log('Edits',req.body);
   
  try {
    const query = `
      UPDATE reports 
      SET title = ?, description = ?, location = ?, status = ?
      WHERE report_id = ?
    `;
    await db.execute(query, [title, description, location, status, reportId]);
    res.status(200).json({ message: 'Report updated successfully.' });
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ message: 'Failed to update report' });
  }
});
//get single user reports
router.get('/reportFeedback', verifyToken, async (req, res) => {
  const db = pool;
  const userId = req.user.id;  

  try {
    const [rows] = await db.execute(`
     SELECT r.report_id,r.id,r.title,r.description,r.location,r.filepath AS image_url,r.status,r.created_at,u.username AS username FROM reports r JOIN users u ON r.id = u.id WHERE r.id = ? ORDER BY r.created_at DESC`, [userId]);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all complaints
router.get('/complaintsFeedback', verifyToken, async (req, res) => {
  const db = pool;
  const userId = req.user.id;  
  let agility = "normad";
  console.log('agility', agility);
 
  try {
    const [rows] = await db.execute(`
     SELECT r.id,r.user_id,r.title,r.description,r.agility,u.username AS username,u.email AS email FROM complain r JOIN users u ON r.user_id = u.id WHERE r.agility= ?`, [agility]);
    console.log('complaints', rows);
     res.json(rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all consultations from staff to admin
router.get('/consultationFeedback', verifyToken, async (req, res) => {
  const db = pool;
  const userId = req.user.id;  
  let agility = "super";
  console.log('agility', agility);
  try {
    const [rows] = await db.execute(`
     SELECT r.id,r.user_id,r.title,r.description,r.agility,u.username AS username,u.email AS email FROM complain r JOIN users u ON r.user_id = u.id WHERE  r.agility =?`, [agility]);
    console.log('admin messages to staff', rows);
     res.json(rows);
  } catch (err) {
    console.error('Error fetching Admin messages to staff:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all consultations from admin to staff
router.get('/AdminStaffconsultationFeedback', verifyToken, async (req, res) => {
  const db = pool;
  const userId = req.user.id;  
  let agility = "staff";
  console.log('agility', agility);
  try {
    const [rows] = await db.execute(`
     SELECT r.id,r.user_id,r.title,r.description,r.agility,u.username AS username,u.email AS email FROM complain r JOIN users u ON r.user_id = u.id WHERE  r.agility =?`, [agility]);
    console.log('staffs messages to admin', rows);
     res.json(rows);
  } catch (err) {
    console.error('Error fetching staffs messages to admin:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


//get all reports
router.get('/resolve', verifyToken, async (req, res) => {
  const db = pool;

  try {
    const [rows] = await db.execute(`
     SELECT r.report_id,r.id,r.title,r.description,r.location,r.filepath AS image_url,r.status,r.created_at,u.username AS username FROM reports r JOIN users u ON r.id = u.id ORDER BY r.created_at ASC`);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


//get all reports with due to location
router.get('/staffresolve', verifyToken, async (req, res) => {
  const db = pool;
  const loc = req.user.loc;
  try {
    const [rows] = await db.execute(`
     SELECT r.report_id,r.id,r.title,r.description,r.location,r.filepath AS image_url,r.status,r.created_at,u.username AS username FROM reports r JOIN users u ON r.id = u.id WHERE r.location = ? ORDER BY r.created_at ASC`, [loc]);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/notification', verifyToken, async (req, res) => {
  const userId = req.user.id;
  const db = pool;
  try {
       const [unreadCountResult] = await db.query(
      'SELECT * FROM notifications WHERE user_id = ? AND is_read = "0"',
      [userId]
    );
    res.json(unreadCountResult);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching notifications' });
  }
});

router.get('/notifications', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [notifications] = await pool.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    res.status(200).json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
});

router.put('/notifications/read/:id', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const notifId = req.params.id;

    await pool.query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [notifId, userId]
    );

    res.status(200).json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error updating notification:', error);
    res.status(500).json({ message: 'Failed to update notification' });
  }
});


//Staff Registration
router.post('/staff', async (req, res) => {
  const { username, email,agility,location} = req.body;
console.log('info',req.body);
  if (!username || !email || !location) {
    return res.status(400).json({ message: 'All fields required' });
  }

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  if (rows.length > 0) {
    return res.status(401).json({ message: 'Email already registered!, try another or login!' });
  }
   const password = Math.floor(100000 + Math.random() * 999999).toString(); 
  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // 1. Insert the new user
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password,agility,location) VALUES (?,?, ?, ?, ?)',
      [username, email, hashedPassword,agility,location]
    );

    const newUserId = result.insertId;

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
      subject: `Account Created!`,
      html: `<p>${username}, Login credential's <br> Username:<strong>${email}</strong> Password:<strong> ${password}</strong>.<strong>THANK YOU. </strong>  </p>`
    });
    // 2. Get all admin users
    const [admins] = await pool.query('SELECT id FROM users WHERE agility = "super"');

    // 3. Insert notification for each admin
    for (const admin of admins) {
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, related_id, related_type) VALUES (?, ?, ?, ?, ?)',
        [
          admin.id,
          'New Staff Added',
          `Staff with username: "${username}" and email: "${email}" has just Added.`,
          newUserId,
          'user'
        ]
      );
    }

    res.status(201).json({ message: 'staff successfully added' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to add staff, try again' });
  }
});


module.exports = router;
