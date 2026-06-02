import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function BlogList({ user }) {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    if (user) params.append('userId', user.id);

    axios.get(`http://localhost:4000/api/posts?${params.toString()}`)
      .then((response) => setPosts(response.data))
      .catch(() => setPosts([]));
  }, [search, category, user]);

  return (
    <section className="blog-section">
      <h2>Latest Posts</h2>
      <div className="blog-controls">
        <label>
          Search
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search blogs" />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            <option value="Community">Community</option>
            <option value="Tutorials">Tutorials</option>
            <option value="News">News</option>
            <option value="Opinion">Opinion</option>
          </select>
        </label>
      </div>
      <ul className="post-grid">
        {posts.map((post) => (
          <li key={post.id}>
            <Link to={`/post/${post.id}`}><strong>{post.title}</strong></Link>
            <p>{post.category}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
