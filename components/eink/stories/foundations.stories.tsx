import type { Meta, StoryObj } from "@storybook/react-vite";
import { calendarCycle, fontSize, space } from "..";
import { DitherEvidence, InkTones, PairingMatrix } from "./guide";

const meta: Meta = { title: "Foundations/Tokens" };
export default meta;

export const Inks: StoryObj = { render: () => <InkTones /> };
export const Pairings: StoryObj = { render: () => <PairingMatrix /> };
export const Dithering: StoryObj = { render: () => <DitherEvidence /> };

export const CalendarCycle: StoryObj = {
	render: () => (
		<div style={{ display: "flex", gap: 8 }}>
			{calendarCycle.map((hex) => (
				<div
					key={hex}
					style={{
						width: 60,
						height: 60,
						background: hex,
						border: "1px solid #000",
					}}
				/>
			))}
		</div>
	),
};

export const Typography: StoryObj = {
	render: () => (
		<div style={{ fontFamily: "inter" }}>
			{Object.entries(fontSize).map(([name, value]) => (
				<div key={name} style={{ fontSize: value }}>
					{name} {value}px
				</div>
			))}
		</div>
	),
};

export const Spacing: StoryObj = {
	render: () => (
		<div style={{ display: "grid", gap: 8, fontFamily: "inter" }}>
			{Object.entries(space).map(([name, value]) => (
				<div key={name} style={{ display: "flex", gap: 12 }}>
					<div style={{ width: value, height: 20, background: "#000" }} />
					{name} {value}px
				</div>
			))}
		</div>
	),
};
