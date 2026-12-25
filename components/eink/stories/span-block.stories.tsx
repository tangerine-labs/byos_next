import type { Meta, StoryObj } from "@storybook/react-vite";
import { ink, SpanBlock } from "..";
import { Canvas, px } from "./story-helpers";

const meta: Meta<typeof SpanBlock> = {
	title: "Components/SpanBlock",
	component: SpanBlock,
	args: {
		title: "Konference",
		colors: [ink.blue],
		startIndex: 1,
		span: 3,
		row: 0,
		px,
	},
	render: (args) => (
		<Canvas width={1000} height={40}>
			<div
				className="grid w-full"
				style={{ gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}
			>
				<SpanBlock {...args} />
			</div>
		</Canvas>
	),
};
export default meta;
type Story = StoryObj<typeof SpanBlock>;

export const Blue: Story = {};
export const Black: Story = { args: { colors: [ink.black] } };
export const Yellow: Story = { args: { colors: [ink.yellow] } };
/** Breaks rules 1 and 2: black text on solid green. */
export const Green: Story = { args: { colors: [ink.green] } };
export const Shared: Story = { args: { colors: [ink.black, ink.blue] } };
export const ContinuesBothWays: Story = {
	args: { startIndex: 0, span: 7, continuesBefore: true, continuesAfter: true },
};
