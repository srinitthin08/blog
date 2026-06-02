import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function ProfilePage({ user }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [authored, setAuthored] = useState([]);

  useEffect(() => {
    if (!user) return;

    axios.get(`http://localhost:4000/api/posts/bookmarks?userId=${user.id}`)
      .then((response) => setBookmarks(response.data))
      .catch(() => setBookmarks([]));

    axios.get(`http://localhost:4000/api/posts/author/${user.id}?userId=${user.id}`)
      .then((response) => setAuthored(response.data))
      .catch(() => setAuthored([]));
  }, [user]);

  if (!user) {
    return (
      <main>
        <h1>Profile</h1>
        <p>Please log in to view your profile.</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Profile</h1>
      <section>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> {user.role}</p>
      </section>

      <section>
        <h2>Your Posts</h2>
        <ul>
          {authored.length ? authored.map((post) => (
            <li key={post.id}>
              <Link to={`/post/${post.id}`}>{post.title}</Link> ({post.category})
            </li>
          )) : <li>No authored posts yet.</li>}
        </ul>
      </section>

      <section>
        <h2>Bookmarked Posts</h2>
        <ul>
          {bookmarks.length ? bookmarks.map((post) => (
            <li key={post.id}>
              <Link to={`/post/${post.id}`}>{post.title}</Link> — {post.category}
            </li>
          )) : <li>No bookmarks yet.</li>}
        </ul>
      </section>
    </main>
  );
}
