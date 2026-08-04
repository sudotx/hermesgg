import { useEffect, useMemo, useRef, useState } from "react";

export interface Bucket {
	label: string;
	color: string; // hex bg
	ink: string; // text color
}

interface PlinkoArenaProps {
	rows: number;
	buckets: Bucket[];
	/** 0/1 per row (left/right). Empty when idle. */
	path: number[];
	/** increments to trigger a drop */
	dropKey: number;
	onLanded?: (bucketIndex: number) => void;
	/** fired each time the ball clears a peg row */
	onPeg?: () => void;
}

const W = 520;
const BOARD_H = 360;
const TOP_Y = 22;
/** how long the ball spends clearing each peg row */
const MS_PER_ROW = 150;

export default function PlinkoArena({ rows, buckets, path, dropKey, onLanded, onPeg }: PlinkoArenaProps) {
	const R = rows;
	const spacingX = W / (R + 1);
	const rowStep = BOARD_H / (R + 1);
	const centerX = W / 2;

	// Row i holds i pegs, so the board is a true pyramid with a single apex.
	// The ball's waypoints below sit in the gaps between a row's pegs — with
	// i + 1 pegs per row those gaps line up with the pegs and the ball appears
	// to fall straight through them.
	const pegs = useMemo(() => {
		const list: { cx: number; cy: number }[] = [];
		for (let i = 1; i <= R; i++) {
			for (let k = 0; k < i; k++) {
				list.push({ cx: centerX + (k - (i - 1) / 2) * spacingX, cy: TOP_Y + i * rowStep - rowStep / 2 });
			}
		}
		return list;
	}, [R, spacingX, rowStep, centerX]);

	// waypoints from top to landed bucket
	const waypoints = useMemo(() => {
		const pts: { x: number; y: number }[] = [{ x: centerX, y: TOP_Y - 6 }];
		let right = 0;
		for (let i = 1; i <= R; i++) {
			right += path[i - 1] ?? (Math.random() > 0.5 ? 1 : 0);
			pts.push({ x: centerX + (right - i / 2) * spacingX, y: TOP_Y + i * rowStep });
		}
		return pts;
	}, [path, R, spacingX, rowStep, centerX]);

	const landedBucket = useMemo(() => (path.length ? path.reduce((a, b) => a + b, 0) : -1), [path]);

	const [ball, setBall] = useState<{ x: number; y: number } | null>(null);
	const [activeBucket, setActiveBucket] = useState(-1);

	/**
	 * A drop owns a snapshot of its own path and target, so nothing that happens
	 * mid-flight — a row change, a re-render, a throw out of a sound call — can
	 * leave the ball hanging with the round still marked as running.
	 */
	const dropRef = useRef<{
		start: number;
		wps: { x: number; y: number }[];
		bucket: number;
		seg: number;
		landed: boolean;
	} | null>(null);

	// callbacks are read through refs so the loop below never needs restarting
	const onPegRef = useRef(onPeg);
	onPegRef.current = onPeg;
	const onLandedRef = useRef(onLanded);
	onLandedRef.current = onLanded;

	useEffect(() => {
		if (!dropKey || waypoints.length < 2) return;
		setActiveBucket(-1);
		dropRef.current = { start: performance.now(), wps: waypoints, bucket: landedBucket, seg: -1, landed: false };
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dropKey]);

	// One loop for the lifetime of the arena — it is never cancelled part-way
	// through a drop, which is what used to strand the ball on "Dropping…".
	useEffect(() => {
		let raf = 0;
		const loop = () => {
			const d = dropRef.current;
			if (d && !d.landed) {
				const segs = d.wps.length - 1;
				const t = Math.min(1, (performance.now() - d.start) / (MS_PER_ROW * segs));
				const seg = Math.min(segs - 1, Math.floor(t * segs));
				const localT = t * segs - seg;
				if (seg !== d.seg) {
					d.seg = seg;
					try {
						onPegRef.current?.();
					} catch {
						/* a peg tick is cosmetic — never let it stop the ball */
					}
				}
				const a = d.wps[seg];
				const b = d.wps[seg + 1];
				// ease within a row so the ball accelerates as it falls
				setBall({ x: a.x + (b.x - a.x) * localT, y: a.y + (b.y - a.y) * localT * localT });
				if (t >= 1) {
					d.landed = true;
					setBall({ x: b.x, y: b.y });
					setActiveBucket(d.bucket);
					try {
						onLandedRef.current?.(d.bucket);
					} catch {
						/* settle the round regardless */
					}
				}
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, []);

	return (
		<div className="absolute inset-0 grid place-items-center overflow-hidden">
			<div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_30%,#161233,#0C0A1C_55%,#07060F_100%)]" />

			<div className="relative flex w-full max-w-[318px] flex-col items-center gap-2 rounded-[18px] border-2 border-[#786EFF]/[.28] bg-[rgba(9,8,20,.55)] p-2 shadow-[inset_0_0_50px_rgba(0,0,0,.5)] sm:max-w-[400px] lg:max-w-[540px] lg:gap-3 lg:rounded-[22px] lg:p-4">
				<svg viewBox={`0 0 ${W} ${BOARD_H + 20}`} className="w-full">
					{pegs.map((p, i) => (
						<circle key={i} cx={p.cx} cy={p.cy} r="4.5" fill="#3A3670" />
					))}
					{ball && (
						<>
							<ellipse cx={ball.x} cy={BOARD_H - 2} rx="8" ry="3" fill="rgba(0,0,0,.45)" />
							<circle cx={ball.x} cy={ball.y} r="9.5" fill="#C98A00" />
							<circle cx={ball.x} cy={ball.y} r="8.5" fill="#F0B400" />
							<circle cx={ball.x - 3} cy={ball.y - 3} r="3" fill="#FFF0A8" />
						</>
					)}
				</svg>
				<div className="flex w-full gap-[3px]">
					{buckets.map((b, i) => (
						<div key={i} className="relative flex flex-1">
							{activeBucket === i && (
								<div className="pointer-events-none absolute -inset-1 z-[2] rounded-[9px] border-2 border-white shadow-[0_0_16px_rgba(255,255,255,.75)]" />
							)}
							<div
								className="hg-num flex-1 overflow-hidden rounded-[6px] py-1.5 text-center font-sans text-[9px] font-bold leading-none lg:rounded-[7px] lg:py-2 lg:text-xs"
								style={{ background: b.color, color: b.ink }}
							>
								{b.label}
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
