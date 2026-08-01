import { useMemo } from "react";
import ResultBanner from "./ResultBanner";

interface RouletteArenaProps {
	/** wheel rotation in degrees */
	rotation: number;
	spinning: boolean;
	text: string;
	subText: string;
	result: { show: boolean; win: boolean; amount: string };
}

const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const SEG = 360 / 37;

// angle measured clockwise from top → svg point
function pt(angleCW: number, r: number): [number, number] {
	const a = ((angleCW - 90) * Math.PI) / 180;
	return [r * Math.cos(a), r * Math.sin(a)];
}

export default function RouletteArena({ rotation, spinning, text, subText, result }: RouletteArenaProps) {
	const { segs, nums } = useMemo(() => {
		const segs = ORDER.map((n, i) => {
			const [x0, y0] = pt(i * SEG - SEG / 2, 174);
			const [x1, y1] = pt(i * SEG + SEG / 2, 174);
			const fill = n === 0 ? "#12934F" : RED.has(n) ? "#C4231A" : "#1B2129";
			return { d: `M0 0 L${x0.toFixed(1)} ${y0.toFixed(1)} A174 174 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`, fill };
		});
		const nums = ORDER.map((n, i) => {
			const [x, y] = pt(i * SEG, 145);
			return { n, x, y, rot: i * SEG };
		});
		return { segs, nums };
	}, []);

	return (
		<div className="absolute inset-0 grid place-items-center overflow-hidden">
			<div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,#20202E,#13131C_55%,#0A0A11_100%)]" />

			<ResultBanner {...result} />

			<div className="relative flex flex-col items-center gap-3 lg:gap-6">
				<svg viewBox="-210 -210 420 420" className="hg-bob h-[196px] w-[196px] drop-shadow-[0_24px_40px_rgba(0,0,0,.55)] sm:h-[240px] sm:w-[240px] lg:h-[400px] lg:w-[400px]">
					<defs>
						<radialGradient id="hgRimG" cx="42%" cy="36%" r="70%">
							<stop offset="0" stopColor="#5A4326" />
							<stop offset="55%" stopColor="#3A2A17" />
							<stop offset="100%" stopColor="#22160C" />
						</radialGradient>
						<radialGradient id="hgHubG" cx="42%" cy="34%" r="70%">
							<stop offset="0" stopColor="#FFE98A" />
							<stop offset="55%" stopColor="#E8A400" />
							<stop offset="100%" stopColor="#8A6000" />
						</radialGradient>
					</defs>
					<circle r="200" fill="#0A0A11" />
					<circle r="196" fill="url(#hgRimG)" />
					<circle r="196" fill="none" stroke="#6B5228" strokeWidth="2" />
					<circle r="180" fill="none" stroke="#241812" strokeWidth="4" />
					<g
						style={{
							transform: `rotate(${rotation}deg)`,
							transition: spinning ? "transform 4.2s cubic-bezier(.12,.66,.16,1)" : "none",
						}}
					>
						<circle r="174" fill="#0C0E12" />
						{segs.map((s, i) => (
							<path key={i} d={s.d} fill={s.fill} stroke="#0A0C10" strokeWidth="1" />
						))}
						<circle r="116" fill="none" stroke="#3A2A17" strokeWidth="3" />
						<g>
							{nums.map((m, i) => (
								<text
									key={i}
									x={m.x.toFixed(1)}
									y={m.y.toFixed(1)}
									transform={`rotate(${m.rot.toFixed(1)} ${m.x.toFixed(1)} ${m.y.toFixed(1)})`}
									textAnchor="middle"
									dominantBaseline="central"
									fill="#F6F8FA"
									style={{ font: "600 12px Manrope,sans-serif" }}
								>
									{m.n}
								</text>
							))}
						</g>
						<circle r="112" fill="#14161C" />
						<circle r="112" fill="none" stroke="#2A2F38" strokeWidth="1.5" />
						<g stroke="#2A2F38" strokeWidth="6" opacity=".9">
							<path d="M0-112 0 112M-112 0 112 0M-79-79 79 79M79-79-79 79" />
						</g>
						<circle r="52" fill="url(#hgHubG)" />
						<circle r="52" fill="none" stroke="#FFE07A" strokeWidth="2" />
						<circle r="30" fill="#3A2A17" />
						<circle r="12" fill="#FFE07A" />
					</g>
					{/* ball + pointer (fixed at top) */}
					<circle cx="0" cy="-150" r="9" fill="#F4F7FA" />
					<circle cx="-3" cy="-153" r="3" fill="#FFFFFF" />
					<path d="M0-176 -13-206 13-206Z" fill="#FFD600" stroke="#8A6000" strokeWidth="1.5" />
				</svg>
				<div className="text-center">
					<div className="hg-num font-display text-xl font-bold text-hg-text lg:text-[34px]">{text}</div>
					<div className="mt-1 font-sans text-xs font-medium text-hg-muted lg:mt-2 lg:text-sm">{subText}</div>
				</div>
			</div>
		</div>
	);
}
