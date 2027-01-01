// ถ่ายภาพหน้าจอสำหรับคู่มือ: npm run build && node --no-warnings dev/manual-shots.mjs → public/manual-img/
// เปิดหน้าเว็บจริงที่ build แล้ว โดยตอบ API ด้วยข้อมูลสมมติ ภาพเป็นภาพวาดจำลอง ไม่มีบุคคล
import { openBrowser, serve, assetsFrom, fakePhoto, MOBILE } from "./manual-shots-lib.mjs";

const ROOT = new URL("..", import.meta.url).pathname, PORT = 8807, BASE = `http://localhost:${PORT}`, assets = assetsFrom(ROOT + "dist");
const albums = ["กีฬาสีภายใน", "วันไหว้ครู", "ปลูกป่าชุมชน"].map((title, i) => ({ id: i + 1, title, event_date: `2026-12-0${i + 2}`, photo_count: 6, cover_id: i * 10 + 1, audience: "public" }));
const photos = (id) => Array.from({ length: 6 }, (_, k) => ({ id: (id - 1) * 10 + k + 1, file_name: `ภาพที่ ${k + 1}.jpg`, width: 900, height: 600, mime_type: "image/jpeg" }));
const server = await serve(async (r) => {
  const u = new URL(r.url), m = u.pathname.match(/^\/api\/pr\/(image|albums)\/(\d+)/);
  if (m?.[1] === "image") return new Response(fakePhoto(Number(m[2])), { headers: { "content-type": "image/svg+xml" } });
  if (m) return Response.json({ album: albums[m[2] - 1], photos: photos(Number(m[2])) });
  if (u.pathname === "/api/pr/albums") return Response.json({ albums, has_more: false });
  if (u.pathname === "/api/pr/templates") return Response.json({ templates: [], hiddenBuiltinIds: [], visibilityFileId: "", warnings: [] });
  if (u.pathname.startsWith("/api/")) return Response.json({});
  return assets.fetch(r);
}, PORT);
const b = await openBrowser(ROOT + "public/manual-img");
let p = await b.page(MOBILE); await p.goto(BASE); await p.waitForTimeout(1200); await p.locator(".nav-create").click(); await p.waitForTimeout(700);
await b.shot(p, "picker", [".modal .search input", p.locator(".modal").getByText("กีฬาสีภายใน").locator("xpath=ancestor::button").first()]);
p = await b.page({ width: 1100, height: 900 }); await p.goto(BASE); await p.waitForTimeout(1000); await p.locator(".nav-create").click(); await p.waitForTimeout(600); await p.locator(".modal").getByText("กีฬาสีภายใน").first().click(); await p.waitForTimeout(800);
await p.getByPlaceholder("วางพาดหัวข่าวที่เตรียมไว้").fill("กีฬาสีภายใน สามัคคีเป็นหนึ่ง"); await p.locator(".layout-editor textarea").fill("โรงเรียนจัดการแข่งขันกีฬาสีภายใน เพื่อส่งเสริมสุขภาพและความสามัคคีของนักเรียน");
await p.evaluate(() => document.activeElement.blur()); await p.getByLabel("ปิดข้อความ").click(); await p.addStyleTag({ content: ".app-nav{display:none!important}" }); await p.waitForTimeout(2500);
await p.locator(".layout-card").evaluate((e) => e.scrollIntoView({ block: "start" }));
const cap = { clipTo: ".layout-card", pad: 12 };
await b.shot(p, "style", [".paper-button", ".shuffle-button", ".photo-strip", p.getByRole("button", { name: "ปรับแต่งแม่แบบ" })], cap);
await p.locator(".result-actions").evaluate((e) => e.scrollIntoView({ block: "end" })); await p.mouse.wheel(0, 40);
await b.shot(p, "text", [p.getByPlaceholder("วางพาดหัวข่าวที่เตรียมไว้"), ".layout-editor textarea", p.getByRole("button", { name: "ดูเต็ม / PDF" }), p.getByRole("button", { name: "ดาวน์โหลด PNG" })], cap);
await p.getByRole("button", { name: "ปรับแต่งแม่แบบ" }).click(); await p.waitForTimeout(1500); 
await b.shot(p, "editor", [p.locator(".overlay select").first(), p.locator(".resize-handle"), p.getByRole("button", { name: "ใช้กับข่าวนี้" })]);
p = await b.page(MOBILE); await p.goto(BASE); await p.waitForTimeout(1000); await p.locator(".app-nav button").last().click(); await p.waitForTimeout(600); await p.addStyleTag({ content: ".app-nav{display:none!important}" }); await p.locator(".settings-card").evaluate((e) => e.scrollIntoView({ block: "start" })); await p.mouse.wheel(0, 90);
await b.shot(p, "settings", [p.locator('.settings-card input[type="text"], .settings-card input:not([type])').first(), p.getByText("อัปโหลดตราโรงเรียน"), p.getByText("อัปโหลดรูป ผอ.")]);
await b.close(); server.close();
