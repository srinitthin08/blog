const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const data = require('../data');

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../uploads'),
    filename: (req, file, cb) => {
      const safeName = file.originalname.replace(/\s+/g, '_');
      cb(null, `${Date.now()}-${safeName}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/gif',
      'video/mp4',
      'video/webm',
      'video/ogg',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ];
    cb(null, allowedTypes.includes(file.mimetype));
  },
});

router.get('/', (req, res) => {
  let filteredPosts = data.posts;

  const { search, category, userId } = req.query;
  if (search) {
    const term = search.toLowerCase();
    filteredPosts = filteredPosts.filter((post) => post.title.toLowerCase().includes(term) || post.content.toLowerCase().includes(term));
  }

  if (category) {
    filteredPosts = filteredPosts.filter((post) => post.category.toLowerCase() === category.toLowerCase());
  }

  if (req.query.authorId) {
    filteredPosts = filteredPosts.filter((post) => post.authorId === Number(req.query.authorId));
  }

  res.json(filteredPosts.map((post) => data.buildPostDto(post, Number(userId))));
});

router.get('/author/:authorId', (req, res) => {
  const authorPosts = data.posts.filter((post) => post.authorId === Number(req.params.authorId));
  res.json(authorPosts.map((post) => data.buildPostDto(post, Number(req.query.userId))));
});

router.get('/bookmarks', (req, res) => {
  const userId = Number(req.query.userId);
  if (!userId) return res.status(400).json({ message: 'userId is required' });
  const bookmarkedPostIds = data.bookmarks.filter((item) => item.userId === userId).map((item) => item.postId);
  const bookmarkedPosts = data.posts.filter((post) => bookmarkedPostIds.includes(post.id));
  res.json(bookmarkedPosts.map((post) => data.buildPostDto(post, userId)));
});

router.get('/:id', (req, res) => {
  const post = data.posts.find((p) => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json(data.buildPostDto(post, Number(req.query.userId)));
});

router.post('/', upload.array('attachments', 8), (req, res) => {
  const { authorId, title, content, category } = req.body;
  const files = req.files || [];
  console.log('[POST /api/posts] received files:', files.map(f => f.filename));
  const attachments = files.map((file) => ({
    url: `/uploads/${file.filename}`,
    type: file.mimetype,
    name: file.originalname,
  }));
  const id = data.posts.length + 1;
  const newPost = { id, authorId: Number(authorId), title, content, category, publishedAt: new Date(), attachments };
  data.posts.push(newPost);
  res.status(201).json(data.buildPostDto(newPost, Number(authorId)));
});

router.post('/:id/like', (req, res) => {
  const postId = Number(req.params.id);
  const userId = Number(req.body.userId);
  if (!userId) return res.status(400).json({ message: 'userId is required' });

  const index = data.likes.findIndex((item) => item.postId === postId && item.userId === userId);
  if (index > -1) {
    data.likes.splice(index, 1);
  } else {
    data.likes.push({ postId, userId });
  }

  const post = data.posts.find((p) => p.id === postId);
  res.json(data.buildPostDto(post, userId));
});

router.post('/:id/bookmark', (req, res) => {
  const postId = Number(req.params.id);
  const userId = Number(req.body.userId);
  if (!userId) return res.status(400).json({ message: 'userId is required' });

  const index = data.bookmarks.findIndex((item) => item.postId === postId && item.userId === userId);
  if (index > -1) {
    data.bookmarks.splice(index, 1);
  } else {
    data.bookmarks.push({ postId, userId });
  }

  const post = data.posts.find((p) => p.id === postId);
  res.json(data.buildPostDto(post, userId));
});

router.put('/:id', upload.array('attachments', 8), (req, res) => {
  const index = data.posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Post not found' });
  const files = req.files || [];
  console.log(`[PUT /api/posts/${req.params.id}] received files:`, files.map(f => f.filename));
  const currentPost = data.posts[index];
  const newAttachments = files.map((file) => ({
    url: `/uploads/${file.filename}`,
    type: file.mimetype,
    name: file.originalname,
  }));
  // Handle removal of existing attachments if requested
  let attachments = currentPost.attachments ? currentPost.attachments.slice() : [];
  if (req.body.attachmentsToRemove) {
    try {
      const toRemove = typeof req.body.attachmentsToRemove === 'string' ? JSON.parse(req.body.attachmentsToRemove) : req.body.attachmentsToRemove;
      toRemove.forEach((url) => {
        const i = attachments.findIndex((a) => a.url === url);
        if (i > -1) {
          const att = attachments[i];
          // delete file from disk if exists
          try {
            const filePath = path.join(__dirname, '..', att.url.replace(/^\/+/, ''));
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          } catch (e) {
            // ignore file deletion errors
          }
          attachments.splice(i, 1);
        }
      });
    } catch (e) {
      // ignore parse errors
    }
  }

  attachments = attachments.concat(newAttachments);
  data.posts[index] = { ...currentPost, ...req.body, updatedAt: new Date(), attachments };
  res.json(data.buildPostDto(data.posts[index], Number(req.body.userId)));
});

// Delete a single attachment from a post (author or admin)
router.delete('/:id/attachments', (req, res) => {
  const postId = Number(req.params.id);
  const { userId, url } = req.body;
  const postIndex = data.posts.findIndex((p) => p.id === postId);
  if (postIndex === -1) return res.status(404).json({ message: 'Post not found' });
  const post = data.posts[postIndex];
  const user = data.users.find((u) => u.id === Number(userId));
  if (!user) return res.status(403).json({ message: 'User not found' });
  if (user.role !== 'admin' && post.authorId !== Number(userId)) return res.status(403).json({ message: 'Not authorized' });
  const attIndex = post.attachments ? post.attachments.findIndex((a) => a.url === url) : -1;
  if (attIndex === -1) return res.status(404).json({ message: 'Attachment not found' });
  const att = post.attachments[attIndex];
  try {
    const filePath = path.join(__dirname, '..', att.url.replace(/^\/+/, ''));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {
    // ignore
  }
  post.attachments.splice(attIndex, 1);
  data.posts[postIndex] = post;
  res.json({ message: 'Attachment removed' });
});

router.delete('/:id', (req, res) => {
  const index = data.posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Post not found' });
  data.posts.splice(index, 1);
  res.json({ message: 'Post deleted' });
});

module.exports = router;
