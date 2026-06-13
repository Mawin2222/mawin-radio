const express = require("express");
const https = require("https");
const http = require("http");
const app = express();

// 📻 อัปเดตพิกัดบ้านใหม่ล่าสุด! (ทะลวงผ่าน SmartClick API)
const stations = {
  "greenwave": "https://atimeonline.smartclick.co.th/green",
  "efm": "https://atimeonline.smartclick.co.th/efm",
  "flex": "http://stream.flexconnect.net:8000/flex",
  "cool": "https://coolism-live.ercdn.net/coolism/cool.m3u8"
};

app.get("/api/:station", (req, res) => {
  const url = stations[req.params.station];
  if (!url) return res.status(404).send("หาคลื่นไม่เจอครับบอส!");

  const client = url.startsWith("https") ? https : http;
  
  // สุ่ม IP ไทยปลอมๆ ไปหลอกระบบ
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
    // ถ้ายามไม่ให้เข้า หรือโดนย้ายเซิร์ฟเวอร์อีก มันจะฟ้องทันที
    if (streamRes.statusCode >= 300 && streamRes.statusCode < 400 && streamRes.headers.location) {
        // แอบตามรอยถ้าย้ายลิงก์ (Redirect)
        return res.redirect(streamRes.headers.location);
    }
    if (streamRes.statusCode >= 400) {
      return res.status(streamRes.statusCode).send(`โดนเตะออก! รหัสความเจ็บปวด: ${streamRes.statusCode}`);
    }
    
    res.setHeader("Content-Type", streamRes.headers["content-type"] || "audio/mpeg");
    streamRes.pipe(res);
    
  }).on("error", (err) => {
    res.status(500).send("พังที่ระบบดูดเสียง: " + err.message);
  });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("🚀 Mawin OS Super Proxy V2 (ตามล่า Atime) ทำงานแล้ว!");
});
