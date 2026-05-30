const express = require('express');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireLogin, async (req, res) => {
  const [mesas] = await pool.execute(`
    SELECT m.*, v.nombre AS votacion
    FROM mesas m
    INNER JOIN votaciones v ON v.id = m.votacion_id
    ORDER BY m.id DESC
  `);

  res.render('mesas/index', {
    title: 'Mesas electorales',
    mesas
  });
});

router.get('/nueva', requireLogin, async (req, res) => {
  const [votaciones] = await pool.execute('SELECT id, nombre FROM votaciones ORDER BY nombre ASC');

  res.render('mesas/form', {
    title: 'Nueva mesa',
    mesa: null,
    votaciones,
    action: '/mesas/nueva'
  });
});

router.post('/nueva', requireLogin, async (req, res) => {
  const { codigo, ubicacion, votacion_id, estado } = req.body;

  if (!codigo || !ubicacion || !votacion_id) {
    req.flash('error', 'Código, ubicación y votación son obligatorios.');
    return res.redirect('/mesas/nueva');
  }

  try {
    await pool.execute(
      'INSERT INTO mesas (codigo, ubicacion, votacion_id, estado) VALUES (?, ?, ?, ?)',
      [codigo.trim(), ubicacion.trim(), votacion_id, estado || 'activa']
    );

    req.flash('success', 'Mesa creada correctamente.');
    return res.redirect('/mesas');
  } catch (error) {
    console.error(error);
    req.flash('error', 'No se pudo crear la mesa. Revise si el código ya existe en esa votación.');
    return res.redirect('/mesas/nueva');
  }
});

router.get('/:id/editar', requireLogin, async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM mesas WHERE id = ?', [req.params.id]);
  const mesa = rows[0];

  if (!mesa) {
    req.flash('error', 'Mesa no encontrada.');
    return res.redirect('/mesas');
  }

  const [votaciones] = await pool.execute('SELECT id, nombre FROM votaciones ORDER BY nombre ASC');

  res.render('mesas/form', {
    title: 'Editar mesa',
    mesa,
    votaciones,
    action: `/mesas/${mesa.id}/editar`
  });
});

router.post('/:id/editar', requireLogin, async (req, res) => {
  const { codigo, ubicacion, votacion_id, estado } = req.body;

  if (!codigo || !ubicacion || !votacion_id) {
    req.flash('error', 'Código, ubicación y votación son obligatorios.');
    return res.redirect(`/mesas/${req.params.id}/editar`);
  }

  try {
    await pool.execute(
      'UPDATE mesas SET codigo = ?, ubicacion = ?, votacion_id = ?, estado = ? WHERE id = ?',
      [codigo.trim(), ubicacion.trim(), votacion_id, estado || 'activa', req.params.id]
    );

    req.flash('success', 'Mesa actualizada correctamente.');
    return res.redirect('/mesas');
  } catch (error) {
    console.error(error);
    req.flash('error', 'No se pudo actualizar la mesa.');
    return res.redirect(`/mesas/${req.params.id}/editar`);
  }
});

router.post('/:id/eliminar', requireLogin, async (req, res) => {
  await pool.execute('DELETE FROM mesas WHERE id = ?', [req.params.id]);
  req.flash('success', 'Mesa eliminada correctamente.');
  return res.redirect('/mesas');
});

module.exports = router;