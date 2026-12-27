import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire("/")("playwright");
const b = await chromium.launch(), p = await b.newPage();
await p.setContent('<canvas width=2160 height=3840></canvas>'); await p.addScriptTag({ content: fs.readFileSync("plano.js", "utf8") });
const d = await p.evaluate(() => { const k = document.querySelector("canvas"), c = k.getContext("2d"); c.scale(2, 2); dibujarPlano(c); return k.toDataURL("image/jpeg", 0.93); });
fs.writeFileSync("plano.jpg", Buffer.from(d.split(",")[1], "base64")); await b.close();
