const express = require('express');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireLogin, async (req, res) => {
  const [votaciones] = await pool.execute('SELECT * FROM votaciones ORDER BY id DESC');

  res.render('votaciones/index', {
    title: 'Votaciones',
    votaciones
  });
});

router.get('/nueva', requireLogin, (req, res) => {
  res.render('votaciones/form', {
    title: 'Nueva votación',
    votacion: null,
    action: '/votaciones/nueva'
  });
});

router.post('/nueva', requireLogin, async (req, res) => {
  const { nombre, descripcion, fecha_inicio, fecha_fin, estado } = req.body;

  if (!nombre || !fecha_inicio || !fecha_fin) {
    req.flash('error', 'Nombre, fecha de inicio y fecha de fin son obligatorios.');
    return res.redirect('/votaciones/nueva');
  }

  await pool.execute(
    'INSERT INTO votaciones (nombre, descripcion, fecha_inicio, fecha_fin, estado) VALUES (?, ?, ?, ?, ?)',
    [nombre.trim(), descripcion || null, fecha_inicio, fecha_fin, estado || 'planificada']
  );

  req.flash('success', 'Votación creada correctamente.');
  return res.redirect('/votaciones');
});

router.get('/:id/editar', requireLogin, async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM votaciones WHERE id = ?', [req.params.id]);
  const votacion = rows[0];

  if (!votacion) {
    req.flash('error', 'Votación no encontrada.');
    return res.redirect('/votaciones');
  }

  res.render('votaciones/form', {
    title: 'Editar votación',
    votacion,
    action: `/votaciones/${votacion.id}/editar`
  });
});

router.post('/:id/editar', requireLogin, async (req, res) => {
  const { nombre, descripcion, fecha_inicio, fecha_fin, estado } = req.body;

  if (!nombre || !fecha_inicio || !fecha_fin) {
    req.flash('error', 'Nombre, fecha de inicio y fecha de fin son obligatorios.');
    return res.redirect(`/votaciones/${req.params.id}/editar`);
  }

  await pool.execute(
    'UPDATE votaciones SET nombre = ?, descripcion = ?, fecha_inicio = ?, fecha_fin = ?, estado = ? WHERE id = ?',
    [nombre.trim(), descripcion || null, fecha_inicio, fecha_fin, estado || 'planificada', req.params.id]
  );

  req.flash('success', 'Votación actualizada correctamente.');
  return res.redirect('/votaciones');
});

router.post('/:id/eliminar', requireLogin, async (req, res) => {
  await pool.execute('DELETE FROM votaciones WHERE id = ?', [req.params.id]);
  req.flash('success', 'Votación eliminada correctamente.');
  return res.redirect('/votaciones');
});

module.exports = router;