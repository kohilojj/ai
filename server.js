const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(bodyParser.json({limit:'5mb'}));
const MONGO = process.env.MONGO_URI || '';
const DB = process.env.DB_NAME || 'ai_chatbot_db';
let col=null;
async function connect(){
  if(!MONGO) { console.warn('No MONGO_URI set in .env'); return; }
  const client = new MongoClient(MONGO);
  await client.connect();
  const db = client.db(DB);
  col = db.collection('knowledge');
  try{ await col.createIndex({prompt:'text', response:'text', tags:'text'}); }catch(e){}
  console.log('Connected to MongoDB');
}
connect().catch(()=>{});
app.post('/api/chat', async (req,res)=>{
  const msg = (req.body.message||'').toString();
  if(!msg) return res.json({ok:false,reply:'Empty message'});
  try{
    if(col){
      const cur = col.find({ $text: { $search: msg } }, { projection:{ score:{ $meta:'textScore' }, prompt:1, response:1 } }).sort({ score:{ $meta:'textScore' } }).limit(5);
      const arr = await cur.toArray();
      if(arr.length>0 && arr[0].response) return res.json({ok:true,reply:arr[0].response,source:'db'});
    }
  }catch(e){ console.error(e); }
  return res.json({ok:true,reply:'En osaa tähän vastausta — opeta minulle!', source:'fallback'});
});
app.post('/api/teach', async (req,res)=>{
  const prompt = (req.body.prompt||'').toString();
  const response = (req.body.response||'').toString();
  const tags = req.body.tags || [];
  if(!prompt||!response) return res.status(400).json({ok:false,error:'prompt and response required'});
  try{
    if(!col) throw new Error('DB not connected');
    const r = await col.insertOne({prompt,response,tags,createdAt:new Date()});
    res.json({ok:true,id:r.insertedId});
  }catch(e){ res.status(500).json({ok:false,error:e.message}); }
});
app.get('/api/stats', async (req,res)=>{
  try{ const count = col? await col.countDocuments():0; res.json({ok:true,docs:count}); }catch(e){ res.json({ok:false,error:e.message}); }
});
app.get('/', (req,res)=> res.send('AI teachable chatbot backend'));
const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Server listening', PORT));
