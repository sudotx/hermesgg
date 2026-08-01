interface DiceArenaProps {
	value: number;
	/** increments each roll so repeated same-value rolls still spin */
	spinKey: number;
	rolling: boolean;
	text: string;
	subText: string;
}

const SIZE = 132;
const HALF = SIZE / 2;
/** the bevel core sits just inside the shell so rounded corners never show through */
const CORE_INSET = 4;

// pip index (0-8 in a 3x3 grid) that are "on" for each face value
const PIP_MAP: Record<number, number[]> = {
	1: [4],
	2: [0, 8],
	3: [0, 4, 8],
	4: [0, 2, 6, 8],
	5: [0, 2, 4, 6, 8],
	6: [0, 2, 3, 5, 6, 8],
};

// cube rotation (deg) that brings a given value to the front
const FACE_ROT: Record<number, [number, number]> = {
	1: [0, 0],
	2: [-90, 0],
	3: [0, -90],
	4: [0, 90],
	5: [90, 0],
	6: [0, 180],
};

/** orientation of each face on the cube, parameterised by distance from centre */
const placement = (value: number, z: number): string => {
	switch (value) {
		case 1:
			return `translateZ(${z}px)`;
		case 6:
			return `rotateY(180deg) translateZ(${z}px)`;
		case 3:
			return `rotateY(90deg) translateZ(${z}px)`;
		case 4:
			return `rotateY(-90deg) translateZ(${z}px)`;
		case 2:
			return `rotateX(90deg) translateZ(${z}px)`;
		default:
			return `rotateX(-90deg) translateZ(${z}px)`;
	}
};

function Face({ value }: { value: number }) {
	const on = new Set(PIP_MAP[value]);
	return (
		<div
			className="absolute left-0 top-0 grid grid-cols-3 grid-rows-3 rounded-[18px] bg-[linear-gradient(150deg,#FCFDFE,#D5DCE4)] p-[15px]"
			style={{
				width: SIZE,
				height: SIZE,
				transform: placement(value, HALF),
				backfaceVisibility: "hidden",
				WebkitBackfaceVisibility: "hidden",
				// an inset ring reads like a bevel and, unlike a border, never
				// shimmers when the face is edge-on during a roll
				boxShadow: "inset 0 0 0 2px rgba(186,194,204,.9), inset 0 -6px 12px rgba(150,160,172,.35)",
			}}
		>
			{Array.from({ length: 9 }, (_, i) => (
				<div key={i} className="grid place-items-center">
					{on.has(i) && (
						<span className="h-6 w-6 rounded-full bg-[radial-gradient(circle_at_35%_30%,#3A424C,#10141A)] shadow-[inset_0_2px_3px_rgba(0,0,0,.55)]" />
					)}
				</div>
			))}
		</div>
	);
}

/** Opaque square-cornered shell just under the faces — fills the rounded edges. */
function Core({ value }: { value: number }) {
	return (
		<div
			className="absolute left-0 top-0 rounded-[6px] bg-[#C7CFD8]"
			style={{
				width: SIZE,
				height: SIZE,
				transform: placement(value, HALF - CORE_INSET),
				backfaceVisibility: "hidden",
				WebkitBackfaceVisibility: "hidden",
			}}
		/>
	);
}

export default function DiceArena({ value, spinKey, rolling, text, subText }: DiceArenaProps) {
	const [bx, by] = FACE_ROT[value] ?? [0, 0];
	const rx = bx + spinKey * 360;
	const ry = by + spinKey * 360;

	return (
		<div className="absolute inset-0 grid place-items-center">
			<div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_42%,#123A2E,#0C2A22_45%,#08130F_100%)]" />
			<div className="absolute inset-6 rounded-[26px] border-2 border-hg-gold/30 bg-[radial-gradient(110%_80%_at_50%_40%,#1B5C43,#0E3A2C_70%)] shadow-[inset_0_0_60px_rgba(0,0,0,.55),inset_0_0_0_2px_rgba(255,214,0,.14)] md:inset-9" />

			<div className="relative flex flex-col items-center gap-4 lg:gap-10">
				{/* sizing wrapper */}
				<div className="grid h-[112px] place-items-center sm:h-[150px] lg:h-[200px]">
					{/* scale only — kept off the perspective element, which otherwise
					    causes flickering during rotation */}
					<div className="scale-[.72] sm:scale-90 lg:scale-100">
						<div className="relative" style={{ perspective: 900 }}>
							{/* contact shadow lives outside the 3D context — a `filter` on the
							    cube itself would flatten transform-style and collapse it */}
							<div
								className="pointer-events-none absolute left-1/2 top-full h-4 w-[110px] -translate-x-1/2 -translate-y-2 rounded-[50%] bg-black/45 blur-md"
								aria-hidden
							/>
							<div
								className="relative"
								style={{
									width: SIZE,
									height: SIZE,
									transformStyle: "preserve-3d",
									transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
									transition: rolling
										? "transform 1.9s cubic-bezier(.18,.74,.2,1)"
										: "transform .45s cubic-bezier(.2,.7,.2,1)",
									willChange: "transform",
								}}
							>
								{[1, 2, 3, 4, 5, 6].map((v) => (
									<Core key={`core-${v}`} value={v} />
								))}
								{[1, 2, 3, 4, 5, 6].map((v) => (
									<Face key={v} value={v} />
								))}
							</div>
						</div>
					</div>
				</div>
				<div className="text-center">
					<div className="hg-num font-display text-xl font-bold text-hg-text lg:text-3xl">{text}</div>
					<div className="mt-1 font-sans text-xs font-medium text-[#9FB3AC] lg:mt-2 lg:text-sm">{subText}</div>
				</div>
			</div>
		</div>
	);
}
