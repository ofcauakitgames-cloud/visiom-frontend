const express = require('express');
const router = express.Router();
const knex = require('knex')(require('../knexfile').development);
const authenticate = require('../middleware/authenticate');

// public list: only approved, not banned, and visibility public or unlisted only shown by direct link
router.get('/', async (req,res)=>{
  // list public games only (approved & not banned & visibility public)
  const games = await knex('games').where({ approved: true, banned: false, visibility: 'public' }).select('*').orderBy('created_at','desc');
  res.json(games);
});

// get single game - visibility rules
router.get('/:id', async (req,res)=>{
  const g = await knex('games').where({ id: req.params.id }).first();
  if(!g) return res.status(404).json({ error: 'not found' });
  // if banned, only admin can see
  if(g.banned) return res.status(404).json({ error: 'not found' });
  // if not approved, only owner or admin can see
  if(!g.approved){
    // try check auth token
    const auth = req.headers.authorization;
    if(!auth){ return res.status(403).json({ error: 'unpublished' }); }
    try{
      const jwt = require('jsonwebtoken');
      const data = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET || 'dev_secret');
      if(!(data.is_admin || data.id === g.owner_id)) return res.status(403).json({ error: 'unpublished' });
    }catch(e){ return res.status(403).json({ error: 'unpublished' }); }
  }
  // if private - only owner/admin/purchased user
  if(g.visibility === 'private'){
    const auth = req.headers.authorization;
    if(!auth) return res.status(403).json({ error: 'private' });
    try{
      const jwt = require('jsonwebtoken');
      const data = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET || 'dev_secret');
      if(data.is_admin || data.id === g.owner_id){
        return res.json(g);
      }
      const purchase = await knex('purchases').where({ user_id: data.id, game_id: g.id }).first();
      if(!purchase) return res.status(403).json({ error: 'private' });
      return res.json(g);
    }catch(e){ return res.status(403).json({ error: 'private' }); }
  }
  // unlisted and public: return game (unlisted will not be in public listings)
  res.json(g);
});

// comments (any logged user)
router.post('/:id/comments', authenticate, async (req,res)=>{
  const { text } = req.body; if(!text) return res.status(400).json({ error: 'texto necessário' });
  const game = await knex('games').where({ id: req.params.id }).first(); if(!game) return res.status(404).json({ error: 'jogo não existe' });
  if(game.banned) return res.status(400).json({ error: 'jogo banido' });
  const [id] = await knex('comments').insert({ user_id: req.user.id, game_id: req.params.id, text });
  const c = await knex('comments').where({ id }).first(); res.json(c);
});

router.get('/:id/comments', async (req,res)=>{
  const comments = await knex('comments').where({ game_id: req.params.id }).orderBy('created_at','desc');
  res.json(comments);
});

// purchase (simple)
router.post('/:id/purchase', authenticate, async (req,res)=>{
  const game = await knex('games').where({ id: req.params.id }).first(); if(!game) return res.status(404).json({ error: 'jogo não existe' });
  if(game.banned) return res.status(400).json({ error: 'jogo banido' });
  await knex('purchases').insert({ user_id: req.user.id, game_id: req.params.id });
  res.json({ ok: true });
});

// validate key
router.post('/:id/redeem', authenticate, async (req,res)=>{
  const { code } = req.body; if(!code) return res.status(400).json({ error: 'code necessário' });
  const key = await knex('keys').where({ code }).first(); if(!key) return res.status(404).json({ error: 'chave inválida' });
  if(key.used) return res.status(400).json({ error: 'chave já utilizada' });
  const now = new Date(); if(new Date(key.expires_at) < now) return res.status(400).json({ error: 'chave expirada' });
  if(key.game_id !== req.params.id) return res.status(400).json({ error: 'chave não para este jogo' });
  // mark used and create purchase
  await knex('keys').where({ code }).update({ used: true });
  await knex('purchases').insert({ user_id: req.user.id, game_id: req.params.id });
  res.json({ ok: true });
});

module.exports = router;
