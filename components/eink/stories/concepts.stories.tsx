import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentType } from "react";
import { Daylight } from "./concepts/daylight";
import { OneThing } from "./concepts/one-thing";
import { Poster } from "./concepts/poster";
import { Ridgeline } from "./concepts/ridgeline";
import { Transit } from "./concepts/transit";
import { sampleWeek, summerWeek, type Week } from "./concepts/week";
import { PanelPreview, type PreviewMode } from "./panel-preview";

type Args = { mode: PreviewMode; width: number };

const meta: Meta<Args> = {
	title: "Concepts/Five big ideas",
	args: { mode: "evening", width: 1180 },
	argTypes: {
		mode: {
			control: "inline-radio",
			options: ["evening", "daylight", "file"],
			description:
				"evening: colours measured from the photo. daylight: estimate. file: the hex values we send.",
		},
	},
};
export default meta;
type Story = StoryObj<Args>;

const concept = (Concept: ComponentType<{ week: Week }>, week = sampleWeek) =>
	({
		render: ({ mode, width }) => (
			<PanelPreview mode={mode} width={width}>
				<Concept week={week} />
			</PanelPreview>
		),
	}) satisfies Story;

export const Compare: Story = {
	args: { width: 640 },
	render: ({ mode, width }) => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: 32 }}>
			{Object.entries({ Daylight, OneThing, Ridgeline, Transit, Poster }).map(
				([name, Concept]) => (
					<figure key={name} style={{ margin: 0 }}>
						<PanelPreview mode={mode} width={width}>
							<Concept week={sampleWeek} />
						</PanelPreview>
						<figcaption style={{ font: "600 16px inter", marginTop: 8 }}>
							{name}
						</figcaption>
					</figure>
				),
			)}
		</div>
	),
};
export const DaylightWindow = concept(Daylight);
export const DaylightInJune = concept(Daylight, summerWeek);
export const OneThingAtATime = concept(OneThing);
export const WeekAsTerrain = concept(Ridgeline);
export const FamilyTransitMap = concept(Transit);
export const WeekAsPoster = concept(Poster);
