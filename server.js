const express = require("express");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN;
app.use(express.json({limit:"20kb"}));
app.use(cors({origin: ALLOWED_ORIGIN ? ALLOWED_ORIGIN.split(",").map(x=>x.trim()) : false, methods:["POST","GET"], allowedHeaders:["Content-Type"]}));
app.get("/",(_req,res)=>res.send("Starlink Data Solution registration service is running."));
app.get("/health",(_req,res)=>res.json({ok:true}));
app.post("/register",async(req,res)=>{
 try {
  if(!BOT_TOKEN || !CHAT_ID) return res.status(500).json({ok:false,message:"Registration service is not configured."});
  const {fullName,phone,email,county,town,reason}=req.body||{};
  if(!fullName||!phone||!county) return res.status(400).json({ok:false,message:"Please provide your full name, phone number and county."});
  const clean=v=>String(v||"").trim().slice(0,500);
  const safe=v=>clean(v).replace(/[<>&]/g,ch=>({"<":"&lt;",">":"&gt;","&":"&amp;"}[ch]));
  const message=["📝 <b>New Starlink Data Solution Registration</b>","",`<b>Full name:</b> ${safe(fullName)}`,`<b>Phone:</b> ${safe(phone)}`,`<b>Email:</b> ${safe(email)||"Not provided"}`,`<b>County:</b> ${safe(county)}`,`<b>Town/area:</b> ${safe(town)||"Not provided"}`,`<b>Service interested in:</b> ${safe(reason)||"Not provided"}`].join("\n");
  const response=await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:CHAT_ID,text:message,parse_mode:"HTML"})});
  const result=await response.json();
  if(!response.ok||!result.ok){console.error("Telegram API error:",result.description||"Unknown");return res.status(502).json({ok:false,message:"We could not deliver your registration. Please try again later."});}
  res.json({ok:true,message:"Registration received successfully."});
 } catch(e){console.error(e.message);res.status(500).json({ok:false,message:"Something went wrong. Please try again later."});}
});
app.listen(PORT,()=>console.log(`Registration service listening on ${PORT}`));
