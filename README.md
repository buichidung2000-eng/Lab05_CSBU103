<<<<<<< HEAD
# Notes App

- `api/` - Express REST API (Homework 1)
- `client/` - React + Vite frontend (Homework 2)

## Requirements
Node.js 20.19+ or 22.12+

## Run the API (terminal 1)
    cd api
    npm install
    npm run dev
Runs at http://localhost:3000. Data is stored in memory and resets on restart.

## Run the client (terminal 2)
    cd client
    cp .env.example .env    # Windows: copy .env.example .env
    npm install
    npm run dev
Open http://localhost:5173.

## Endpoints
| Method | URL | Success | Errors |
|---|---|---|---|
| GET | /api/notes?sort=newest\|oldest&q=keyword | 200 | 400 |
| GET | /api/notes/:id | 200 | 404 |
| POST | /api/notes | 201 | 400 |
| PUT | /api/notes/:id | 200 | 400, 404 |
| DELETE | /api/notes/:id | 204 | 404 |

Rules: `title` is required; `content` is optional, at most 1000 characters.
`PUT` accepts either field or both.
=======
# Lab05_CSBU103
>>>>>>> 163dc584630c578bbf2e7da26c067ec0cbce8a0c
