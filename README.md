# AlgoJournal - DSA Problem Tracker

A clean, beautiful DSA problem tracking website built with Node.js, Express, EJS, and MySQL.

---

## Setup Instructions

### 1. Install Dependencies

```bash
cd AlgoJournal
npm install
```

### 2. Set Up MySQL Database

Open your MySQL client (MySQL Workbench, TablePlus, or terminal) and run:

```sql
SOURCE schema.sql;
```

Or copy and paste the contents of `schema.sql` into your MySQL client.

**Important:** Update your name in the users table:
```sql
USE algotracker;
UPDATE users SET name = 'Your Actual Name' WHERE id = 1;
```

### 3. Configure Database Connection

Edit `config/db.js` and update these fields to match your MySQL setup:

```js
host:     'localhost',   // your MySQL host
user:     'root',        // your MySQL username
password: '',            // your MySQL password
database: 'algotracker'
```

Or set environment variables:
- `DB_HOST`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`

### 4. Start the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

### 5. Open the App

Visit: [http://localhost:3000](http://localhost:3000)

---

## Pages

| Route           | Description              |
|----------------|--------------------------|
| `GET /`         | Dashboard with analytics |
| `GET /add`      | Add a new problem        |
| `POST /add`     | Save problem to DB       |
| `GET /problems` | Problems list + filters  |
| `GET /problems/:id` | Problem detail view |

---

## Features

- Dashboard with streak tracking, charts (line, pie, bar), and activity heatmap
- Auto-fill for LeetCode problem details (title, difficulty, topics, link)
- Problems list with filtering by difficulty, platform, topic
- Sort by newest or hardest
- Problem detail view with notes
- MySQL with connection pool and foreign keys

---

## Tech Stack

- **Backend:** Node.js + Express.js
- **Frontend:** EJS + Vanilla CSS + Vanilla JS
- **Charts:** Chart.js
- **Database:** MySQL (mysql2 package with connection pool)
