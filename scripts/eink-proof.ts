/**
 * Proof Storybook stories the way the Inky Impression 13.3 receives them:
 * Chrome at 2x, resize, snap to the six inks, then repaint with measured ink.
 *
 *   pnpm storybook   # in another terminal
 *   npx --yes tsx scripts/eink-proof.ts <out-dir> <story-id>...
 *
 * Writes <story>.device.png (what to send) and <story>.panel.png (how it looks).
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { panelInk } from "@/components/eink/panel";
import { type Ink, ink } from "@/components/eink/tokens";
import { encodeExactPalettePng } from "@/lib/render/indexed-png";
import { reducePngToPalette } from "@/lib/render/palette-reduction";
import { parseHexColor } from "@/lib/trmnl/palette-colors";

async function main() {
	const [out, ...stories] = process.argv.slice(2);
	if (!out || stories.length === 0)
		throw new Error("Usage: eink-proof.ts <out-dir> <story-id>...");
	const base = process.env.STORYBOOK_URL ?? "http://localhost:6006";
	await mkdir(out, { recursive: true });

	const names = Object.keys(ink) as Ink[];
	const palette = names.map((name) => parseHexColor(ink[name]));
	const key = (r: number, g: number, b: number) => (r << 16) | (g << 8) | b;
	const printed = new Map(
		names.map((name) => {
			const { r, g, b } = parseHexColor(ink[name]);
			return [key(r, g, b), parseHexColor(panelInk[name])];
		}),
	);

	const browser = await puppeteer.launch({
		channel: process.env.CHROME_EXECUTABLE_PATH ? undefined : "chrome",
		executablePath: process.env.CHROME_EXECUTABLE_PATH,
	});
	try {
		for (const story of stories) {
			const page = await browser.newPage();
			await page.setViewport({
				width: 1700,
				height: 1300,
				deviceScaleFactor: 2,
			});
			await page.goto(
				`${base}/iframe.html?id=${story}&viewMode=story&args=mode:file;width:1600`,
				{ waitUntil: "networkidle0" },
			);
			await page.evaluate(() => document.fonts.ready);
			const art = await page.waitForSelector("svg[role=img]");
			if (!art) throw new Error(`No artwork in ${story}`);
			const shot = Buffer.from(await art.screenshot());
			const resized = await sharp(shot).resize(1600, 1200).png().toBuffer();
			const snapped = await reducePngToPalette(resized, palette, "snap");
			const { data, info } = await sharp(snapped)
				.removeAlpha()
				.raw()
				.toBuffer({ resolveWithObject: true });
			const device = encodeExactPalettePng(
				data,
				info.width,
				info.height,
				palette,
			);
			if (!device) throw new Error(`${story} is not pure ink`);
			const panel = Buffer.from(data);
			for (let i = 0; i < data.length; i += 3) {
				const color = printed.get(key(data[i], data[i + 1], data[i + 2]));
				if (color) panel.set([color.r, color.g, color.b], i);
			}
			const file = path.join(out, story.split("--").at(-1) ?? story);
			await writeFile(`${file}.device.png`, device);
			await sharp(panel, { raw: { width: 1600, height: 1200, channels: 3 } })
				.png({ palette: true })
				.toFile(`${file}.panel.png`);
			console.log(`${file}.device.png ${(device.length / 1000).toFixed(0)} kB`);
			await page.close();
		}
	} finally {
		await browser.close();
	}
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
