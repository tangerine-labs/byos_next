/// <reference types="jest" />

import sharp from "sharp";
import type { TrmnlModel, TrmnlPalette } from "@/lib/trmnl/types";
import { renderDeviceImage } from "./device-image";

const INKS = ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#000000", "#FFFFFF"];

const palette: TrmnlPalette = { id: "color-6a", name: "6", colors: INKS };

function model(name: string): TrmnlModel {
	return {
		name,
		label: name,
		width: 60,
		height: 10,
		colors: 2,
		bit_depth: 1,
		scale_factor: 1,
		rotation: 0,
		mime_type: "image/png",
		offset_x: 0,
		offset_y: 0,
		palette_ids: ["color-6a"],
		image_size_limit: undefined,
	};
}

/** Six vertical bars, one per ink. */
async function bars(): Promise<Buffer> {
	const rgb = Buffer.alloc(60 * 10 * 3);
	for (let i = 0; i < 600; i++) {
		const hex = INKS[Math.floor((i % 60) / 10)].slice(1);
		rgb.set(Buffer.from(hex, "hex"), i * 3);
	}
	return sharp(rgb, { raw: { width: 60, height: 10, channels: 3 } })
		.png()
		.toBuffer();
}

async function barColors(png: Buffer): Promise<string[]> {
	const { data, info } = await sharp(png)
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	return INKS.map((_, bar) => {
		const offset = (bar * 10 + 5) * info.channels;
		const hex = data.subarray(offset, offset + 3).toString("hex");
		return `#${hex.toUpperCase()}`;
	});
}

describe("renderDeviceImage color-6a", () => {
	it("sends Inky panels the exact registry colours", async () => {
		const image = await renderDeviceImage({
			png: await bars(),
			profile: { model: model("inky_impression_13_3"), palette },
		});
		expect(await barColors(image.buffer)).toEqual(INKS);
	});

	it("keeps all six inks distinct on Spectra firmware", async () => {
		const image = await renderDeviceImage({
			png: await bars(),
			profile: { model: model("seeed_e1004"), palette },
		});
		expect(new Set(await barColors(image.buffer)).size).toBe(6);
	});
});
