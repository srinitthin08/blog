import React from 'react';

export default function Sidebar() {
  return (
    <aside className="sidebar-panel">
      <div className="sidebar-card">
        <h3>Trending topics</h3>
        <ul>
          <li>AI & Machine Learning</li>
          <li>Cybersecurity</li>
          <li>Web3 and Blockchain</li>
          <li>Developer tools</li>
        </ul>
      </div>
      <div className="sidebar-card">
        <h3>Quick links</h3>
        <ul>
          <li>Write a new post</li>
          <li>View your profile</li>
          <li>Manage bookmarks</li>
          <li>Visit admin panel</li>
        </ul>
      </div>
    </aside>
  );
}
