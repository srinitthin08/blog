import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

export default function BlogDetail({ user }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:4000/api/posts/${id}${user ? `?userId=${user.id}` : ''}`)
      .then((response) => setPost(response.data))
      .catch(() => setPost(null));

    axios.get(`http://localhost:4000/api/comments/post/${id}`)
      .then((response) => setComments(response.data))
      .catch(() => setComments([]));
  }, [id, user]);

  const deleteComment = (commentId) => {
    axios.delete(`http://localhost:4000/api/comments/${commentId}`)
      .then(() => {
        setComments((current) => current.filter((comment) => comment.id !== commentId));
      })
      .catch(() => setStatus('Unable to delete comment.'));
  };

  const submitComment = (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    axios.post('http://localhost:4000/api/comments', {
      postId: Number(id),
      authorId: user?.id || 2,
      content: commentText,
    })
      .then((response) => {
        setComments((current) => [...current, response.data]);
        setCommentText('');
        setStatus('Comment added.');
      })
      .catch(() => setStatus('Unable to add comment.'));
  };

  const deletePost = () => {
    if (!user || user.id !== post.authorId) {
      setStatus('Only the author can delete this post.');
      return;
    }
    axios.delete(`http://localhost:4000/api/posts/${id}`)
      .then(() => {
        setStatus('Post deleted. Redirecting to home...');
        window.location.href = '/';
      })
      .catch(() => setStatus('Unable to delete post.'));
  };

  const toggleLike = () => {
    if (!user) {
      setStatus('Login to like this post.');
      return;
    }
    axios.post(`http://localhost:4000/api/posts/${id}/like`, { userId: user.id })
      .then((response) => setPost(response.data))
      .catch(() => setStatus('Unable to update like.'));
  };

  const toggleBookmark = () => {
    if (!user) {
      setStatus('Login to bookmark this post.');
      return;
    }
    axios.post(`http://localhost:4000/api/posts/${id}/bookmark`, { userId: user.id })
      .then((response) => setPost(response.data))
      .catch(() => setStatus('Unable to update bookmark.'));
  };

  const getFileUrl = (url) => {
    if (!url) return url;
    if (url.startsWith('http')) return url;
    return `http://localhost:4000${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const deleteAttachment = (attachmentUrl) => {
    if (!user) {
      setStatus('Login to remove attachments.');
      return;
    }
    axios.delete(`http://localhost:4000/api/posts/${id}/attachments`, { data: { userId: user.id, url: attachmentUrl } })
      .then(() => {
        // refresh post
        axios.get(`http://localhost:4000/api/posts/${id}?userId=${user ? user.id : ''}`)
          .then((response) => setPost(response.data))
          .catch(() => {});
      })
      .catch(() => setStatus('Unable to remove attachment.'));
  };

  if (!post) {
    return (
      <main>
        <h1>Loading post…</h1>
      </main>
    );
  }

  return (
    <main>
      <article className="blog-article">
        <h1>{post.title}</h1>
        <p><strong>Category:</strong> {post.category}</p>
        <p>{post.content}</p>
        {post.attachments?.length > 0 && (
          <section className="attachment-section">
            <h2>Attachments</h2>
            <div className="attachment-grid">
              {post.attachments.map((attachment) => (
                <div key={attachment.url} className="attachment-card">
                  {attachment.type.startsWith('image/') ? (
                    <img src={getFileUrl(attachment.url)} alt={attachment.name} className="attachment-preview" />
                  ) : attachment.type.startsWith('video/') ? (
                    <video controls className="attachment-preview">
                      <source src={getFileUrl(attachment.url)} type={attachment.type} />
                      Your browser does not support the video tag.
                    </video>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <a href={getFileUrl(attachment.url)} target="_blank" rel="noreferrer">{attachment.name}</a>
                      {(user?.role === 'admin' || user?.id === post.authorId) && (
                        <button type="button" className="danger-button" onClick={() => deleteAttachment(attachment.url)}>Remove</button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
        <div className="article-actions">
          <button type="button" onClick={toggleLike}>
            {post.liked ? 'Unlike' : 'Like'} ({post.likes})
          </button>
          <button type="button" onClick={toggleBookmark}>
            {post.bookmarked ? 'Remove Bookmark' : 'Bookmark'} ({post.bookmarks})
          </button>
          {user?.id === post.authorId && (
            <>
              <button type="button" className="secondary-button" onClick={() => window.location.href = `/editor/${post.id}`}>
                Edit
              </button>
              <button type="button" className="danger-button" onClick={deletePost}>
                Delete
              </button>
            </>
          )}
        </div>
      </article>

      <section className="comment-section">
        <h2>Comments</h2>
        <ul className="comment-list">
          {comments.length ? comments.map((comment) => (
            <li key={comment.id}>
              <p>{comment.content}</p>
              {(user?.role === 'admin' || user?.id === comment.authorId) && (
                <div className="comment-actions">
                  <button type="button" className="danger-button" onClick={() => deleteComment(comment.id)}>
                    Delete
                  </button>
                </div>
              )}
            </li>
          )) : <li>No comments yet.</li>}
        </ul>

        <form className="comment-form" onSubmit={submitComment}>
          <label>
            Add a comment
            <textarea value={commentText} onChange={(e) => setCommentText(e.target.value)} rows="4" />
          </label>
          <button type="submit">Submit comment</button>
        </form>
        {status && <p className="status-message">{status}</p>}
      </section>
    </main>
  );
}
