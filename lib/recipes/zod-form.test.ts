import { z } from "zod";
import { zodObjectToParamDefinitions } from "./zod-form";

test("turns a wrapped enum into a select with labels", () => {
	const { look } = zodObjectToParamDefinitions(
		z.object({
			look: z
				.enum(["week", "one-thing"])
				.default("week")
				.catch("week")
				.meta({ title: "Look", options: { week: "Classic" } }),
		}),
	);
	expect(look).toEqual({
		label: "Look",
		type: "select",
		default: "week",
		options: [
			{ value: "week", label: "Classic" },
			{ value: "one-thing", label: "One thing" },
		],
	});
});
