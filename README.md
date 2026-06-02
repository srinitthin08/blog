# TechVerse

TechVerse is a community blogging platform for writers and readers. This scaffold includes a Phase 1 full-stack structure with guest browsing, authentication, posts, comments, likes, bookmarks, and admin moderation.

## Structure

- `backend/` — Express API server
- `frontend/` — React SPA

## Phase 1 Features

- Guest users can browse blog posts, search, filter by category, and read comments
- Registered users can register, log in, create/edit/delete posts, comment, like, bookmark, and view their profile
- Admin users can manage users, moderate comments, delete inappropriate posts, and view analytics

## Setup

1. Open a terminal in the project root.
2. Run `npm install` to install workspace dependencies.
3. Start backend and frontend separately:
   - `npm --workspace backend run dev`
   - `npm --workspace frontend start`

## Notes

- The backend currently uses in-memory placeholder routes and data structures.
- Extend the backend with a real database (PostgreSQL / MongoDB) and authentication soon.
- Add real forms, state management, and styling for the frontend.
