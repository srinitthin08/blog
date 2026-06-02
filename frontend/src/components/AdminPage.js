import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminPage({ user }) {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState('');

  const refreshAdminData = () => {
    const config = { params: { userId: user?.id } };

    axios.get('http://localhost:4000/api/admin/analytics', config)
      .then((response) => setAnalytics(response.data))
      .catch(() => setAnalytics(null));

    axios.get('http://localhost:4000/api/admin/users', config)
      .then((response) => setUsers(response.data))
      .catch(() => setUsers([]));

    axios.get('http://localhost:4000/api/admin/posts', config)
      .then((response) => setPosts(response.data))
      .catch(() => setPosts([]));

    axios.get('http://localhost:4000/api/admin/comments', config)
      .then((response) => setComments(response.data))
      .catch(() => setComments([]));
  };

  useEffect(() => {
    refreshAdminData();
  }, [user]);

  const deletePost = (postId) => {
    axios.delete(`http://localhost:4000/api/admin/posts/${postId}`, { data: { userId: user?.id } })
      .then(() => refreshAdminData())
      .catch(() => setError('Unable to delete post.'));
  };

  const deleteComment = (commentId) => {
    axios.delete(`http://localhost:4000/api/admin/comments/${commentId}`, { data: { userId: user?.id } })
      .then(() => refreshAdminData())
      .catch(() => setError('Unable to delete comment.'));
  };

  if (!user || user.role !== 'admin') {
    return (
      <main>
        <section>
          <h1>Access denied</h1>
          <p>You must log in as an admin to view this page.</p>
        </section>
      </main>
    );
  }

  return (
    <main>
      <h1>Admin Dashboard</h1>
      {error && <p className="status-message">{error}</p>}
      <section>
        <h2>Analytics</h2>
        {analytics ? (
          <ul>
            <li>Users: {analytics.users}</li>
            <li>Posts: {analytics.posts}</li>
            <li>Comments: {analytics.comments}</li>
            <li>Likes: {analytics.likes}</li>
            <li>Bookmarks: {analytics.bookmarks}</li>
          </ul>
        ) : (
          <p>Loading analytics…</p>
        )}
      </section>

      <section>
        <h2>Users</h2>
        <ul>
          {users.length ? users.map((user) => (
            <li key={user.id}>{user.name} — {user.email} ({user.role})</li>
          )) : <li>No users found.</li>}
        </ul>
      </section>

      <section>
        <h2>Posts</h2>
        <ul>
          {posts.length ? posts.map((post) => (
            <li key={post.id}>
              {post.title} — author {post.authorId}
              <button type="button" onClick={() => deletePost(post.id)}>Delete</button>
            </li>
          )) : <li>No posts found.</li>}
        </ul>
      </section>

      <section>
        <h2>Comments</h2>
        <ul>
          {comments.length ? comments.map((comment) => (
            <li key={comment.id}>
              {comment.content} — post {comment.postId}
              <button type="button" onClick={() => deleteComment(comment.id)}>Delete</button>
            </li>
          )) : <li>No comments found.</li>}
        </ul>
      </section>
    </main>
  );
}
