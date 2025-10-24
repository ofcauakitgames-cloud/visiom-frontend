const express = require('express');
const router = express.Router();
const knex = require('knex')(require('../knexfile').development);
const authenticate = require('../middleware/authenticate');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const UP = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
const storage = multer.diskStorage({ destination: UP, filename: (req,file,cb)=>{ cb(null, Date.now() + '-' + file.originalname); } });
const upload = multer({ storage });

// middleware: only devs
async function onlyDev(req,res,next){ if(!req.user) return res.status(401).json({ error: 'no auth' }); if(!req.user.is_dev) return res.status(403).json({ error: 'for developers only' }); next(); }

// create game (owner is req.user.id) - game is created with approved=false (needs admin review)
router.post('/games', authenticate, onlyDev, upload.single('cover'), async (req,res)=>{
  const { id, title, description, platforms, price, visibility, download_locked, update_notes, is_release } = req.body;
  if(!id||!title) return res.status(400).json({ error: 'id e title necessários' });
  const cover = req.file ? '/uploads/'+path.basename(req.file.path) : null;
  try{
    await knex('games').insert({ id, title, description, platforms, price: price||null, cover, owner_id: req.user.id, visibility: visibility||'public', download_locked: download_locked==='true', update_notes: update_notes||null, is_release: is_release==='true', approved: false });
    res.json({ ok:true, message: 'game created and pending approval' });
  }catch(err){ console.error(err); res.status(400).json({ error: 'erro ao criar' }); }
});

// update game (only owner)
router.put('/games/:id', authenticate, onlyDev, upload.single('cover'), async (req,res)=>{
  const g = await knex('games').where({ id: req.params.id }).first();
  if(!g) return res.status(404).json({ error: 'not found' });
  if(g.owner_id !== req.user.id) return res.status(403).json({ error: 'not your game' });
  const { title, description, platforms, price, visibility, download_locked, update_notes, is_release } = req.body;
  const cover = req.file ? '/uploads/'+path.basename(req.file.path) : g.cover;
  await knex('games').where({ id: req.params.id }).update({ title, description, platforms, price: price||null, cover, visibility: visibility||g.visibility, download_locked: download_locked==='true', update_notes: update_notes||g.update_notes, is_release: is_release==='true', approved: false });
  res.json({ ok:true, message: 'updated and marked for re-approval' });
});

// list dev games (owner-only)
router.get('/games', authenticate, onlyDev, async (req,res)=>{
  const games = await knex('games').where({ owner_id: req.user.id }).select('*');
  res.json(games);
});

module.exports = router;
