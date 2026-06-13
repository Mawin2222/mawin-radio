const express = require("express");
const https = require("https");
const http = require("http");
const app = express();

const stations = {
  "greenwave": "https://icecast.atimemedia.com/greenwave",
  "efm": "https://icecast.atimemedia.com/efm",
  "flex": "http://stream.flexconnect.net:8000/flex",
  "cool": "https://coolism-live.ercdn.net/coolism/cool.m3u8"
};

app.get("/api/:station", (req, res) => {
  const url = stations[req.params.station];
  if (!url) return res.status(404).send("หาคลื่นไม่เจอครับบอส!");

  const client = url.startsWith("https") ? https : http;
  
  // ท่าไม้ตาย: สุ่ม IP ไทยปลอมๆ ไปหลอกระบบป้องกัน (Cloudflare/Firewall)
  const fakeIp = `171.101.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

  const options = {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Referer": "https://atime.live/",
      "X-Forwarded-For": fakeIp,
      "Accept": "*/*"
    }
  };

  client.get(url, options, (streamRes) => {
    // ถ้ายามไม่ให้เข้า มันจะฟ้องรหัสออกมาเลย (เช่น 403 Forbidden)
    if (streamRes.statusCode >= 400) {
      return res.status(streamRes.statusCode).send(`โดนเซิร์ฟเวอร์วิทยุเตะออก! รหัสความเจ็บปวด: ${streamRes.statusCode}`);
    }
    
    // ปล่อยให้เสียงไหลลงบอร์ดแบบไม่มีสะดุด
    res.setHeader("Content-Type", streamRes.headers["content-type"] || "audio/mpeg");
    streamRes.pipe(res);
    
  }).on("error", (err) => {
    res.status(500).send("พังที่ระบบดูดเสียง: " + err.message);
  });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("🚀 Mawin OS Super Proxy ทำงานแล้ว!");
});
