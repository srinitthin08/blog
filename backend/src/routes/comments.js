const express = require('express');
const router = express.Router();
const data = require('../data');

router.get('/post/:postId', (req, res) => {
  const postComments = data.comments.filter((comment) => comment.postId === Number(req.params.postId));
  res.json(postComments);
});

router.post('/', (req, res) => {
  const { postId, authorId, content } = req.body;
  const id = data.comments.length + 1;
  const newComment = { id, postId, authorId, content, createdAt: new Date() };
  data.comments.push(newComment);
  res.status(201).json(newComment);
});

router.delete('/:id', (req, res) => {
  const index = data.comments.findIndex((comment) => comment.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Comment not found' });
  data.comments.splice(index, 1);
  res.json({ message: 'Comment deleted' });
});

module.exports = router;
