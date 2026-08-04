import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TRAFFIC } from "../../config/chickenRoad";
import type { Difficulty } from "../../config/chickenRoad";

/**
 * Each lane deeper into the road runs faster. Gaps grow with the speed so the
 * crossing window only narrows by LANE_GAP_RAMP per lane — the road gets harder
 * without any lane becoming impossible.
 */
const LANE_SPEED_RAMP = 0.06;
const LANE_GAP_RAMP = 0.02;

interface ChickenRoadArenaProps {
	/** multiplier label per lane, index 0 → lane 1 */
	lanes: string[];
	/** lane the chicken is standing on; 0 = still on the kerb */
	lane: number;
	/** true while the chicken is walking into `lane + 1` */
	crossing: boolean;
	dead: boolean;
	difficulty: Difficulty;
	/** multiplier banked so far, shown on the tag under the chicken */
	mult: string;
	result: { show: boolean; win: boolean; amount: string };
	tokenSymbol: string;
	/** the chicken reached the far side of the lane */
	onArrive: () => void;
	/** a car caught the chicken */
	onHit: () => void;
}

/* ── Geometry, in design units (everything is multiplied by `k` to draw) ──── */
const PAVE_W = 200;
const LANE_W = 168;
const KERB_X = 110;
const END_PAVE_W = 260;
const CROSS_MS = 460;

/** how far above the chicken the boom drops, and where stopped bumpers rest */
const STOP_OFFSET = 74;
/** height of the little jump between lanes */
const HOP_H = 20;
/** bumper-to-bumper minimum once a faster car catches a slower one */
const MIN_FOLLOW = 26;

/**
 * How far the camera pulls back per difficulty. The easy road is quiet, so it is
 * framed tighter to keep it tense; hard and hardcore sit further back because you
 * need to read several cars ahead to find a gap.
 */
const ZOOM: Record<Difficulty, number> = { easy: 1.32, medium: 1.15, hard: 1, hardcore: 1 };

const laneX = (i: number) => PAVE_W + (i - 0.5) * LANE_W;
const chickenX = (lane: number) => (lane === 0 ? KERB_X : laneX(lane));

/* Hitboxes, half-extents in design units. */
const CHICK_HALF_W = 38;
const CHICK_HALF_H = 40;
const CAR_HALF_W = 52;
/** how close an oncoming car has to be before the chicken panics */
const SCARE_RANGE = 210;
/** a car this far sideways still counts as a close call — just over one lane, so
 *  waiting on the kerb with something bearing down next to you is unnerving too */
const SCARE_X = LANE_W * 1.15;
/** hold the panicked face this long after the car has gone by */
const SCARE_HOLD = 650;

/* ── Traffic ───────────────────────────────────────────────────────────── */

const CARS = ["truck", "ice", "police", "fire", "red"] as const;
type CarKind = (typeof CARS)[number];

const CAR_H: Record<CarKind, number> = { truck: 196, ice: 196, police: 188, fire: 204, red: 180 };

/** Cars live in design units so a change of zoom never disturbs the traffic. */
interface Car {
	id: number;
	kind: CarKind;
	/** top edge */
	y: number;
	/** height */
	h: number;
	/** this driver's share of the lane speed — nobody drives exactly the limit */
	v: number;
}

/** Four wheels, identical on every vehicle. */
const wheels = (
	<>
		<rect x="2" y="34" width="12" height="34" rx="5" fill="#22262B" />
		<rect x="98" y="34" width="12" height="34" rx="5" fill="#22262B" />
		<rect x="2" y="120" width="12" height="34" rx="5" fill="#22262B" />
		<rect x="98" y="120" width="12" height="34" rx="5" fill="#22262B" />
	</>
);

function CarBody({ kind }: { kind: CarKind }) {
	switch (kind) {
		case "truck":
			return (
				<>
					{wheels}
					<rect x="10" y="6" width="92" height="96" rx="12" fill="#1B2434" stroke="#111823" strokeWidth="3" />
					<text x="56" y="60" textAnchor="middle" fill="#F5B301" style={{ font: "800 20px Fredoka, sans-serif" }}>
						HERMES
					</text>
					<rect x="8" y="100" width="96" height="88" rx="14" fill="#F5B301" stroke="#C98F00" strokeWidth="3" />
					<rect x="4" y="112" width="104" height="10" rx="4" fill="#9AA2AB" />
					<rect x="20" y="128" width="72" height="30" rx="7" fill="#7FCBD8" />
					<rect x="54" y="128" width="4" height="30" fill="#5FA9B6" />
					<rect x="44" y="166" width="24" height="12" rx="3" fill="#3A4048" />
					<rect x="20" y="164" width="20" height="12" rx="4" fill="#FFF3C4" />
					<rect x="72" y="164" width="20" height="12" rx="4" fill="#FFF3C4" />
				</>
			);
		case "ice":
			return (
				<>
					{wheels}
					<path d="M56 8l16 30H40z" fill="#F2A35E" />
					<ellipse cx="56" cy="44" rx="22" ry="18" fill="#F58FC2" />
					<ellipse cx="56" cy="42" rx="13" ry="10" fill="#FCC0DE" />
					<rect x="10" y="58" width="92" height="70" rx="12" fill="#F7FAFC" stroke="#D6DEE6" strokeWidth="3" />
					<rect x="14" y="62" width="14" height="62" fill="#F58FC2" />
					<rect x="84" y="62" width="14" height="62" fill="#7FCBD8" />
					<rect x="8" y="124" width="96" height="64" rx="14" fill="#4FC3F7" stroke="#2C9BCB" strokeWidth="3" />
					<rect x="20" y="136" width="72" height="28" rx="7" fill="#7FCBD8" />
					<rect x="54" y="136" width="4" height="28" fill="#5FA9B6" />
					<rect x="44" y="170" width="24" height="12" rx="3" fill="#3A4048" />
					<rect x="20" y="168" width="20" height="12" rx="4" fill="#FFF3C4" />
					<rect x="72" y="168" width="20" height="12" rx="4" fill="#FFF3C4" />
				</>
			);
		case "police":
			return (
				<>
					{wheels}
					<rect x="10" y="8" width="92" height="172" rx="22" fill="#1A1D22" stroke="#0E1115" strokeWidth="3" />
					<rect x="10" y="70" width="92" height="48" fill="#F4F7FA" />
					<text x="56" y="102" textAnchor="middle" fill="#1A1D22" style={{ font: "800 15px Fredoka, sans-serif" }}>
						POLICE
					</text>
					<rect x="22" y="26" width="68" height="34" rx="9" fill="#2F5A70" />
					<rect x="26" y="122" width="60" height="16" rx="6" fill="#3B6BD6" />
					<rect x="26" y="122" width="30" height="16" rx="6" fill="#E4382B" />
					<rect x="22" y="144" width="68" height="22" rx="7" fill="#2F5A70" />
					<rect x="44" y="170" width="24" height="12" rx="3" fill="#3A4048" />
					<rect x="20" y="168" width="20" height="12" rx="4" fill="#FFF3C4" />
					<rect x="72" y="168" width="20" height="12" rx="4" fill="#FFF3C4" />
				</>
			);
		case "fire":
			return (
				<>
					{wheels}
					<rect x="10" y="6" width="92" height="120" rx="12" fill="#D8382C" stroke="#A9241A" strokeWidth="3" />
					<rect x="30" y="14" width="52" height="104" rx="6" fill="#B92C21" />
					<rect x="44" y="14" width="24" height="104" rx="4" fill="#C9D2DA" />
					<rect x="30" y="30" width="52" height="6" fill="#C9D2DA" />
					<rect x="30" y="56" width="52" height="6" fill="#C9D2DA" />
					<rect x="30" y="82" width="52" height="6" fill="#C9D2DA" />
					<rect x="8" y="124" width="96" height="72" rx="14" fill="#E4382B" stroke="#A9241A" strokeWidth="3" />
					<rect x="20" y="136" width="72" height="30" rx="7" fill="#7FCBD8" />
					<rect x="54" y="136" width="4" height="30" fill="#5FA9B6" />
					<rect x="26" y="118" width="24" height="10" rx="4" fill="#3B6BD6" />
					<rect x="62" y="118" width="24" height="10" rx="4" fill="#E7ECF1" />
					<rect x="44" y="176" width="24" height="12" rx="3" fill="#3A4048" />
					<rect x="20" y="174" width="20" height="12" rx="4" fill="#FFF3C4" />
					<rect x="72" y="174" width="20" height="12" rx="4" fill="#FFF3C4" />
				</>
			);
		default:
			return (
				<>
					{wheels}
					<rect x="12" y="8" width="88" height="164" rx="26" fill="#E4382B" stroke="#B4241A" strokeWidth="3" />
					<rect x="24" y="26" width="64" height="36" rx="10" fill="#2F5A70" />
					<rect x="20" y="72" width="72" height="34" rx="9" fill="#C92C20" />
					<rect x="24" y="116" width="64" height="30" rx="9" fill="#2F5A70" />
					<rect x="44" y="158" width="24" height="12" rx="3" fill="#3A4048" />
					<rect x="20" y="156" width="20" height="12" rx="4" fill="#FFF3C4" />
					<rect x="72" y="156" width="20" height="12" rx="4" fill="#FFF3C4" />
				</>
			);
	}
}

/** Memoised so the per-frame position updates never re-render the artwork. */
const CarSprite = memo(function CarSprite({ kind, w, h }: { kind: CarKind; w: number; h: number }) {
	return (
		<svg width={w} height={h} viewBox={`0 0 112 ${CAR_H[kind]}`}>
			<CarBody kind={kind} />
		</svg>
	);
});

/* ── The chicken ───────────────────────────────────────────────────────── */

/** Legs and the ground shadow, shared by the calm and scared poses. */
const stance = (
	<>
		<ellipse cx="60" cy="107" rx="30" ry="7" fill="rgba(0,0,0,.3)" />
		<g stroke="#F0A32E" strokeWidth="4.5" strokeLinecap="round" fill="none">
			<path d="M48 95v11M48 106l-7 5M48 106l7 5M72 95v11M72 106l-7 5M72 106l7 5" />
		</g>
		<path d="M26 60q-11-5-14-16 11 3 18 8z" fill="#F4F7FA" stroke="#DDE4EB" strokeWidth="2" strokeLinejoin="round" />
		<ellipse cx="60" cy="68" rx="35" ry="31" fill="#FFFFFF" stroke="#DFE6ED" strokeWidth="2.5" />
		<path
			d="M28 64l9-7 7 7 8-8 7 7"
			fill="none"
			stroke="#E4EAF0"
			strokeWidth="3"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path d="M56 70q16-8 26 2-11 11-26 5z" fill="#F7FAFC" stroke="#DFE6ED" strokeWidth="2" />
		<path d="M44 27q3-11 10-5 3-12 10-3 6-6 8 4 2 5-1 8-14 5-27-2z" fill="#E4382B" />
	</>
);

const ChickenCalm = memo(function ChickenCalm({ size }: { size: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 120 120">
			{stance}
			<circle cx="50" cy="45" r="16" fill="#FFF6C6" stroke="#EBD98F" strokeWidth="2.5" />
			<circle cx="77" cy="47" r="13.5" fill="#FFF6C6" stroke="#EBD98F" strokeWidth="2.5" />
			<circle cx="52" cy="46" r="6.4" fill="#15181F" />
			<circle cx="78" cy="48" r="5.4" fill="#15181F" />
			<circle cx="54.4" cy="43.6" r="2.2" fill="#fff" />
			<circle cx="80" cy="46" r="1.9" fill="#fff" />
			<ellipse className="hg-lid" cx="50" cy="45" rx="16.5" ry="16.5" fill="#F7FAFC" />
			<ellipse className="hg-lid2" cx="77" cy="47" rx="14" ry="14" fill="#F7FAFC" />
			<path d="M62 55l19 5-17 8z" fill="#F5A623" stroke="#DC8E12" strokeWidth="1.6" strokeLinejoin="round" />
			<path d="M64 64q7 3 6 11-8 1-10-7z" fill="#E4382B" />
		</svg>
	);
});

const ChickenScared = memo(function ChickenScared({ size }: { size: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 120 120">
			{stance}
			<circle cx="50" cy="45" r="17" fill="#FFF6C6" stroke="#EBD98F" strokeWidth="2.5" />
			<circle cx="78" cy="47" r="14.5" fill="#FFF6C6" stroke="#EBD98F" strokeWidth="2.5" />
			<circle cx="52" cy="46" r="3.4" fill="#15181F" />
			<circle cx="79" cy="48" r="2.9" fill="#15181F" />
			<path d="M36 28l14 6M92 30l-13 6" stroke="#C9502F" strokeWidth="3.4" strokeLinecap="round" />
			<path d="M62 56l18 4-16 7z" fill="#F5A623" stroke="#DC8E12" strokeWidth="1.6" />
			<ellipse cx="66" cy="70" rx="8" ry="6" fill="#8A1C12" />
			<g className="hg-sweat">
				<path d="M95 34q5 8 0 11-6-3 0-11z" fill="#7FCBD8" stroke="#4E9DAC" strokeWidth="1.4" />
			</g>
		</svg>
	);
});

const FEATHERS = [
	{ cls: "hg-f1", left: 10, top: 30 },
	{ cls: "hg-f2", left: 70, top: 26 },
	{ cls: "hg-f3", left: 40, top: 14 },
	{ cls: "hg-f4", left: 84, top: 44 },
];

const ChickenDead = memo(function ChickenDead({ size }: { size: number }) {
	const k = size / 118;
	return (
		<div className="relative">
			<svg width={size * 1.07} height={size} viewBox="0 0 130 120">
				<ellipse cx="64" cy="104" rx="40" ry="8" fill="rgba(0,0,0,.3)" />
				<ellipse cx="64" cy="78" rx="44" ry="26" fill="#FFFFFF" stroke="#DFE6ED" strokeWidth="2.5" />
				<path d="M40 74l10 10M50 74l-10 10M74 74l10 10M84 74l-10 10" stroke="#C3CBD4" strokeWidth="3" strokeLinecap="round" />
				<g stroke="#F0A32E" strokeWidth="4.5" strokeLinecap="round" fill="none">
					<path d="M40 96l-9 8M46 98l-3 10M86 96l9 8M80 98l3 10" />
				</g>
				<path d="M52 56l-6-14" stroke="#F2F5F8" strokeWidth="5" strokeLinecap="round" />
				<path d="M80 54l8-14" stroke="#F2F5F8" strokeWidth="5" strokeLinecap="round" />
				<circle cx="45" cy="40" r="12" fill="#FFF6C6" stroke="#EBD98F" strokeWidth="2.5" />
				<circle cx="90" cy="38" r="12" fill="#FFF6C6" stroke="#EBD98F" strokeWidth="2.5" />
				<path
					d="M40 35l10 10M50 35l-10 10M85 33l10 10M95 33l-10 10"
					stroke="#15181F"
					strokeWidth="3.2"
					strokeLinecap="round"
				/>
				<path d="M62 62l16 5-14 7z" fill="#F5A623" />
				<path d="M64 70q6 3 5 10-7 1-9-6z" fill="#E4382B" />
			</svg>
			{FEATHERS.map((f) => (
				<div key={f.cls} className={f.cls} style={{ position: "absolute", left: f.left * k, top: f.top * k }}>
					<svg width={30 * k} height={18 * k} viewBox="0 0 30 18">
						<path d="M1 14q10-16 28-12-8 14-28 12z" fill="#F7FAFC" stroke="#D8E0E8" strokeWidth="1.4" />
					</svg>
				</div>
			))}
		</div>
	);
});

/* ── Roadside ──────────────────────────────────────────────────────────── */

const LampPost = memo(function LampPost({ k, flipped }: { k: number; flipped?: boolean }) {
	return (
		<svg
			width={150 * k}
			height={240 * k}
			viewBox="0 0 150 240"
			style={
				flipped
					? { position: "absolute", right: -96 * k, top: 16 * k, transform: "scaleX(-1)" }
					: { position: "absolute", left: 18 * k, top: -8 * k }
			}
		>
			<ellipse cx="42" cy="228" rx="30" ry="9" fill="rgba(0,0,0,.28)" />
			<rect x="24" y="206" width="36" height="18" rx="7" fill="#9BA3AB" />
			<rect x="34" y="46" width="16" height="164" fill="#AEB6BE" />
			<rect x="34" y="46" width="6" height="164" fill="#C9D1D8" />
			<path d="M42 46q0-26 26-26h44" fill="none" stroke="#AEB6BE" strokeWidth="15" strokeLinecap="round" />
			<path d="M42 46q0-26 26-26h44" fill="none" stroke="#C9D1D8" strokeWidth="5" strokeLinecap="round" />
			<rect x="98" y="16" width="42" height="22" rx="9" fill="#8F979F" />
			<rect x="102" y="34" width="34" height="9" rx="4" fill="#FFF3C4" />
		</svg>
	);
});

/** Paving slabs + grass verge, shared by both kerbs. */
const paving =
	"repeating-linear-gradient(0deg,transparent 0 44px,rgba(120,116,110,.45) 44px 47px),repeating-linear-gradient(90deg,transparent 0 76px,rgba(120,116,110,.45) 76px 79px),#C6C2BA";

const StartKerb = memo(function StartKerb({ k }: { k: number }) {
	return (
		<div
			style={{
				position: "absolute",
				left: 0,
				top: 0,
				bottom: 0,
				width: PAVE_W * k,
				background: paving,
				boxShadow: "inset -6px 0 12px rgba(0,0,0,.18)",
			}}
		>
			<div
				style={{
					position: "absolute",
					left: 0,
					top: 0,
					bottom: 0,
					width: 74 * k,
					background: "repeating-linear-gradient(0deg,#3FA45A 0 38px,#379450 38px 76px)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: -18 * k,
					top: 40 * k,
					width: 126 * k,
					height: 126 * k,
					borderRadius: "50%",
					background: "radial-gradient(circle at 38% 32%,#5FC978,#3E9E58 62%,#2E7C44)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: 34 * k,
					top: 152 * k,
					width: 22 * k,
					height: 44 * k,
					borderRadius: 5,
					background: "#7A5230",
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: -12 * k,
					bottom: 40 * k,
					width: 116 * k,
					height: 92 * k,
					borderRadius: 46 * k,
					background: "radial-gradient(circle at 40% 34%,#5FC978,#3B9754 70%)",
				}}
			/>
			<LampPost k={k} />
			<div
				className="hg-glow pointer-events-none"
				style={{
					position: "absolute",
					left: 150 * k,
					top: 20 * k,
					width: 220 * k,
					height: 220 * k,
					borderRadius: "50%",
					background: "radial-gradient(circle,rgba(255,236,170,.45),rgba(255,236,170,0) 68%)",
				}}
			/>
		</div>
	);
});

const EndKerb = memo(function EndKerb({ k, left }: { k: number; left: number }) {
	return (
		<div
			style={{
				position: "absolute",
				left,
				top: 0,
				bottom: 0,
				width: END_PAVE_W * k,
				background: paving,
				boxShadow: "inset 6px 0 12px rgba(0,0,0,.18)",
			}}
		>
			<div
				style={{
					position: "absolute",
					right: 0,
					top: 0,
					bottom: 0,
					width: 96 * k,
					background: "repeating-linear-gradient(0deg,#3FA45A 0 38px,#379450 38px 76px)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					right: -14 * k,
					top: 44 * k,
					width: 130 * k,
					height: 130 * k,
					borderRadius: "50%",
					background: "radial-gradient(circle at 38% 32%,#5FC978,#3E9E58 62%,#2E7C44)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					right: 36 * k,
					top: 162 * k,
					width: 22 * k,
					height: 42 * k,
					borderRadius: 5,
					background: "#7A5230",
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: 56 * k,
					bottom: 96 * k,
					width: 46 * k,
					height: 58 * k,
					borderRadius: `${10 * k}px ${10 * k}px ${6 * k}px ${6 * k}px`,
					background: "linear-gradient(180deg,#E4382B,#B4241A)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: 48 * k,
					bottom: 140 * k,
					width: 62 * k,
					height: 16 * k,
					borderRadius: 8 * k,
					background: "#C92C20",
				}}
			/>
			<LampPost k={k} flipped />
		</div>
	);
});

/** The boom that drops across a lane once the chicken has claimed it. */
const Barrier = memo(function Barrier({ k }: { k: number }) {
	const w = LANE_W * 0.92;
	return (
		<svg width={w * k} height={30 * k} viewBox="0 0 155 30">
			<defs>
				<clipPath id="hgBoom">
					<rect x="10" y="9" width="135" height="13" rx="4" />
				</clipPath>
			</defs>
			<rect x="0" y="2" width="11" height="26" rx="5" fill="#C9D1D8" stroke="#9AA3AC" strokeWidth="1.5" />
			<rect x="144" y="2" width="11" height="26" rx="5" fill="#C9D1D8" stroke="#9AA3AC" strokeWidth="1.5" />
			<rect x="10" y="9" width="135" height="13" rx="4" fill="#F5B301" />
			<g clipPath="url(#hgBoom)">
				<path
					d="M4 24 18 7M24 24 38 7M44 24 58 7M64 24 78 7M84 24 98 7M104 24 118 7M124 24 138 7M144 24 158 7"
					stroke="#3A4048"
					strokeWidth="8"
				/>
			</g>
			<rect x="10" y="9" width="135" height="13" rx="4" fill="none" stroke="#C98F00" strokeWidth="2" />
		</svg>
	);
});

/* ── Arena ─────────────────────────────────────────────────────────────── */

interface View {
	cars: Car[][];
	/** chicken centre, in design units */
	cx: number;
	/** how far the chicken is off the ground mid-hop, in design units */
	hop: number;
	scared: boolean;
	/** the eased zoom actually being drawn this frame */
	k: number;
}

export default function ChickenRoadArena({
	lanes,
	lane,
	crossing,
	dead,
	difficulty,
	mult,
	result,
	tokenSymbol,
	onArrive,
	onHit,
}: ChickenRoadArenaProps) {
	const rootRef = useRef<HTMLDivElement>(null);
	const [size, setSize] = useState({ w: 1000, h: 520 });

	useLayoutEffect(() => {
		const el = rootRef.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			setSize((s) => (s.w === width && s.h === height ? s : { w: width, h: height }));
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	// One scale factor draws the whole scene, so the phone gets the same road with
	// narrower lanes rather than a cropped one. The simulation is in design units,
	// so this can be eased between difficulties without disturbing the traffic.
	const targetK = Math.min(1, Math.max(0.36, (size.w / 1320) * ZOOM[difficulty]));
	const n = lanes.length;

	const carsRef = useRef<Car[][]>([]);
	const gapRef = useRef<number[]>([]);
	const idRef = useRef(0);
	const progRef = useRef(0);
	const arrivedRef = useRef(false);
	const hitRef = useRef(false);
	const scareUntilRef = useRef(0);
	const kRef = useRef(targetK);
	const frameRef = useRef(0);

	const [view, setView] = useState<View>({ cars: [], cx: 0, hop: 0, scared: false, k: targetK });

	// The loop is started once; this ref keeps it reading fresh props without
	// tearing the traffic down and rebuilding it on every render.
	const stepRef = useRef<(dt: number) => void>(() => {});

	stepRef.current = (dt: number) => {
		// ResizeObserver delivery rides the rendering pipeline, so a callback can
		// be missed or land on a transient layout. Re-measure occasionally so the
		// road can never be left drawn at a stale scale.
		frameRef.current += 1;
		if (frameRef.current % 20 === 0) {
			const el = rootRef.current;
			if (el) {
				const w = el.clientWidth;
				const h = el.clientHeight;
				if (w > 0 && h > 0 && (w !== size.w || h !== size.h)) setSize({ w, h });
			}
		}

		const cars = carsRef.current;
		// The very first frame adopts the measured framing outright — there is
		// nothing on screen yet to ease from. After that the zoom glides.
		if (!cars.length) {
			kRef.current = targetK;
		} else {
			const eased = kRef.current + (targetK - kRef.current) * Math.min(1, dt * 3.2);
			kRef.current = Math.abs(targetK - eased) < 0.0005 ? targetK : eased;
		}
		const k = kRef.current;

		const cfg = TRAFFIC[difficulty];
		while (cars.length < n) cars.push([]);
		cars.length = n;

		// everything below is in design units; `k` only converts to pixels
		const roadH = size.h / k;
		const chickenY = roadH / 2;
		const stopLine = chickenY - STOP_OFFSET;
		const cleared = chickenY + CHICK_HALF_H;

		/* chicken */
		if (crossing && !dead) {
			progRef.current = Math.min(1, progRef.current + (dt * 1000) / CROSS_MS);
		} else if (!crossing) {
			progRef.current = 0;
			arrivedRef.current = false;
			hitRef.current = false;
		}
		const from = chickenX(lane);
		const to = chickenX(Math.min(lane + 1, n));
		const p = progRef.current;
		const cx = crossing ? from + (to - from) * (p * p * (3 - 2 * p)) : from;
		// a small arc off the ground, so a crossing reads as a hop rather than a slide
		const hop = crossing && !dead ? HOP_H * Math.sin(Math.PI * p) : 0;

		/* traffic */
		for (let i = 0; i < n; i++) {
			const laneNo = i + 1;
			// booms are down on every lane the chicken has claimed — but once it is
			// dead the crossing is over and the road goes back to normal
			const flowing = dead || laneNo > lane;
			const ramp = 1 + i * LANE_SPEED_RAMP;
			const speed = cfg.speed * ramp;
			const list = cars[i];
			list.sort((a, b) => b.y - a.y);

			if (flowing) {
				// front car first, so nobody drives into the back of a slower one
				let maxBottom = Infinity;
				for (const c of list) {
					c.y = Math.min(c.y + speed * c.v * dt, maxBottom - c.h);
					maxBottom = c.y - MIN_FOLLOW;
				}
			} else {
				// Anything that has already carried the crossing keeps going and
				// leaves the road; only traffic still short of the boom queues up
				// behind it. The list is front-first, so the cleared cars come first.
				let slot = stopLine;
				for (const c of list) {
					if (c.y > cleared) {
						c.y += speed * c.v * dt;
						continue;
					}
					const target = slot - c.h;
					if (target > c.y) c.y = Math.min(target, c.y + speed * c.v * dt);
					slot = Math.min(c.y, target) - MIN_FOLLOW;
				}
			}

			for (let j = list.length - 1; j >= 0; j--) if (list[j].y > roadH + 60) list.splice(j, 1);

			if (flowing) {
				const topMost = list.length ? list[list.length - 1].y : Infinity;
				if (topMost >= (gapRef.current[i] ?? 0)) {
					const kind = CARS[(Math.random() * CARS.length) | 0];
					const ch = CAR_H[kind];
					// seed the first car mid-road so the traffic is already
					// running when the player arrives
					const seeded = list.length > 0 || gapRef.current[i] !== undefined;
					list.push({
						id: ++idRef.current,
						kind,
						y: seeded ? -ch : Math.random() * roadH - ch,
						h: ch,
						v: 0.82 + Math.random() * 0.4,
					});
					const [lo, hi] = cfg.gap;
					gapRef.current[i] = (lo + Math.random() * (hi - lo)) * ramp * (1 - i * LANE_GAP_RAMP);
				}
			}
		}

		/* collisions and close calls — only lanes whose traffic is still running */
		const now = performance.now();
		if (!dead && !hitRef.current) {
			const cy0 = chickenY - CHICK_HALF_H;
			const cy1 = chickenY + CHICK_HALF_H;
			for (let i = 0; i < n; i++) {
				if (i + 1 <= lane) continue;
				const dx = Math.abs(laneX(i + 1) - cx);
				if (dx > SCARE_X) continue;
				const touching = dx <= CAR_HALF_W + CHICK_HALF_W;
				for (const c of cars[i]) {
					if (touching && c.y < cy1 && c.y + c.h > cy0) {
						hitRef.current = true;
						try {
							onHit();
						} catch {
							/* the round is already marked as hit — keep the road running */
						}
						break;
					}
					// Only a car bearing down mid-crossing is a fright. Standing on the
					// kerb next to moving traffic, or beside one held at a boom, is not.
					if (crossing && c.y + c.h > cy0 - SCARE_RANGE && c.y < cy1 + 40) {
						scareUntilRef.current = now + SCARE_HOLD;
					}
				}
				if (hitRef.current) break;
			}
		}

		if (crossing && p >= 1 && !arrivedRef.current && !hitRef.current) {
			arrivedRef.current = true;
			try {
				onArrive();
			} catch {
				/* the chicken is already across — keep the road running */
			}
		}

		setView({ cars: cars.map((l) => l.slice()), cx, hop, scared: !dead && now < scareUntilRef.current, k });
	};

	useEffect(() => {
		let raf = 0;
		let prev = performance.now();
		const tick = (now: number) => {
			// queue the next frame first: a throw inside the step must never be
			// able to kill the loop and strand the round mid-crossing
			raf = requestAnimationFrame(tick);
			const dt = Math.min(0.05, (now - prev) / 1000);
			prev = now;
			stepRef.current(dt);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, []);

	// the eased zoom, so a difficulty change glides rather than jumps; before the
	// first frame there is nothing to ease, so use the measured framing directly
	const k = view.cars.length ? view.k : targetK;
	// keep the chicken about a third of the way in, and never scroll past the kerb
	const stripX = Math.min(0, size.w * 0.32 - view.cx * k);
	const chickenSize = 118 * k;
	const stopLine = size.h / 2 - STOP_OFFSET * k;

	return (
		<div ref={rootRef} className="absolute inset-0 overflow-hidden bg-[#7E7772]">
			{result.show && (
				<div className="pointer-events-none absolute inset-0 z-[9] overflow-hidden">
					<div
						className={
							result.win
								? "hg-flash absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(47,255,138,.42),rgba(47,255,138,0)_62%)]"
								: "hg-flash absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(240,69,58,.4),rgba(240,69,58,0)_62%)]"
						}
					/>
					<div className="hg-bannerpop absolute left-1/2 top-1/2">
						{result.win ? (
							<div className="flex flex-col items-center gap-2 rounded-[22px] bg-[linear-gradient(180deg,#5BF89A,#12A257)] px-7 py-4 shadow-[0_20px_50px_rgba(0,0,0,.6),0_0_0_4px_rgba(255,255,255,.18)] lg:px-11 lg:py-5">
								<span className="font-display text-2xl font-bold text-[#053B22] lg:text-4xl">YOU WON</span>
								<span className="hg-num font-display text-lg font-bold text-[#053B22] lg:text-3xl">
									{result.amount} {tokenSymbol}
								</span>
							</div>
						) : (
							<div className="flex flex-col items-center gap-2 rounded-[22px] bg-[linear-gradient(180deg,#F0453A,#9A160D)] px-7 py-4 shadow-[0_20px_50px_rgba(0,0,0,.6),0_0_0_4px_rgba(255,255,255,.12)] lg:px-11 lg:py-5">
								<span className="font-display text-2xl font-bold text-white lg:text-4xl">RUN OVER</span>
								<span className="hg-num font-display text-lg font-bold text-[#FFEAEA] lg:text-3xl">
									{result.amount} {tokenSymbol}
								</span>
							</div>
						)}
					</div>
				</div>
			)}

			<div className="absolute inset-0" style={{ transform: `translateX(${stripX}px)` }}>
				<StartKerb k={k} />

				{/* lane markings */}
				{lanes.map((_, idx) => (
					<div
						key={`div-${idx}`}
						style={{
							position: "absolute",
							top: 0,
							bottom: 0,
							width: 7 * k,
							left: (PAVE_W + (idx + 1) * LANE_W) * k,
							background: "repeating-linear-gradient(180deg,#EFEDE7 0 38px,transparent 38px 78px)",
						}}
					/>
				))}

				{/* lane markers: gold coin once banked, manhole plate while ahead */}
				{lanes.map((label, idx) => {
					const i = idx + 1;
					if (i === lane) return null;
					const past = i < lane;
					return (
						<div
							key={`mark-${i}`}
							style={{
								position: "absolute",
								top: "50%",
								transform: "translate(-50%,-50%)",
								left: laneX(i) * k,
								width: 132 * k,
								height: 132 * k,
								display: "grid",
								placeItems: "center",
							}}
						>
							{past ? (
								<div
									className="hg-coinpop"
									style={{
										position: "relative",
										width: 122 * k,
										height: 122 * k,
										borderRadius: "50%",
										background: "radial-gradient(circle at 38% 30%,#FFE98A,#F0B400 56%,#C08A00)",
										boxShadow: `inset 0 0 0 ${6 * k}px #D89C00,0 8px 18px rgba(0,0,0,.4)`,
										display: "grid",
										placeItems: "center",
									}}
								>
									<div
										style={{
											position: "absolute",
											inset: 18 * k,
											borderRadius: "50%",
											background:
												"repeating-linear-gradient(90deg,rgba(160,110,0,.5) 0 7px,transparent 7px 14px)",
										}}
									/>
									<svg width={62 * k} height={62 * k} viewBox="0 0 40 40" style={{ position: "relative" }}>
										<path
											d="M25 12a5.5 5.5 0 1 0-8.5 4.6c-2.2 1.3-3.5 3.4-3.5 5.6 0 3 2.2 4.6 4.6 4.6l1.2 5.6 2.2-5.7c3.2-.2 5.4-2.2 5.4-5 0-2.2-1.3-4.2-3.4-5.4A5.4 5.4 0 0 0 25 12z"
											fill="#8A6000"
											opacity=".85"
										/>
									</svg>
								</div>
							) : (
								<div
									style={{
										position: "relative",
										width: 126 * k,
										height: 126 * k,
										borderRadius: "50%",
										background: "radial-gradient(circle at 40% 34%,#6A6F77,#4E535A 68%,#3E4247)",
										boxShadow: `inset 0 0 0 ${6 * k}px #5A6068,0 8px 16px rgba(0,0,0,.35)`,
										display: "grid",
										placeItems: "center",
									}}
								>
									<div
										style={{
											position: "absolute",
											inset: 20 * k,
											borderRadius: "50%",
											background: "repeating-linear-gradient(90deg,#41464C 0 7px,#565C63 7px 14px)",
											opacity: 0.85,
										}}
									/>
									<span
										className="hg-num"
										style={{
											position: "relative",
											font: `700 ${Math.round(26 * k)}px/1 Fredoka, sans-serif`,
											color: "#D3D8DE",
											textShadow: "0 2px 3px rgba(0,0,0,.5)",
										}}
									>
										{label}
									</span>
								</div>
							)}
						</div>
					);
				})}

				{/* traffic */}
				{view.cars.map((list, idx) => (
					<div
						key={`lane-${idx}`}
						style={{ position: "absolute", top: 0, bottom: 0, left: laneX(idx + 1) * k, zIndex: 3 }}
					>
						{list.map((c) => (
							<div key={c.id} style={{ position: "absolute", top: 0, left: -56 * k, transform: `translateY(${c.y * k}px)` }}>
								<CarSprite kind={c.kind} w={112 * k} h={c.h * k} />
							</div>
						))}
					</div>
				))}

				{/* booms — one per claimed lane, dropped just above the chicken's head */}
				{lanes.map((_, idx) => {
					const i = idx + 1;
					if (i > lane) return null;
					return (
						<div
							key={`boom-${i}`}
							style={{
								position: "absolute",
								left: laneX(i) * k,
								top: stopLine,
								transform: "translate(-50%,-50%)",
								zIndex: 4,
							}}
						>
							<Barrier k={k} />
						</div>
					);
				})}

				{/* the chicken */}
				<div
					style={{
						position: "absolute",
						top: "50%",
						left: view.cx * k,
						transform: "translate(-50%,-50%)",
						zIndex: 5,
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 6 * k,
					}}
				>
					{dead ? (
						<ChickenDead size={chickenSize} />
					) : (
						<div style={{ transform: `translateY(${-view.hop * k}px)` }}>
							<div className={view.hop > 0 ? undefined : "hg-bob"}>
								{view.scared ? <ChickenScared size={chickenSize} /> : <ChickenCalm size={chickenSize} />}
							</div>
						</div>
					)}
					{lane >= 1 && !dead && (
						<div
							style={{
								position: "relative",
								padding: `${9 * k}px ${20 * k}px`,
								background: "linear-gradient(180deg,#4A72D8,#2F52B4)",
								borderRadius: 13 * k,
								boxShadow: "0 7px 16px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.25)",
								border: "2px solid #24408F",
							}}
						>
							<span
								className="hg-num"
								style={{
									font: `700 ${Math.round(24 * k)}px/1 Fredoka, sans-serif`,
									color: "#fff",
									textShadow: "0 2px 3px rgba(0,0,0,.35)",
								}}
							>
								{mult}
							</span>
							<div
								style={{
									position: "absolute",
									top: -8 * k,
									left: "50%",
									transform: "translateX(-50%) rotate(45deg)",
									width: 14 * k,
									height: 14 * k,
									background: "#4A72D8",
									borderLeft: "2px solid #24408F",
									borderTop: "2px solid #24408F",
								}}
							/>
						</div>
					)}
				</div>

				<EndKerb k={k} left={(PAVE_W + n * LANE_W) * k} />
			</div>
		</div>
	);
}
