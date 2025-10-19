const express = require('express');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 8080;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// File for storing emails
const EMAILS_FILE = 'emails.json';

// File for storing users
const USERS_FILE = 'users.json';

// Helper function to read emails from file
function readEmails() {
  try {
    const data = fs.readFileSync(EMAILS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return []; // Return empty array if file doesn't exist
  }
}

// Helper function to write emails to file
function writeEmails(emails) {
  fs.writeFileSync(EMAILS_FILE, JSON.stringify(emails, null, 2));
}

// Helper function to read users from file
function readUsers() {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return []; // Return empty array if file doesn't exist
  }
}

// Helper function to write users to file
function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// API Endpoint to Save Emails
app.post('/api/emails', (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const emails = readEmails();
    emails.push({ email, timestamp: new Date() });
    writeEmails(emails);
    res.status(201).json({ message: 'Email saved successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// API Endpoint to Register Users
app.post('/api/register', (req, res) => {
  try {
    const { name, email, password, skillsHave, skillsWant } = req.body;
    if (!name || !email || !password || !skillsHave || !skillsWant) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const users = readUsers();
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const newUser = {
      id: users.length + 1,
      name,
      email,
      password, // In a real app, hash the password
      skillsHave,
      skillsWant,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    writeUsers(users);
    res.status(201).json({ message: 'User registered successfully', userId: newUser.id });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// API Endpoint to Login Users
app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = readUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email, skillsHave: user.skillsHave, skillsWant: user.skillsWant } });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// API Endpoint to Retrieve Users
app.get('/api/users', (req, res) => {
  const users = readUsers();
  res.json(users);
});

// Start Server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
