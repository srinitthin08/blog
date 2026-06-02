const users = [
  { id: 1, name: 'Admin User', email: 'admin@techverse.com', password: 'admin', role: 'admin', createdAt: new Date() },
  { id: 2, name: 'Author One', email: 'author@techverse.com', password: 'author', role: 'user', createdAt: new Date() },
];

const posts = [
  {
    id: 1,
    authorId: 1,
    title: 'Welcome to TechVerse',
    content: 'This is a starter post for the TechVerse platform.',
    category: 'Community',
    publishedAt: new Date(),
    attachments: [],
  },
  {
    id: 2,
    authorId: 2,
    title: 'Top 5 Developer Tools for 2026',
    content: 'A quick guide to the best tools for coding, collaboration, and deployment.',
    category: 'Tutorials',
    publishedAt: new Date(),
    attachments: [],
  },
];

const comments = [
  { id: 1, postId: 1, authorId: 2, content: 'Great first post!', createdAt: new Date() },
];

const likes = [
  { userId: 2, postId: 1 },
];

const bookmarks = [
  { userId: 2, postId: 1 },
];

function countLikes(postId) {
  return likes.filter((item) => item.postId === postId).length;
}

function countBookmarks(postId) {
  return bookmarks.filter((item) => item.postId === postId).length;
}

function buildPostDto(post, userId) {
  const liked = userId ? likes.some((item) => item.postId === post.id && item.userId === userId) : false;
  const bookmarked = userId ? bookmarks.some((item) => item.postId === post.id && item.userId === userId) : false;
  return {
    ...post,
    likes: countLikes(post.id),
    bookmarks: countBookmarks(post.id),
    liked,
    bookmarked,
  };
}

module.exports = {
  users,
  posts,
  comments,
  likes,
  bookmarks,
  countLikes,
  countBookmarks,
  buildPostDto,
};
