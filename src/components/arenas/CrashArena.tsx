import { useMemo } from "react";
import { cn } from "../../utils";

export type CrashPhase = "idle" | "running" | "cashed" | "crashed";

interface CrashArenaProps {
	multiplier: number;
	phase: CrashPhase;
	subText: string;
}

const VW = 760;
const VH = 400;

function buildCurve(mult: number) {
	const p = Math.max(0, Math.min(1, Math.log(Math.max(1, mult)) / Math.log(24)));
	const tipX = 30 + p * 690;
	const tipY = VH - 20 - p * 350;
	const N = 28;
	const pts: [number, number][] = [];
	for (let i = 0; i <= N; i++) {
		const t = i / N;
		const x = t * tipX;
		const y = VH - 20 - (VH - 20 - tipY) * Math.pow(t, 1.7);
		pts.push([x, y]);
	}
	const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
	const area = `${line} ${tipX.toFixed(1)},${VH} 0,${VH}`;
	// tangent slope at the tip for rocket rotation
	const slope = -(VH - 20 - tipY) * 1.7 / (tipX || 1);
	const rot = (Math.atan2(slope, 1) * 180) / Math.PI + 90;
	return { line, area, tipX, tipY, rot };
}

const cloud = (
	<g>
		<ellipse cx="-34" cy="2" rx="46" ry="24" fill="#FFFFFF" />
		<ellipse cx="14" cy="-8" rx="34" ry="22" fill="#FFFFFF" />
		<ellipse cx="48" cy="4" rx="40" ry="20" fill="#F4F8FF" />
		<ellipse cx="0" cy="12" rx="62" ry="19" fill="#ECF3FF" />
	</g>
);

export default function CrashArena({ multiplier, phase, subText }: CrashArenaProps) {
	const { line, area, tipX, tipY, rot } = useMemo(() => buildCurve(multiplier), [multiplier]);
	const showRocket = phase !== "crashed";
	const textColor =
		phase === "cashed" ? "#2FFF8A" : phase === "crashed" ? "#FFE07A" : "#FFFFFF";

	return (
		<div className="absolute inset-0 overflow-hidden">
			{/* Sky */}
			<div className="absolute inset-0 bg-[linear-gradient(180deg,#2E6BD6_0%,#4E8FE8_42%,#8FC0F2_78%,#CDE6FB_100%)]" />

			{/* Sun */}
			<svg viewBox="0 0 140 140" className="absolute right-8 top-6 h-[110px] w-[110px] md:h-[150px] md:w-[150px]">
				<g stroke="#FFD64D" strokeWidth="7" strokeLinecap="round">
					<path d="M70 30v-14M70 110v14M30 70h-14M110 70h14M45 45 35 35M95 95l10 10M95 45l10-10M45 95l-10 10" />
				</g>
				<circle cx="70" cy="70" r="30" fill="#FFD64D" />
				<circle cx="70" cy="70" r="30" fill="none" stroke="#FFC01F" strokeWidth="3" />
			</svg>

			{/* Drifting clouds */}
			<svg viewBox="0 0 980 440" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
				<g className="hg-cloud-up2" opacity=".82">
					{[
						[470, 40, 0.6], [840, 120, 0.5], [250, 205, 0.72], [600, 300, 0.55], [70, 470, 0.66],
					].map(([x, y, s], i) => (
						<g key={i} transform={`translate(${x} ${y}) scale(${s})`}>{cloud}</g>
					))}
					<g transform="translate(0 440)">
						{[
							[470, 40, 0.6], [840, 120, 0.5], [250, 205, 0.72], [600, 300, 0.55], [70, 470, 0.66],
						].map(([x, y, s], i) => (
							<g key={i} transform={`translate(${x} ${y}) scale(${s})`}>{cloud}</g>
						))}
					</g>
				</g>
				<g className="hg-cloud-up1">
					{[
						[180, 60, 1.05], [650, 150, 0.9], [360, 250, 1.1], [790, 340, 0.72], [120, 395, 0.95],
					].map(([x, y, s], i) => (
						<g key={i} transform={`translate(${x} ${y}) scale(${s})`}>{cloud}</g>
					))}
					<g transform="translate(0 440)">
						{[
							[180, 60, 1.05], [650, 150, 0.9], [360, 250, 1.1], [790, 340, 0.72], [120, 395, 0.95],
						].map(([x, y, s], i) => (
							<g key={i} transform={`translate(${x} ${y}) scale(${s})`}>{cloud}</g>
						))}
					</g>
				</g>
			</svg>

			{/* Trajectory + rocket */}
			<svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
				<defs>
					<linearGradient id="hgCrashFill" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#FF7A2F" stopOpacity=".5" />
						<stop offset="1" stopColor="#FF7A2F" stopOpacity="0" />
					</linearGradient>
				</defs>
				<polygon points={area} fill="url(#hgCrashFill)" />
				<polyline points={line} fill="none" stroke={phase === "crashed" ? "#FF5A4D" : "#2FFF8A"} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
				{showRocket && (
					<g transform={`translate(${tipX} ${tipY}) rotate(${rot})`}>
						<ellipse cx="0" cy="34" rx="9" ry="22" fill="#FFD24D" opacity=".7" />
						<ellipse cx="0" cy="26" rx="5" ry="13" fill="#FFF3C0" />
						<path d="M-11 2-21 18-11 15Z" fill="#D92B1F" />
						<path d="M11 2 21 18 11 15Z" fill="#D92B1F" />
						<path d="M0-24C8-24 11-10 11 2V15H-11V2C-11-10-8-24 0-24Z" fill="#F2F4F7" />
						<path d="M0-24C4-19 7-11 7-6H-7C-7-11-4-19 0-24Z" fill="#E23B2E" />
						<path d="M-11 9H11V15H-11Z" fill="#C6CDD6" />
						<circle cx="0" cy="-1" r="4.5" fill="#8FD0FF" />
						<circle cx="0" cy="-1" r="4.5" fill="none" stroke="#5B7690" strokeWidth="1.5" />
					</g>
				)}
			</svg>

			{/* Multiplier text */}
			<div className="pointer-events-none absolute inset-0 grid place-items-center">
				<div className="text-center">
					<div
						className="hg-num font-display text-6xl font-bold md:text-[104px]"
						style={{ color: textColor, textShadow: "0 4px 24px rgba(11,40,90,.55)" }}
					>
						{multiplier.toFixed(2)}×
					</div>
					<div className={cn("mt-4 font-sans text-base font-semibold text-white/90", "[text-shadow:0_2px_8px_rgba(11,40,90,.5)]")}>
						{subText}
					</div>
				</div>
			</div>
		</div>
	);
}
