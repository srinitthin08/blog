const express = require('express');
const router = express.Router();
const data = require('../data');

function requireAdmin(req, res) {
  const userId = Number(req.query.userId || req.body.userId);
  if (!userId) {
    res.status(403).json({ message: 'Admin access required' });
    return null;
  }
  const user = data.users.find((u) => u.id === userId);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ message: 'Admin access required' });
    return null;
  }
  return user;
}

router.get('/analytics', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json({
    users: data.users.length,
    posts: data.posts.length,
    comments: data.comments.length,
    likes: data.likes.length,
    bookmarks: data.bookmarks.length,
  });
});

router.get('/users', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(data.users.map((user) => ({ id: user.id, name: user.name, email: user.email, role: user.role })));
});

router.get('/comments', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(data.comments);
});

router.get('/posts', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(data.posts);
});

router.delete('/posts/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const index = data.posts.findIndex((post) => post.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Post not found' });
  data.posts.splice(index, 1);
  res.json({ message: 'Post deleted' });
});

router.delete('/comments/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const index = data.comments.findIndex((comment) => comment.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Comment not found' });
  data.comments.splice(index, 1);
  res.json({ message: 'Comment deleted' });
});

module.exports = router;
