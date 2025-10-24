/*
Optional seed to create example admin and dev accounts.
Run: node server/db/seed.js
*/
const knexLib = require('knex');
const config = require('../knexfile');
const knex = knexLib(config.development);
const bcrypt = require('bcrypt');

(async ()=>{
  const pass = await bcrypt.hash('senha123', 10);
  // create admin
  const adminExists = await knex('users').where({ email: 'admin@visiom.test' }).first();
  if(!adminExists){
    await knex('users').insert({ email: 'admin@visiom.test', password: pass, name: 'Admin', is_admin: true });
    console.log('Admin criado: admin@visiom.test / senha123');
  }
  const devExists = await knex('users').where({ email: 'dev@visiom.test' }).first();
  if(!devExists){
    await knex('users').insert({ email: 'dev@visiom.test', password: pass, name: 'Dev', is_dev: true });
    console.log('Dev criado: dev@visiom.test / senha123');
  }
  process.exit(0);
})();
