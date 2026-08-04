import { useRef, useState } from "react";
import GameShell from "../../components/GameShell";
import type { HistoryChip } from "../../components/GameShell";
import PlayersList from "../../components/PlayersList";
import { ActionButton, AutoBetPanel, BetAmountField, FieldLabel, InfoRow, SegTabs } from "../../components/controls";
import { TOKEN_SYMBOL, wagerHint } from "../../config/games";
import { DIFFICULTIES, LANES, TABLES, TRAFFIC } from "../../config/chickenRoad";
import type { Difficulty } from "../../config/chickenRoad";
import { ChickenRoadArena } from "../../components/arenas";
import { useAutoBet } from "../../hooks/useAutoBet";
import { playSound } from "../../lib/sound";
import { cn } from "../../utils";

const mockPlayers = [
	{ id: 1, username: "haargpooolnt", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
	{ id: 2, username: "Kevin", avatar: "👤", multiplier: "1.8x", bet: "4.12345" },
	{ id: 3, username: "badalasong", avatar: "👤", multiplier: "3.1x", bet: "2.98765" },
];

const mockBets = [
	{ id: 1, game: "Chicken Road", username: "Kevin", avatar: "👤", bet: "1.0851361", multiplier: "2.05x", payout: "2.2245290" },
	{ id: 2, game: "Chicken Road", username: "badalasong", avatar: "👤", bet: "0.5000000", multiplier: "0.00x", payout: "0.0000000" },
	{ id: 3, game: "Chicken Road", username: "haargpooolnt", avatar: "👤", bet: "2.0000000", multiplier: "1.35x", payout: "2.7000000" },
];

const ChickenRoad = () => {
	const [betMode, setBetMode] = useState<"manual" | "auto">("manual");
	const [betAmount, setBetAmount] = useState("10.00");
	const [difficulty, setDifficulty] = useState<Difficulty>("easy");
	const [laneTarget, setLaneTarget] = useState("3");
	const [playing, setPlaying] = useState(false);
	const [lane, setLane] = useState(0);
	const [crossing, setCrossing] = useState(false);
	const [dead, setDead] = useState(false);
	const [result, setResult] = useState({ show: false, win: false, amount: "0" });
	const [history, setHistory] = useState<HistoryChip[]>([]);

	const table = TABLES[difficulty];
	const laneLabels = table.map((m) => `${m.toFixed(2)}×`);
	const multAt = (l: number) => (l <= 0 ? 1 : table[Math.min(l, LANES) - 1]);
	const mult = multAt(lane);
	const wager = parseFloat(betAmount || "0") || 0;

	const resultTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	/**
	 * Rounds are cleared up on a timer so the wreck and the payout stay on screen
	 * for a moment. Bumping this on every bet stops a stale timer from tearing
	 * down the round the player has just started.
	 */
	const roundRef = useRef(0);

	const afterRound = (ms: number, fn: () => void) => {
		const round = roundRef.current;
		setTimeout(() => {
			if (roundRef.current === round) fn();
		}, ms);
	};

	const auto = useAutoBet();
	const autoRunning = useRef(false);
	autoRunning.current = auto.running;
	const autoRoundRef = useRef<() => void>(() => {});

	const flashResult = (win: boolean, amount: string, chip: string, tone: "mint" | "red") => {
		setResult({ show: true, win, amount });
		setHistory((h) => [{ label: chip, tone } as HistoryChip, ...h].slice(0, 5));
		if (resultTimer.current) clearTimeout(resultTimer.current);
		resultTimer.current = setTimeout(() => setResult((r) => ({ ...r, show: false })), 2400);
	};

	/** Leave the wreck on the road for a beat, then put a fresh chicken on the kerb. */
	const clearWreck = () =>
		afterRound(2600, () => {
			setLane(0);
			setDead(false);
		});

	const startRound = () => {
		roundRef.current += 1;
		playSound("bet");
		setPlaying(true);
		setLane(0);
		setCrossing(false);
		setDead(false);
		setResult((r) => ({ ...r, show: false }));
	};

	const handlePlaceBet = () => {
		if (playing) return;
		startRound();
	};

	/** Step off the kerb. Whether the chicken makes it is up to the traffic. */
	const handleCross = () => {
		if (!playing || crossing || dead) return;
		setCrossing(true);
	};

	const cashOutAt = (atLane: number) => {
		if (atLane < 1) {
			setPlaying(false);
			setLane(0);
			return;
		}
		const m = multAt(atLane);
		playSound("cashout");
		setPlaying(false);
		setCrossing(false);
		flashResult(true, (wager * m).toFixed(2), `${m.toFixed(2)}×`, "mint");
		afterRound(900, () => setLane(0));
	};

	const handleCashout = () => {
		if (!playing || crossing) return;
		cashOutAt(lane);
	};

	/* ── driven by the arena's simulation ──────────────────────────────── */

	const handleArrive = () => {
		const next = lane + 1;
		playSound("gem");
		setLane(next);
		setCrossing(false);

		if (next >= LANES) {
			// the far kerb pays out on its own
			setTimeout(() => cashOutAt(next), 420);
			return;
		}
		if (autoRunning.current) {
			const target = Math.max(1, Math.min(LANES, parseInt(laneTarget || "3", 10) || 3));
			if (next >= target) setTimeout(() => cashOutAt(next), 520);
			else setTimeout(() => autoRunning.current && setCrossing(true), 460);
		}
	};

	const handleHit = () => {
		playSound("lose");
		setDead(true);
		setCrossing(false);
		setPlaying(false);
		flashResult(false, wager.toFixed(2), "0.00×", "red");
		clearWreck();
		if (autoRunning.current && auto.settle(-wager)) setTimeout(() => autoRoundRef.current(), 3200);
	};

	/* ── autobet ───────────────────────────────────────────────────────── */

	const autoRound = () => {
		startRound();
		setTimeout(() => autoRunning.current && setCrossing(true), 620);
	};
	autoRoundRef.current = autoRound;

	const startAuto = () => {
		auto.start();
		autoRunning.current = true;
		setTimeout(() => autoRoundRef.current(), 60);
	};

	const stopAuto = () => {
		auto.stop();
		autoRunning.current = false;
	};

	const nextMult = multAt(Math.min(lane + 1, LANES));

	const action =
		betMode === "auto" ? (
			auto.running ? (
				<ActionButton
					label="Stop autobet"
					hint={`${auto.net >= 0 ? "+" : ""}${auto.net.toFixed(2)}`}
					tone="red"
					onClick={stopAuto}
				/>
			) : (
				<ActionButton label="Start autobet" hint={wagerHint(betAmount)} onClick={startAuto} />
			)
		) : playing ? (
			/* two calls to action once the bet is live: bank it, or push on */
			<div className="flex gap-2.5">
				<button
					onClick={handleCashout}
					disabled={lane < 1 || crossing}
					className="hg-btn hg-btn-gold flex flex-1 flex-col items-center gap-0.5 rounded-[15px] px-3 py-3.5 font-display font-bold lg:rounded-2xl lg:py-4"
				>
					<span className="text-[13px] opacity-75">Cash out</span>
					<span className="hg-num text-lg lg:text-xl">{(wager * mult).toFixed(2)}</span>
				</button>
				<button
					onClick={handleCross}
					disabled={crossing}
					className="hg-btn hg-btn-green flex flex-1 flex-col items-center gap-0.5 rounded-[15px] px-3 py-3.5 font-display font-bold lg:rounded-2xl lg:py-4"
				>
					<span className="text-lg tracking-[0.03em] lg:text-xl">{crossing ? "Crossing…" : "Cross"}</span>
					<span className="hg-num text-[13px] opacity-75">{nextMult.toFixed(2)}×</span>
				</button>
			</div>
		) : (
			<ActionButton label="Place bet" hint={wagerHint(betAmount)} onClick={handlePlaceBet} />
		);

	const controls = (
		<div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
			<div className="flex-none p-4 pb-0 lg:p-0">
				<SegTabs value={betMode} onChange={setBetMode} options={["manual", "auto"] as const} />
			</div>
			<div className="flex flex-col gap-3.5 p-4 lg:gap-5 lg:p-5">
				<BetAmountField value={betAmount} onChange={setBetAmount} disabled={playing || auto.running} />

				<div>
					<div className="mb-2 flex items-baseline justify-between gap-2 lg:mb-2.5">
						<span className="font-sans text-xs font-semibold text-hg-muted lg:text-[13px]">Difficulty</span>
						<span className="font-sans text-[11px] font-medium text-hg-dim lg:text-xs">
							{TRAFFIC[difficulty].label}
						</span>
					</div>
					<div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
						{DIFFICULTIES.map((d) => (
							<button
								key={d}
								disabled={playing || auto.running}
								onClick={() => {
									setDifficulty(d);
									playSound("select");
								}}
								className={cn(
									"hg-pick relative grid h-11 place-items-center px-1 lg:h-12",
									difficulty === d && "border-2 border-hg-gold bg-hg-gold/10"
								)}
							>
								<span className="font-display text-[13px] font-bold capitalize text-hg-text lg:text-[15px]">{d}</span>
							</button>
						))}
					</div>
				</div>

				{betMode === "auto" && (
					<>
						<div>
							<FieldLabel>Lanes to cross each round</FieldLabel>
							<div className="flex h-12 items-center rounded-[14px] border border-hg-line3 bg-hg-surface2">
								<input
									value={laneTarget}
									onChange={(e) => setLaneTarget(e.target.value)}
									disabled={auto.running}
									inputMode="numeric"
									className="hg-num min-w-0 flex-1 bg-transparent px-3.5 font-display text-[15px] font-bold text-[#F4F6F8] outline-none disabled:opacity-50 lg:text-base"
								/>
								<span className="px-3.5 font-sans text-[13px] font-semibold text-hg-dim">of {LANES}</span>
							</div>
						</div>
						<AutoBetPanel auto={auto} />
					</>
				)}

				{/* the arena already carries the multiplier tag on the phone */}
				<div className="hidden lg:block">
					<InfoRow
						label={playing ? "Cash out value" : "First lane pays"}
						value={(wager * (playing ? mult : multAt(1))).toFixed(2)}
					/>
				</div>

				<div className="hidden lg:block">
					<div className="mb-2 h-px bg-hg-line" />
					<PlayersList players={mockPlayers} />
				</div>
			</div>
		</div>
	);

	return (
		<GameShell
			title="Chicken Road"
			note="Wait for a gap, then run"
			historyChips={history}
			arenaHeight="h-[300px]"
			arena={
				<ChickenRoadArena
					lanes={laneLabels}
					lane={lane}
					crossing={crossing}
					dead={dead}
					difficulty={difficulty}
					mult={`${mult.toFixed(2)}×`}
					result={result}
					tokenSymbol={TOKEN_SYMBOL}
					onArrive={handleArrive}
					onHit={handleHit}
				/>
			}
			controls={controls}
			action={action}
			bets={mockBets}
		/>
	);
};

export default ChickenRoad;
