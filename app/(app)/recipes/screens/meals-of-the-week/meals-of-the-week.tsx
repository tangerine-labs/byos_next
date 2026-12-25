import { z } from "zod";
import type { RecipeDefinition } from "@/lib/recipes/types";
import getData, { type Weekday } from "./getData";

export const paramsSchema = z.object({});

export const dataSchema = z.object({
	weekdays: z
		.array(
			z.object({
				day: z.string(),
				snack: z.string(),
				lunch: z.string(),
				dinner: z.string(),
			}),
		)
		.default([]),
});

const ICON_BASE = "https://tangerine-labs.com/week-dinners/lucide-icons";

interface MealsOfTheWeekProps {
	weekdays?: Weekday[];
	width?: number;
	height?: number;
}

export default function MealsOfTheWeek({
	weekdays = [],
	width = 800,
	height = 480,
}: MealsOfTheWeekProps) {
	return (
		<>
			<link rel="stylesheet" href="https://trmnl.com/css/latest/plugins.css" />
			<script src="https://trmnl.com/js/latest/plugins.js" defer />
			<div
				className="environment trmnl"
				style={{
					width,
					height,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					background: "#fff",
				}}
			>
				{/* The TRMNL Framework .screen is a fixed 800×480; scale it to fill
				    larger panels (e.g. TRMNL X 1872×1404) centered on white. OG
				    devices render at 800×480 so the scale is 1 (no change). */}
				<div
					className="screen"
					style={{
						transform: `scale(${Math.min(width / 800, height / 480)})`,
						transformOrigin: "center",
					}}
				>
					<div className="view view--full">
						<div className="layout layout--col gap">
							<div className="title title--large lg:title--xlarge mb--large">
								Weekly Schedule
							</div>
							<div className="grid grid--cols-5 portrait:grid--cols-1 gap stretch-y mt--large">
								{weekdays.map((day) => (
									<div
										key={day.day}
										className="col gap--small bg--gray-75 rounded--base"
									>
										<div className="title title--large lg:title--xlarge">
											{day.day}
										</div>

										<div className="item mt--large">
											<div className="content">
												<div className="label label--large label--underline">
													<img
														src={`${ICON_BASE}/apple.svg`}
														className="icon"
														width={24}
														height={24}
														alt=""
													/>{" "}
													Snack
												</div>
												<div
													className="description description--large lg:description--xlarge"
													data-clamp="4"
												>
													{day.snack}
												</div>
											</div>
										</div>

										<div className="item mt--large">
											<div className="content">
												<div className="label label--large label--underline">
													<img
														src={`${ICON_BASE}/sandwich.svg`}
														className="icon"
														width={24}
														height={24}
														alt=""
													/>{" "}
													Lunch
												</div>
												<div
													className="description description--large lg:description--xlarge"
													data-clamp="4"
												>
													{day.lunch}
												</div>
											</div>
										</div>

										<div className="item mt--large">
											<div className="content">
												<div className="label label--large label--underline">
													<img
														src={`${ICON_BASE}/utensils.svg`}
														className="icon"
														width={24}
														height={24}
														alt=""
													/>{" "}
													Dinner
												</div>
												<div
													className="description description--large lg:description--xlarge"
													data-clamp="4"
												>
													{day.dinner}
												</div>
											</div>
										</div>
									</div>
								))}
							</div>
						</div>
						<div className="title_bar">
							<span className="title">Week Dinners</span>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

export const definition: RecipeDefinition<
	typeof paramsSchema,
	typeof dataSchema
> = {
	meta: {
		slug: "meals-of-the-week",
		title: "Meals of the week",
		description:
			"Weekly weekday meal schedule (snack, lunch, dinner). Data refreshes every 15 minutes. Requires REACT_RENDERER=browser and the Chrome sidecar for TRMNL Framework styling.",
		published: true,
		tags: ["food", "schedule", "live-data"],
		author: { name: "BYOS", github: "" },
		category: "food",
		version: "0.1.0",
		createdAt: "2026-05-31T00:00:00Z",
		updatedAt: "2026-05-31T00:00:00Z",
	},
	paramsSchema,
	dataSchema,
	getData: async () => getData(),
	Component: ({ width, height, data }) => (
		<MealsOfTheWeek {...data} width={width} height={height} />
	),
};
