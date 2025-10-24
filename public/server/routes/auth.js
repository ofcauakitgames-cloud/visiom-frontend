const express = require('express');
const router = express.Router();
const knex = require('knex')(require('../knexfile').development);
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

router.post('/register', async (req,res)=>{
  const { email, password, name, is_dev } = req.body;
  if(!email || !password) return res.status(400).json({ error: 'email e senha necessários' });
  const hash = await bcrypt.hash(password, 10);
  try{
    const [id] = await knex('users').insert({ email, password: hash, name, is_dev: !!is_dev });
    const token = jwt.sign({ id, email, is_dev: !!is_dev }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  }catch(err){
    console.error(err);
    res.status(400).json({ error: 'não foi possível registrar (talvez email já exista)' });
  }
});

router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  if(!email||!password) return res.status(400).json({ error: 'email e senha necessários' });
  const user = await knex('users').where({ email }).first();
  if(!user) return res.status(401).json({ error: 'credenciais inválidas' });
  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(401).json({ error: 'credenciais inválidas' });
  const token = jwt.sign({ id: user.id, email: user.email, is_dev: !!user.is_dev, is_admin: !!user.is_admin }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token });
});

module.exports = router;
