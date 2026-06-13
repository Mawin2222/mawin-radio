const express = require("express");
const axios = require("axios");
const app = express();

// 📻 อัปเดตพิกัดบ้านใหม่ล่าสุด! (ตัด icecast ทิ้งถาวร)
const stations = {
  "greenwave": "https://atimeonline.smartclick.co.th/green",
  "efm": "https://atimeonline.smartclick.co.th/efm",
  "flex": "http://stream.flexconnect.net:8000/flex",
  "cool": "https://coolism-live.ercdn.net/coolism/cool.m3u8"
};

app.get("/api/:station", async (req, res) => {
  const url = stations[req.params.station];
  if (!url) return res.status(404).send("หาคลื่นไม่เจอครับบอส!");

  console.log(`📡 ESP32 กำลังขอฟังคลื่น: ${req.params.station}`);
  
  // สุ่ม IP ไทยปลอมๆ ไปหลอกระบบ
  const fakeIp = `171.101.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

  try {
    const response = await axios({
      method: "get",
      url: url,
      responseType: "stream",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Referer": "https://atime.live/",
        "X-Forwarded-For": fakeIp,
        "Accept": "*/*"
      }
    });

    res.setHeader("Content-Type", response.headers["content-type"]);
    response.data.pipe(res);
  } catch (err) {
    console.error("❌ โดนบล็อกหรือเซิร์ฟเวอร์พัง:", err.message);
    res.status(500).send("พังที่ระบบดูดเสียง: " + err.message);
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("🚀 Mawin OS Base Station ออนไลน์พร้อมรบ!");
});
