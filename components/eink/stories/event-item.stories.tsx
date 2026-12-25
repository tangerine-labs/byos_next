import type { Meta, StoryObj } from "@storybook/react-vite";
import { DayColumn, EventItem, ink } from "..";
import { Canvas, px } from "./story-helpers";

const meta: Meta<typeof EventItem> = {
	title: "Components/EventItem",
	component: EventItem,
	args: { time: "18.00", title: "Scouts", colors: [ink.black], px },
	render: (args) => (
		<Canvas width={200} height={110}>
			<EventItem {...args} />
		</Canvas>
	),
};
export default meta;
type Story = StoryObj<typeof EventItem>;

export const Default: Story = {};
export const Shared: Story = { args: { colors: [ink.black, ink.blue] } };
/** Breaks rule 6: yellow on white without an outline. */
export const Yellow: Story = { args: { colors: [ink.yellow] } };
export const LongTitle: Story = {
	args: {
		title: "Forældremøde med hele klassen og efterfølgende fællesspisning",
	},
};
export const InDayColumn: Story = {
	render: (args) => (
		<Canvas width={200} height={180}>
			<DayColumn px={px}>
				<EventItem
					{...args}
					time="hele dagen"
					title="Grundlovsdag"
					colors={[ink.red]}
				/>
				<EventItem {...args} />
			</DayColumn>
		</Canvas>
	),
};
