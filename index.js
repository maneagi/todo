const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

pool.query(`CREATE TABLE IF NOT EXISTS todos (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255),
  completed BOOLEAN DEFAULT FALSE
)`).catch(e => console.log('Table exists'));

app.get('/api/todos', async (req, res) => {
  const result = await pool.query('SELECT * FROM todos');
  res.json(result.rows);
});

app.post('/api/todos', async (req, res) => {
  const { title } = req.body;
  const result = await pool.query('INSERT INTO todos (title) VALUES ($1) RETURNING *', [title]);
  res.json(result.rows[0]);
});

app.put('/api/todos/:id', async (req, res) => {
  const { completed } = req.body;
  const result = await pool.query('UPDATE todos SET completed = $1 WHERE id = $2 RETURNING *', [completed, req.params.id]);
  res.json(result.rows[0]);
});

app.delete('/api/todos/:id', async (req, res) => {
  await pool.query('DELETE FROM todos WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
});

app.listen(process.env.PORT || 3000, () => console.log('Server running'));