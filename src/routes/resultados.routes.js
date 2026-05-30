const express = require('express');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

router.get('/registrar', requireLogin, async (req, res) => {
  const [votaciones] = await pool.execute('SELECT id, nombre FROM votaciones ORDER BY nombre ASC');
  const [mesas] = await pool.execute(`
    SELECT m.id, m.codigo, m.ubicacion, m.votacion_id, v.nombre AS votacion
    FROM mesas m
    INNER JOIN votaciones v ON v.id = m.votacion_id
    ORDER BY v.nombre ASC, m.codigo ASC
  `);

  res.render('resultados/registrar', {
    title: 'Registrar resultados',
    votaciones,
    mesas
  });
});

router.post('/registrar', requireLogin, async (req, res) => {
  const { votacion_id, mesa_id, candidato, votos } = req.body;
  const votosNumero = Number(votos);

  if (!votacion_id || !mesa_id || !candidato || Number.isNaN(votosNumero) || votosNumero < 0) {
    req.flash('error', 'Complete todos los campos. Los votos no pueden ser negativos.');
    return res.redirect('/resultados/registrar');
  }

  const [[mesaValida]] = await pool.execute(
    'SELECT COUNT(*) AS total FROM mesas WHERE id = ? AND votacion_id = ?',
    [mesa_id, votacion_id]
  );

  if (mesaValida.total === 0) {
    req.flash('error', 'La mesa seleccionada no pertenece a la votación indicada.');
    return res.redirect('/resultados/registrar');
  }

  await pool.execute(
    `
    INSERT INTO resultados (votacion_id, mesa_id, candidato, votos, created_by)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      votos = VALUES(votos),
      created_by = VALUES(created_by),
      created_at = CURRENT_TIMESTAMP
    `,
    [votacion_id, mesa_id, candidato.trim(), votosNumero, req.session.user.id]
  );

  req.flash('success', 'Resultado registrado correctamente.');
  return res.redirect('/resultados/registrar');
});

router.get('/consultar', requireLogin, async (req, res) => {
  const votacionId = req.query.votacion_id || '';
  const [votaciones] = await pool.execute('SELECT id, nombre FROM votaciones ORDER BY nombre ASC');

  let resumen = [];
  let detalle = [];

  if (votacionId) {
    const [resumenRows] = await pool.execute(
      `
      SELECT candidato, SUM(votos) AS total_votos
      FROM resultados
      WHERE votacion_id = ?
      GROUP BY candidato
      ORDER BY total_votos DESC
      `,
      [votacionId]
    );

    resumen = resumenRows;

    const [detalleRows] = await pool.execute(
      `
      SELECT r.candidato, r.votos, m.codigo AS mesa, m.ubicacion, u.nombre AS registrado_por, r.created_at
      FROM resultados r
      INNER JOIN mesas m ON m.id = r.mesa_id
      LEFT JOIN usuarios u ON u.id = r.created_by
      WHERE r.votacion_id = ?
      ORDER BY m.codigo ASC, r.candidato ASC
      `,
      [votacionId]
    );

    detalle = detalleRows;
  }

  res.render('resultados/consultar', {
    title: 'Consultar resultados',
    votaciones,
    votacionId,
    resumen,
    detalle
  });
});

module.exports = router;