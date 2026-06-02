const express = require('express');
const router = express.Router();
const data = require('../data');

router.post('/register', (req, res) => {
  const { name, email, password, role, secretCode } = req.body;
  const selectedRole = role === 'admin' ? 'admin' : 'user';
  if (selectedRole === 'admin' && secretCode !== 'TechVerseAdmin2026') {
    return res.status(403).json({ message: 'Invalid admin registration code' });
  }
  const id = data.users.length + 1;
  const newUser = { id, name, email, password, role: selectedRole, createdAt: new Date() };
  data.users.push(newUser);
  res.status(201).json({ message: 'User registered', user: { id, name, email, role: selectedRole } });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = data.users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

module.exports = router;
