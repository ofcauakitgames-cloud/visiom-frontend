const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
module.exports = function(req,res,next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ error: 'no token' });
  const parts = auth.split(' ');
  if(parts.length!==2) return res.status(401).json({ error: 'token inválido' });
  const token = parts[1];
  try{
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data; next();
  }catch(e){ res.status(401).json({ error: 'token inválido' }); }
}
