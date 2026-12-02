// The key handles: turns and taps them with a real pointer in a real browser, and looks at what it does.
const { chromium, executablePath, BASE, OUT } = require("./browser.cjs");
const fs = require("fs"), path = require("path"), os = require("os");
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); };

(async () => {
  const browser = await chromium.launch({ executablePath, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
  const page = await (await browser.newContext({ viewport: { width: 998, height: 448 }, deviceScaleFactor: 2 })).newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.BASE || BASE + "?debug", { waitUntil: "networkidle" });
  const start = async () => { await page.click("button.start"); await page.waitForSelector("button.start", { state: "detached", timeout: 20000 }); };
  await start();
  const key = () => page.evaluate(() => window.__almagest.core.state.get().key);
  const hubName = () => page.locator(".dial-key").textContent();
  const sounding = () => page.evaluate(() => window.__almagest.core.state.get().sounding);
  const box = await page.locator("svg[aria-label='Circle of fifths']").boundingBox();
  const scale = box.width / 444;
  const at = (r, deg) => { const a = deg * Math.PI / 180; return [box.x + box.width / 2 + r * scale * Math.sin(a), box.y + box.height / 2 - r * scale * Math.cos(a)]; };
  // The two key handles: the rim's is major, the hub's is minor. Each sits over the key's own column.
  const R = { maj: 209, min: 47 };
  const col = async () => (await key()).col;
  /** Drags the handle of that mode from where it is around to a column. */
  const dial = async (to, ring) => {
    const from = (await col()) * 30, r = R[ring];
    const turn = ((to * 30 - from + 540) % 360) - 180;
    await page.mouse.move(...at(r, from)); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(...at(r, from + (turn * i) / 8));
    await page.mouse.up();
    if ((await key()).mode !== (ring === "min" ? "minor" : "major")) { await page.mouse.move(...at(r, to * 30)); await page.mouse.down(); await page.mouse.up(); }
  };
  const tap = async (ring) => { await page.mouse.move(...at(R[ring], (await col()) * 30)); await page.mouse.down(); await page.mouse.up(); };

  // The hub only names the key now: a touch or a drag from it does nothing.
  await page.mouse.move(...at(0, 0)); await page.mouse.down();
  await page.mouse.move(...at(20, 90), { steps: 4 }); await page.mouse.move(...at(120, 60), { steps: 6 }); await page.mouse.up();
  check("a drag from the middle of the hub plays nothing", (await sounding()) === null);
  check("and moves nothing", JSON.stringify(await key()) === JSON.stringify({ col: 0, mode: "major" }), JSON.stringify(await key()));

  // A touch on the handle of the mode in force changes nothing.
  await tap("maj");
  check("a touch on the rim handle in a major key changes nothing", JSON.stringify(await key()) === JSON.stringify({ col: 0, mode: "major" }), JSON.stringify(await key()));

  // Turning the rim handle moves the key, in major.
  await dial(2, "maj");
  check("the rim handle turned two columns makes D major", JSON.stringify(await key()) === JSON.stringify({ col: 2, mode: "major" }), JSON.stringify(await key()));
  check("the hub names the new key", (await hubName()) === "D", await hubName());
  check("and both handles followed it", await page.evaluate(() => document.querySelector(".handles").style.transform === "rotate(60deg)"), await page.evaluate(() => document.querySelector(".handles").style.transform));

  // Under the finger the handle slides, between columns as well as on them; the key waits for it to cross.
  await page.mouse.move(...at(R.maj, 60)); await page.mouse.down();
  await page.mouse.move(...at(R.maj, 66)); await page.mouse.move(...at(R.maj, 72));
  check("mid-turn, the handle is where the finger is", await page.evaluate(() => document.querySelector(".handles").style.transform === "rotate(72deg)"), await page.evaluate(() => document.querySelector(".handles").style.transform));
  check("and the key hasn't changed yet", (await col()) === 2);
  await page.mouse.move(...at(R.maj, 60)); await page.mouse.up();
  check("let go, it settles back on the key's column", await page.evaluate(() => document.querySelector(".handles").style.transform === "rotate(60deg)"));

  // A tap on the hub handle is the relative minor; the lit region stays.
  await tap("min");
  check("a tap on the hub handle makes B minor", JSON.stringify(await key()) === JSON.stringify({ col: 2, mode: "minor" }), JSON.stringify(await key()));
  check("the hub says so", (await hubName()) === "B" && (await page.locator(".dial-mode").textContent()) === "minor");
  check("and the hub handle is the solid one", await page.evaluate(() => document.querySelector(".handle.on [data-head]")?.getAttribute("data-head") === "minor"));

  // Turning the hub handle moves the key, in minor.
  await dial(11, "min");
  check("the hub handle turned to the eleventh column makes D minor", JSON.stringify(await key()) === JSON.stringify({ col: 11, mode: "minor" }) && (await hubName()) === "D", JSON.stringify(await key()));
  check("and dialing plays nothing", (await sounding()) === null);
  await page.screenshot({ path: `${OUT}/dial-minor.png` });

  // A chord that's ringing keeps its notes while the key moves; its numeral follows the key.
  await dial(0, "maj");
  await page.evaluate(() => window.__almagest.core.send({ type: "ringChanged", ms: 3000 }));
  const [gx, gy] = at(176, 30);
  await page.mouse.move(gx, gy); await page.mouse.down(); await page.mouse.up();
  const before = JSON.stringify(await sounding());
  const num1 = await page.evaluate(() => window.__almagest.core.views.readout.get().numeral);
  await dial(1, "maj");
  const after = JSON.stringify(await sounding());
  const num2 = await page.evaluate(() => window.__almagest.core.views.readout.get().numeral);
  check("what's ringing keeps its notes while the key moves", before === after, after);
  check("and its numeral follows the key", num1 !== num2, `${num1} to ${num2}`);
  await page.screenshot({ path: `${OUT}/dial.png` });

  await dial(4, "min");
  await page.waitForTimeout(200);
  await page.reload({ waitUntil: "networkidle" });
  await start();
  check("the key survives a reload", JSON.stringify(await key()) === JSON.stringify({ col: 4, mode: "minor" }), JSON.stringify(await key()));
  check("no page errors", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(failed ? `\n${failed} failed` : "\nall passed");
})().catch((e) => { console.error(e); process.exit(1); });
