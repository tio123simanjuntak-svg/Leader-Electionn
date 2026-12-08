require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

const db = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'leader_election',
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    charset: 'utf8mb4'
});

app.get('/', (_req, res) => res.json({
  service: 'LEARN Leader Election API',
  status: 'running',
  endpoints: ['GET /api/health', 'GET /api/algorithms', 'POST /api/simulations',
    'GET /api/simulations', 'GET /api/simulations/:id']
}));

app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT DATABASE() AS database_name, NOW() AS server_time');
    res.json({ status: 'connected', database: rows[0].database_name,
      serverTime: rows[0].server_time, message: 'Backend API terhubung ke MySQL.' });
  } catch (error) {
    res.status(503).json({ status: 'disconnected',
      message: 'API aktif, tetapi MySQL belum terhubung. Periksa service MySQL, backend/.env, dan schema.sql.',
      detail: error.code || error.message });
  }
});

app.get('/api/algorithms', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT code, name, description FROM algorithms ORDER BY id');
    res.json(rows);
  } catch (error) {
    res.status(503).json({ message: 'Katalog algoritma gagal dibaca dari MySQL.',
      detail: error.code || error.message });
  }
});

app.post('/api/simulations', async (req, res) => {
  const body = req.body || {};
  const algorithm = String(body.algorithm || '').toLowerCase();
  const totalNodes = Number(body.totalNodes);
  const activeNodes = Number(body.activeNodes);
  const leader = body.leader === null || body.leader === undefined || body.leader === ''
    ? null : Number(body.leader);
  const messageCount = Number(body.messageCount ?? 0);
  const durationSeconds = Number(body.durationSeconds ?? 0);
  const events = Array.isArray(body.events) ? body.events : [];

  if (!['bully', 'ring', 'raft'].includes(algorithm))
    return res.status(400).json({ message: 'Algoritma harus bully, ring, atau raft.' });
  if (!Number.isInteger(totalNodes) || totalNodes < 1 || totalNodes > 500 ||
      !Number.isInteger(activeNodes) || activeNodes < 0 || activeNodes > totalNodes)
    return res.status(400).json({ message: 'Jumlah node tidak valid.' });
  if (leader !== null && (!Number.isInteger(leader) || leader < 1))
    return res.status(400).json({ message: 'ID leader tidak valid.' });
  if (!Number.isFinite(messageCount) || messageCount < 0 ||
      !Number.isFinite(durationSeconds) || durationSeconds < 0)
    return res.status(400).json({ message: 'Jumlah pesan atau durasi tidak valid.' });

  try {
    const [result] = await db.execute(
      `INSERT INTO simulation_history
       (algorithm, total_nodes, active_nodes, leader_id, message_count, duration_seconds, event_log)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [algorithm, totalNodes, activeNodes, leader, Math.floor(messageCount),
        Number(durationSeconds.toFixed(3)), JSON.stringify(events.slice(0, 200))]
    );
    res.status(201).json({ status: 'saved', id: result.insertId,
      message: 'Riwayat simulasi berhasil disimpan ke MySQL.' });
  } catch (error) {
    res.status(503).json({ status: 'not_saved',
      message: 'Riwayat gagal disimpan. Pastikan tabel simulation_history tersedia di database.',
      detail: error.code || error.message });
  }
});

app.get('/api/simulations', async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, algorithm, total_nodes, active_nodes, leader_id, message_count,
              duration_seconds, created_at
       FROM simulation_history ORDER BY id DESC LIMIT 50`
    );
    res.json(rows);
  } catch (error) {
    res.status(503).json({ message: 'Riwayat simulasi gagal dibaca dari MySQL.',
      detail: error.code || error.message });
  }
});

app.get('/api/simulations/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1)
    return res.status(400).json({ message: 'ID riwayat tidak valid.' });
  try {
    const [rows] = await db.execute(
      `SELECT id, algorithm, total_nodes, active_nodes, leader_id, message_count,
              duration_seconds, event_log, created_at
       FROM simulation_history WHERE id = ? LIMIT 1`, [id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Riwayat simulasi tidak ditemukan.' });
    res.json(rows[0]);
  } catch (error) {
    res.status(503).json({ message: 'Detail riwayat gagal dibaca dari MySQL.',
      detail: error.code || error.message });
  }
});

app.use((error, _req, res, _next) => res.status(500).json({
  message: 'Terjadi kesalahan pada backend.', detail: error.message
}));

app.listen(PORT, HOST, () => {
  console.log(`LEARN API berjalan di http://${HOST}:${PORT}`);
});
