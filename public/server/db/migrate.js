const knexLib = require('knex');
const config = require('../knexfile');
const knex = knexLib(config.development);

(async ()=>{
  // users
  await knex.schema.hasTable('users').then(async (exists)=>{
    if(!exists){
      await knex.schema.createTable('users', (t)=>{
        t.increments('id').primary();
        t.string('email').notNullable().unique();
        t.string('password').notNullable();
        t.string('name');
        t.boolean('is_dev').defaultTo(false);
        t.boolean('is_admin').defaultTo(false);
        t.timestamp('created_at').defaultTo(knex.fn.now());
      });
      console.log('Tabela users criada');
    }
  });

  // games
  await knex.schema.hasTable('games').then(async (exists)=>{
    if(!exists){
      await knex.schema.createTable('games', (t)=>{
        t.string('id').primary(); // slug like 'aurora-drift'
        t.string('title').notNullable();
        t.text('description');
        t.string('platforms');
        t.decimal('price',8,2).nullable();
        t.string('cover');
        t.integer('owner_id').references('id').inTable('users');
        t.boolean('is_release').defaultTo(false);
        t.boolean('approved').defaultTo(false);
        t.boolean('banned').defaultTo(false);
        t.string('visibility').defaultTo('public'); // public, unlisted, private
        t.boolean('download_locked').defaultTo(false);
        t.text('update_notes');
        t.timestamp('created_at').defaultTo(knex.fn.now());
      });
      console.log('Tabela games criada');
    }
  });

  // comments
  await knex.schema.hasTable('comments').then(async (exists)=>{
    if(!exists){
      await knex.schema.createTable('comments', (t)=>{
        t.increments('id').primary();
        t.integer('user_id').references('id').inTable('users');
        t.string('game_id').references('id').inTable('games');
        t.text('text');
        t.timestamp('created_at').defaultTo(knex.fn.now());
      });
      console.log('Tabela comments criada');
    }
  });

  // keys
  await knex.schema.hasTable('keys').then(async (exists)=>{
    if(!exists){
      await knex.schema.createTable('keys', (t)=>{
        t.string('code').primary();
        t.integer('game_owner_id').references('id').inTable('users');
        t.string('game_id').references('id').inTable('games');
        t.timestamp('expires_at');
        t.boolean('used').defaultTo(false);
        t.timestamp('created_at').defaultTo(knex.fn.now());
      });
      console.log('Tabela keys criada');
    }
  });

  // purchases
  await knex.schema.hasTable('purchases').then(async (exists)=>{
    if(!exists){
      await knex.schema.createTable('purchases', (t)=>{
        t.increments('id').primary();
        t.integer('user_id').references('id').inTable('users');
        t.string('game_id').references('id').inTable('games');
        t.timestamp('created_at').defaultTo(knex.fn.now());
      });
      console.log('Tabela purchases criada');
    }
  });

  console.log('Migrações finalizadas.');
  process.exit(0);
})();
