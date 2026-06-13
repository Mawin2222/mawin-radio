const express = require("express");
const axios = require("axios");
const app = express();

const stations = {
  "greenwave": "https://icecast.atimemedia.com/greenwave",
  "efm": "https://icecast.atimemedia.com/efm",
  "flex": "http://stream.flexconnect.net:8000/flex",
  "cool": "https://coolism-live.ercdn.net/coolism/cool.m3u8"
};

app.get("/api/:station", async (req, res) => {
  const url = stations[req.params.station];
  if (!url) return res.status(404).send("หาคลื่นไม่เจอ!");
  
  try {
    const response = await axios({
      method: "get",
      url: url,
      responseType: "stream",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        "Referer": "https://atime.live/"
      }
    });
    res.setHeader("Content-Type", response.headers["content-type"]);
    response.data.pipe(res);
  } catch (err) {
    res.status(500).send("ดึงสตรีมไม่ได้ครับ");
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("🚀 Mawin OS Base Station ออนไลน์พร้อมรบ!");
});
