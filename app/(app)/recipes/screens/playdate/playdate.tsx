import { z } from "zod";
import type { RecipeDefinition } from "@/lib/recipes/types";
import { PreSatori } from "@/utils/pre-satori";
import getData, { type PlaydateData } from "./getData";

export const paramsSchema = z.object({
	gameSlug: z
		.string()
		.default("")
		.describe(
			"Catalog slug to always show, e.g. 'mars-after-midnight'. Leave blank to cycle through random games.",
		)
		.meta({
			title: "Pin a game (optional)",
			placeholder: "mars-after-midnight",
		}),
});

export const dataSchema = z.object({
	imageUrl: z.string().optional(),
	name: z.string().optional(),
	developer: z.string().optional(),
	slug: z.string().optional(),
});

export default function Playdate({
	imageUrl = "https://media-cdn.play.date/media/games/486467/website_feature_image_composite_6A68OUB.png",
	name = "ClayDate",
	width = 800,
	height = 480,
}: Partial<PlaydateData> & { width?: number; height?: number }) {
	return (
		<PreSatori width={width} height={height}>
			<div className="w-full h-full bg-black flex flex-col relative">
				{/* Full-bleed title card. getData pre-resizes the 1600x960 source to
				    the panel for an exact 1:2 downscale, so object-cover is 1:1. */}
				<picture className="w-full h-full absolute inset-0">
					{/* NOTE: Satori/Takumi do not support the Next.js Image component. */}
					<source srcSet={imageUrl} type="image/png" />
					<img
						src={imageUrl}
						alt={name}
						width={width}
						height={height}
						className="w-full h-full object-cover"
						style={{ imageRendering: "pixelated" }}
					/>
				</picture>
			</div>
		</PreSatori>
	);
}

export const definition: RecipeDefinition<
	typeof paramsSchema,
	typeof dataSchema
> = {
	meta: {
		slug: "playdate",
		title: "Playdate Catalog",
		description:
			"Cycles through title cards from the Playdate Catalog (play.date/games). Picks a random game each render and shows its feature art — a natural fit for 1-bit e-ink.",
		published: true,
		tags: ["bitmap", "image", "api", "live-data", "games"],
		author: { name: "BYOS", github: "" },
		category: "display-components",
		version: "0.1.0",
		createdAt: "2026-06-05T00:00:00Z",
		updatedAt: "2026-06-05T00:00:00Z",
	},
	paramsSchema,
	dataSchema,
	getData: async (params) => getData(params),
	Component: ({ width, height, data }) => (
		<Playdate {...data} width={width} height={height} />
	),
};
