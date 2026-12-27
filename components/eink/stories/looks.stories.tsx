import type { Meta, StoryObj } from "@storybook/react-vite";
import { type Look, LookScreen, looks } from "../looks";
import type { Week } from "../looks/week";
import { PanelPreview, type PreviewMode } from "./panel-preview";
import {
	emptyWeek,
	mondayWeek,
	packedWeek,
	quietWeek,
	sampleWeek,
	summerWeek,
	sundayWeek,
	twoPeopleWeek,
} from "./sample-week";

const weeks = {
	Friday: sampleWeek,
	Monday: mondayWeek,
	"Sunday night": sundayWeek,
	"Two people": twoPeopleWeek,
	June: summerWeek,
	Packed: packedWeek,
	"All-day only": quietWeek,
	Empty: emptyWeek,
} satisfies Record<string, Week>;

type Args = { mode: PreviewMode; width: number; week: keyof typeof weeks };

const meta: Meta<Args> = {
	title: "Screens/Calendar looks",
	args: { mode: "evening", width: 1180, week: "Friday" },
	argTypes: {
		mode: {
			control: "inline-radio",
			options: ["evening", "daylight", "file"],
			description:
				"evening: colours measured from the photo. daylight: estimate. file: the hex values we send.",
		},
		week: { control: "select", options: Object.keys(weeks) },
	},
};
export default meta;
type Story = StoryObj<Args>;

const names = Object.keys(looks) as Look[];

const single = (look: Look): Story => ({
	render: ({ mode, width, week }) => (
		<PanelPreview mode={mode} width={width}>
			<LookScreen look={look} week={weeks[week]} width={1600} height={1200} />
		</PanelPreview>
	),
});

/** Every look with one week. Change the week to stress them. */
export const Compare: Story = {
	args: { width: 640 },
	render: ({ mode, width, week }) => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: 32 }}>
			{names.map((look) => (
				<figure key={look} style={{ margin: 0 }}>
					<PanelPreview mode={mode} width={width}>
						<LookScreen
							look={look}
							week={weeks[week]}
							width={1600}
							height={1200}
						/>
					</PanelPreview>
					<figcaption style={{ font: "600 16px inter", marginTop: 8 }}>
						{look}
					</figcaption>
				</figure>
			))}
		</div>
	),
};
export const Daylight = single("daylight");
export const OneThing = single("one-thing");
export const Ridgeline = single("ridgeline");
export const Transit = single("transit");
export const Poster = single("poster");
