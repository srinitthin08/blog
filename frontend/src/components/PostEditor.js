import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

export default function PostEditor({ user }) {
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Community');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [attachmentsToRemove, setAttachmentsToRemove] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id || !user) return;
    axios.get(`http://localhost:4000/api/posts/${id}?userId=${user.id}`)
      .then((response) => {
        if (response.data.authorId !== user.id) {
          setStatus('You can only edit your own posts.');
          return;
        }
        setTitle(response.data.title);
        setCategory(response.data.category);
        setContent(response.data.content);
        setExistingAttachments(response.data.attachments || []);
      })
      .catch(() => setStatus('Unable to load post.'));
  }, [id, user]);

  const submitPost = (event) => {
    event.preventDefault();
    if (!user) {
      setStatus('Please log in to publish a post.');
      return;
    }

    const formData = new FormData();
    formData.append('authorId', user.id);
    formData.append('title', title);
    formData.append('content', content);
    formData.append('category', category);
    formData.append('userId', user.id);

    // Append newly selected files
    selectedFiles.forEach((entry) => {
      formData.append('attachments', entry.file);
    });

    // Tell backend which existing attachments to remove
    if (attachmentsToRemove.length) {
      formData.append('attachmentsToRemove', JSON.stringify(attachmentsToRemove));
    }

    const request = id
      ? axios.put(`http://localhost:4000/api/posts/${id}`, formData)
      : axios.post('http://localhost:4000/api/posts', formData);

    request
      .then((response) => {
        setStatus(id ? 'Post updated successfully.' : 'Post created successfully.');
        navigate(`/post/${response.data.id}`);
      })
      .catch(() => setStatus('Unable to save the post.'));
  };

  useEffect(() => {
    return () => {
      // revoke object URLs when component unmounts
      selectedFiles.forEach((entry) => {
        if (entry.preview) URL.revokeObjectURL(entry.preview);
      });
    };
  }, [selectedFiles]);

  if (!user) {
    return (
      <main>
        <h1>{id ? 'Edit post' : 'Create a new post'}</h1>
        <p>Please log in before writing a post.</p>
      </main>
    );
  }

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    // generate preview URLs for images/videos
    const withPreview = files.map((file) => {
      const preview = file.type.startsWith('image/') || file.type.startsWith('video/') ? URL.createObjectURL(file) : null;
      return { file, preview };
    });
    setSelectedFiles(withPreview);
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((curr) => curr.filter((_, i) => i !== index));
  };

  const toggleRemoveExisting = (url) => {
    setAttachmentsToRemove((curr) => {
      if (curr.includes(url)) return curr.filter((u) => u !== url);
      return [...curr, url];
    });
  };

  return (
    <main>
      <h1>Create a new post</h1>
      <form onSubmit={submitPost}>
        <label>
          Title
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>Community</option>
            <option>Tutorials</option>
            <option>News</option>
            <option>Opinion</option>
          </select>
        </label>
        <label>
          Content
          <textarea value={content} onChange={(e) => setContent(e.target.value)} rows="8" required />
        </label>
        <label>
          Attach files
          <input
            type="file"
            accept="image/*,video/*,.pdf,.doc,.docx,.ppt,.pptx"
            multiple
            onChange={handleFileChange}
          />
        </label>
        {existingAttachments.length > 0 && (
          <div className="file-list">
            <p>Existing attachments:</p>
            <ul>
              {existingAttachments.map((att) => (
                <li key={att.url}>
                  <a href={`http://localhost:4000${att.url}`} target="_blank" rel="noreferrer">{att.name}</a>
                  <label style={{ marginLeft: 8 }}>
                    <input type="checkbox" checked={attachmentsToRemove.includes(att.url)} onChange={() => toggleRemoveExisting(att.url)} /> Remove
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {selectedFiles.length > 0 && (
          <div className="file-list">
            <p>Selected files:</p>
            <ul>
              {selectedFiles.map((entry, idx) => (
                <li key={(entry.file.name || '') + entry.file.size} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {entry.preview ? (
                    entry.file.type.startsWith('image/') ? (
                      <img src={entry.preview} alt={entry.file.name} style={{ maxWidth: 120, maxHeight: 80 }} />
                    ) : (
                      <video src={entry.preview} style={{ maxWidth: 160, maxHeight: 90 }} />
                    )
                  ) : null}
                  <span>{entry.file.name}</span>
                  <button type="button" onClick={() => removeSelectedFile(idx)}>Remove</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <button type="submit">Publish Post</button>
      </form>
      {status && <p>{status}</p>}
    </main>
  );
}
