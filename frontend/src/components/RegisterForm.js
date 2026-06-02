import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function RegisterForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminInvite, setAdminInvite] = useState(false);
  const [secretCode, setSecretCode] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    const role = adminInvite ? 'admin' : 'user';
    axios.post('http://localhost:4000/api/auth/register', { name, email, password, role, secretCode })
      .then(() => {
        setMessage('Registration successful. You can now log in.');
        navigate('/login');
      })
      .catch((error) => {
        setMessage(error.response?.data?.message || 'Registration failed. Please try again.');
      });
  };

  return (
    <main>
      <h1>Register</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={adminInvite}
            onChange={(e) => setAdminInvite(e.target.checked)}
          />
          I have an admin invite code
        </label>
        {adminInvite && (
          <label>
            Admin secret code
            <input type="password" value={secretCode} onChange={(e) => setSecretCode(e.target.value)} required />
          </label>
        )}
        <button type="submit">Create account</button>
      </form>
      {message && <p>{message}</p>}
    </main>
  );
}
