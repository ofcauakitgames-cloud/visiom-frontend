const express = require('express');
const router = express.Router();
const knex = require('knex')(require('../knexfile').development);
const authenticate = require('../middleware/authenticate');

// only admin middleware
async function onlyAdmin(req,res,next){ if(!req.user) return res.status(401).json({ error: 'no auth' }); if(!req.user.is_admin) return res.status(403).json({ error: 'admin only' }); next(); }

// list pending games
router.get('/pending', authenticate, onlyAdmin, async (req,res)=>{
  const list = await knex('games').where({ approved: false }).select('*').orderBy('created_at','asc');
  res.json(list);
});

// approve game
router.post('/games/:id/approve', authenticate, onlyAdmin, async (req,res)=>{
  const g = await knex('games').where({ id: req.params.id }).first(); if(!g) return res.status(404).json({ error: 'not found' });
  await knex('games').where({ id: req.params.id }).update({ approved: true });
  res.json({ ok:true });
});

// ban game
router.post('/games/:id/ban', authenticate, onlyAdmin, async (req,res)=>{
  const g = await knex('games').where({ id: req.params.id }).first(); if(!g) return res.status(404).json({ error: 'not found' });
  await knex('games').where({ id: req.params.id }).update({ banned: true });
  res.json({ ok:true });
});

// unban
router.post('/games/:id/unban', authenticate, onlyAdmin, async (req,res)=>{
  const g = await knex('games').where({ id: req.params.id }).first(); if(!g) return res.status(404).json({ error: 'not found' });
  await knex('games').where({ id: req.params.id }).update({ banned: false });
  res.json({ ok:true });
});

module.exports = router;
