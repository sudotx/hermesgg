import { useMemo, useRef, useState } from "react";
import GameShell from "../../components/GameShell";
import type { HistoryChip } from "../../components/GameShell";
import PlayersList from "../../components/PlayersList";
import { ActionButton, AutoBetPanel, BetAmountField, FieldLabel, SegTabs } from "../../components/controls";
import { wagerHint } from "../../config/games";
import { PlinkoArena } from "../../components/arenas";
import type { Bucket } from "../../components/arenas";
import { useAutoBet } from "../../hooks/useAutoBet";
import { playSound } from "../../lib/sound";
import { cn } from "../../utils";

const mockPlayers = [
	{ id: 1, username: "haargpooolnt", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
	{ id: 2, username: "Kevin", avatar: "👤", multiplier: "1.8x", bet: "4.12345" },
	{ id: 3, username: "badalasong", avatar: "👤", multiplier: "3.1x", bet: "2.98765" },
];

const mockBets = [
	{ id: 1, game: "Plinko", username: "Kevin", avatar: "👤", bet: "1.0851361", multiplier: "5.60x", payout: "6.0767622" },
	{ id: 2, game: "Plinko", username: "badalasong", avatar: "👤", bet: "0.5000000", multiplier: "0.50x", payout: "0.2500000" },
	{ id: 3, game: "Plinko", username: "haargpooolnt", avatar: "👤", bet: "2.0000000", multiplier: "1.10x", payout: "2.2000000" },
];

type Difficulty = "easy" | "medium" | "hard";

const RED = { color: "#D92B1F", ink: "#FFFFFF" };
const ORANGE = { color: "#FF8A3D", ink: "#1A0E05" };
const YELLOW = { color: "#FFD600", ink: "#141005" };
const GREEN = { color: "#12B45C", ink: "#07100B" };
const GREY = { color: "#2A2F38", ink: "#C6CDD6" };

const mk = (rows: [string, { color: string; ink: string }][]): Bucket[] => rows.map(([label, c]) => ({ label, ...c }));

const bucketMap: Record<number, Bucket[]> = {
	8: mk([["5.6×", RED], ["2.1×", ORANGE], ["1.1×", YELLOW], ["1×", GREEN], ["0.5×", GREY], ["1×", GREEN], ["1.1×", YELLOW], ["2.1×", ORANGE], ["5.6×", RED]]),
	10: mk([["8.9×", RED], ["3×", ORANGE], ["1.4×", ORANGE], ["1.1×", YELLOW], ["1×", GREEN], ["0.5×", GREY], ["1×", GREEN], ["1.1×", YELLOW], ["1.4×", ORANGE], ["3×", ORANGE], ["8.9×", RED]]),
	12: mk([["10×", RED], ["3×", ORANGE], ["1.6×", ORANGE], ["1.4×", YELLOW], ["1.1×", YELLOW], ["1×", GREEN], ["0.5×", GREY], ["1×", GREEN], ["1.1×", YELLOW], ["1.4×", YELLOW], ["1.6×", ORANGE], ["3×", ORANGE], ["10×", RED]]),
	14: mk([["7.1×", RED], ["4×", ORANGE], ["1.9×", ORANGE], ["1.4×", YELLOW], ["1.3×", YELLOW], ["1.1×", YELLOW], ["1×", GREEN], ["0.5×", GREY], ["1×", GREEN], ["1.1×", YELLOW], ["1.3×", YELLOW], ["1.4×", YELLOW], ["1.9×", ORANGE], ["4×", ORANGE], ["7.1×", RED]]),
	16: mk([["16×", RED], ["9×", RED], ["2×", ORANGE], ["1.4×", ORANGE], ["1.4×", ORANGE], ["1.2×", YELLOW], ["1.1×", YELLOW], ["1×", GREEN], ["0.5×", GREY], ["1×", GREEN], ["1.1×", YELLOW], ["1.2×", YELLOW], ["1.4×", ORANGE], ["1.4×", ORANGE], ["2×", ORANGE], ["9×", RED], ["16×", RED]]),
};

const Plinko = () => {
	const [betAmount, setBetAmount] = useState("10.00");
	const [betMode, setBetMode] = useState<"manual" | "auto">("manual");
	const [difficulty, setDifficulty] = useState<Difficulty>("easy");
	const [rows, setRows] = useState(8);
	const [isBetting, setIsBetting] = useState(false);
	const [path, setPath] = useState<number[]>([]);
	const [dropKey, setDropKey] = useState(0);
	const [history, setHistory] = useState<HistoryChip[]>([]);

	const buckets = useMemo(() => bucketMap[rows] ?? bucketMap[8], [rows]);

	const auto = useAutoBet();
	const autoRunning = useRef(false);
	autoRunning.current = auto.running;
	const playRef = useRef<() => void>(() => {});

	const handlePlaceBet = () => {
		if (isBetting) return;
		playSound("bet");
		setPath(Array.from({ length: rows }, () => (Math.random() > 0.5 ? 1 : 0)));
		setDropKey((k) => k + 1);
		setIsBetting(true);
	};
	playRef.current = handlePlaceBet;

	const startAuto = () => {
		auto.start();
		autoRunning.current = true;
		setTimeout(() => playRef.current(), 60);
	};

	const handleLanded = (bucketIndex: number) => {
		setIsBetting(false);
		const label = buckets[bucketIndex]?.label ?? "—";
		const mult = parseFloat(label);
		playSound(mult >= 1 ? "win" : "lose");
		setHistory((h) => [{ label, tone: mult >= 1 ? "mint" : "red" } as HistoryChip, ...h].slice(0, 5));

		if (autoRunning.current) {
			const wager = parseFloat(betAmount || "0");
			if (auto.settle(wager * mult - wager)) setTimeout(() => playRef.current(), 500);
		}
	};

	const diffColors: Record<Difficulty, string> = {
		easy: "text-hg-green",
		medium: "text-hg-gold",
		hard: "text-[#FF5A4D]",
	};

	const action =
		betMode === "auto" ? (
			auto.running ? (
				<ActionButton
					label="Stop autobet"
					hint={`${auto.net >= 0 ? "+" : ""}${auto.net.toFixed(2)}`}
					tone="red"
					onClick={auto.stop}
				/>
			) : (
				<ActionButton label="Start autobet" hint={wagerHint(betAmount)} tone="green" onClick={startAuto} />
			)
		) : (
			<ActionButton
				label={isBetting ? "Dropping…" : "Drop ball"}
				hint={wagerHint(betAmount)}
				tone="green"
				onClick={handlePlaceBet}
				disabled={isBetting}
			/>
		);

	const controls = (
		<div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
			<div className="flex-none p-4 pb-0 lg:p-0">
				<SegTabs value={betMode} onChange={setBetMode} options={["manual", "auto"] as const} />
			</div>
			<div className="flex flex-col gap-3.5 p-4 lg:gap-5 lg:p-5">
				<BetAmountField value={betAmount} onChange={setBetAmount} disabled={isBetting || auto.running} />

				{/* difficulty is a desktop refinement — the phone keeps the panel to one screen */}
				<div className="hidden lg:block">
					<FieldLabel>Difficulty</FieldLabel>
					<div className="flex gap-2">
						{(["easy", "medium", "hard"] as const).map((d) => (
							<button
								key={d}
								onClick={() => {
									setDifficulty(d);
									playSound("select");
								}}
								disabled={isBetting}
								className={cn(
									"hg-pick flex-1 rounded-2xl py-3 font-display text-sm font-bold capitalize",
									difficulty === d ? cn("border-2 border-current", diffColors[d]) : "text-[#9BA2AB]"
								)}
							>
								{d}
							</button>
						))}
					</div>
				</div>

				<div>
					<FieldLabel>Rows</FieldLabel>
					<div className="flex gap-2">
						{[8, 10, 12, 14, 16].map((row) => (
							<button
								key={row}
								disabled={isBetting || auto.running}
								onClick={() => {
									setRows(row);
									playSound("select");
								}}
								className={cn(
									"hg-pick relative grid h-12 flex-1 place-items-center lg:h-[54px]",
									rows === row && "border-2 border-hg-gold bg-hg-gold/10"
								)}
							>
								<span className="hg-num font-display text-[15px] font-bold text-hg-text lg:text-[17px]">{row}</span>
							</button>
						))}
					</div>
				</div>

				{betMode === "auto" && <AutoBetPanel auto={auto} />}

				<div className="hidden lg:block">
					<div className="mb-2 h-px bg-hg-line" />
					<PlayersList players={mockPlayers} />
				</div>
			</div>
		</div>
	);

	return (
		<GameShell
			title="Plinko"
			note="Drop the ball · up to 16×"
			historyChips={history}
			arenaHeight="h-[320px]"
			arena={
				<PlinkoArena
					rows={rows}
					buckets={buckets}
					path={path}
					dropKey={dropKey}
					onLanded={handleLanded}
					onPeg={() => playSound("land")}
				/>
			}
			controls={controls}
			action={action}
			bets={mockBets}
		/>
	);
};

export default Plinko;
