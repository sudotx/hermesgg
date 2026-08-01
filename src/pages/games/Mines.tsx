import { useRef, useState } from "react";
import GameShell from "../../components/GameShell";
import type { HistoryChip } from "../../components/GameShell";
import PlayersList from "../../components/PlayersList";
import {
	ActionButton,
	AutoBetPanel,
	BetAmountField,
	FieldLabel,
	InfoRow,
	SegTabs,
} from "../../components/controls";
import { wagerHint } from "../../config/games";
import { MinesArena } from "../../components/arenas";
import type { TileState } from "../../components/arenas";
import { useAutoBet } from "../../hooks/useAutoBet";
import { playSound } from "../../lib/sound";
import { cn } from "../../utils";

const mockPlayers = [
	{ id: 1, username: "haargpooolnt", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
	{ id: 2, username: "Kevin", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
	{ id: 3, username: "badalasong", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
];

const mockBets = [
	{ id: 1, game: "Mines", username: "Kevin", avatar: "👤", bet: "1.0851361", multiplier: "3.05x", payout: "3.3096651" },
	{ id: 2, game: "Mines", username: "badalasong", avatar: "👤", bet: "0.5000000", multiplier: "0.00x", payout: "0.0000000" },
	{ id: 3, game: "Mines", username: "haargpooolnt", avatar: "👤", bet: "1.5000000", multiplier: "1.56x", payout: "2.3400000" },
];

const HIDDEN: TileState[] = Array(25).fill("hidden");
const STEP = 1.25;

const Mines = () => {
	const [betMode, setBetMode] = useState<"manual" | "auto">("manual");
	const [betAmount, setBetAmount] = useState("10.00");
	const [minesCount, setMinesCount] = useState(3);
	const [gemTarget, setGemTarget] = useState("3");
	const [isPlaying, setIsPlaying] = useState(false);
	const [multiplier, setMultiplier] = useState(1.0);
	const [hits, setHits] = useState(0);
	const [tiles, setTiles] = useState<TileState[]>(HIDDEN);
	const [result, setResult] = useState({ show: false, win: false, amount: "0" });
	const [history, setHistory] = useState<HistoryChip[]>([]);

	const minePositionsRef = useRef<number[]>([]);
	const resultTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const auto = useAutoBet();
	const autoRunning = useRef(false);
	autoRunning.current = auto.running;
	const autoRoundRef = useRef<() => void>(() => {});

	const flashResult = (win: boolean, amount: string, mult: number) => {
		setResult({ show: true, win, amount });
		setHistory((h) => [{ label: `${mult.toFixed(2)}x`, tone: win ? "mint" : "red" } as HistoryChip, ...h].slice(0, 5));
		if (resultTimer.current) clearTimeout(resultTimer.current);
		resultTimer.current = setTimeout(() => setResult((r) => ({ ...r, show: false })), 2400);
	};

	const revealAllMines = (base: TileState[]) => {
		const next = [...base];
		minePositionsRef.current.forEach((m) => {
			if (next[m] === "hidden") next[m] = "mine";
		});
		return next;
	};

	const layMines = () => {
		const mines: number[] = [];
		while (mines.length < minesCount) {
			const r = Math.floor(Math.random() * 25);
			if (!mines.includes(r)) mines.push(r);
		}
		minePositionsRef.current = mines;
		return mines;
	};

	const handlePlaceBet = () => {
		playSound("bet");
		setIsPlaying(true);
		setMultiplier(1.0);
		setHits(0);
		setTiles(HIDDEN);
		setResult((r) => ({ ...r, show: false }));
		layMines();
	};

	const handleTileClick = (idx: number) => {
		if (!isPlaying || auto.running || tiles[idx] !== "hidden") return;
		if (minePositionsRef.current.includes(idx)) {
			playSound("mine");
			setTiles(revealAllMines(tiles.map((t, i) => (i === idx ? "mine" : t))));
			setIsPlaying(false);
			flashResult(false, betAmount, 0);
		} else {
			playSound("gem");
			setTiles((prev) => prev.map((t, i) => (i === idx ? "gem" : t)));
			setHits((h) => h + 1);
			setMultiplier((m) => m * STEP);
		}
	};

	const handleCashout = () => {
		if (!isPlaying) return;
		playSound("cashout");
		setIsPlaying(false);
		setTiles((prev) => revealAllMines(prev));
		flashResult(true, (parseFloat(betAmount || "0") * multiplier).toFixed(2), multiplier);
	};

	/** One automated round: open `gemTarget` random tiles, then cash out. */
	const autoRound = () => {
		const mines = layMines();
		setTiles(HIDDEN);
		setHits(0);
		setMultiplier(1);
		setIsPlaying(true);
		setResult((r) => ({ ...r, show: false }));
		playSound("bet");

		const wager = parseFloat(betAmount || "0");
		const maxSafe = 25 - minesCount;
		const target = Math.max(1, Math.min(maxSafe, parseInt(gemTarget || "3", 10) || 3));
		const order = Array.from({ length: 25 }, (_, i) => i).sort(() => Math.random() - 0.5);

		let opened = 0;
		let mult = 1;
		let cursor = 0;

		const step = () => {
			if (!autoRunning.current) {
				setIsPlaying(false);
				return;
			}
			const idx = order[cursor++];

			if (mines.includes(idx)) {
				playSound("mine");
				setTiles((prev) => revealAllMines(prev.map((t, k) => (k === idx ? "mine" : t))));
				setIsPlaying(false);
				flashResult(false, betAmount, 0);
				if (auto.settle(-wager)) setTimeout(() => autoRoundRef.current(), 1000);
				return;
			}

			playSound("gem");
			setTiles((prev) => prev.map((t, k) => (k === idx ? "gem" : t)));
			opened += 1;
			mult *= STEP;
			setHits(opened);
			setMultiplier(mult);

			if (opened >= target) {
				playSound("cashout");
				setIsPlaying(false);
				setTiles((prev) => revealAllMines(prev));
				flashResult(true, (wager * mult).toFixed(2), mult);
				if (auto.settle(wager * mult - wager)) setTimeout(() => autoRoundRef.current(), 1000);
				return;
			}
			setTimeout(step, 320);
		};

		setTimeout(step, 340);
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
		) : isPlaying ? (
			<ActionButton label="Cash out" hint={`${multiplier.toFixed(2)}×`} tone="green" onClick={handleCashout} />
		) : (
			<ActionButton label="Place bet" hint={wagerHint(betAmount)} onClick={handlePlaceBet} />
		);

	const controls = (
		<div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
			<div className="flex-none p-4 pb-0 lg:p-0">
				<SegTabs value={betMode} onChange={setBetMode} options={["manual", "auto"] as const} />
			</div>
			<div className="flex flex-col gap-3.5 p-4 lg:gap-5 lg:p-5">
				<BetAmountField value={betAmount} onChange={setBetAmount} disabled={isPlaying || auto.running} />

				<div>
					<FieldLabel>Mines on the board</FieldLabel>
					<div className="flex gap-2">
						{[1, 3, 5, 10, 15].map((count) => (
							<button
								key={count}
								disabled={isPlaying || auto.running}
								onClick={() => {
									setMinesCount(count);
									playSound("select");
								}}
								className={cn(
									"hg-pick relative grid h-12 flex-1 place-items-center lg:h-[54px]",
									minesCount === count && "border-2 border-[#FF5A4D] bg-[#FF5A4D]/[.12]"
								)}
							>
								<span className="hg-num font-display text-[15px] font-bold text-hg-text lg:text-[17px]">{count}</span>
							</button>
						))}
					</div>
				</div>

				{betMode === "auto" && (
					<>
						<div>
							<FieldLabel>Gems to open each round</FieldLabel>
							<div className="flex h-12 items-center rounded-[14px] border border-hg-line3 bg-hg-surface2">
								<input
									value={gemTarget}
									onChange={(e) => setGemTarget(e.target.value)}
									disabled={auto.running}
									inputMode="numeric"
									className="hg-num min-w-0 flex-1 bg-transparent px-3.5 font-display text-[15px] font-bold text-[#F4F6F8] outline-none disabled:opacity-50 lg:text-base"
								/>
								<span className="px-3.5 font-sans text-[13px] font-semibold text-hg-dim">gems</span>
							</div>
						</div>
						<AutoBetPanel auto={auto} />
					</>
				)}

				{/* the arena already shows gems / mines / multiplier on the phone */}
				<div className="hidden lg:block">
					<InfoRow label="Current payout" value={(parseFloat(betAmount || "0") * multiplier).toFixed(2)} />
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
			title="Mines"
			note="Uncover gems, dodge the mines"
			historyChips={history}
			arenaHeight="h-[318px]"
			arena={
				<MinesArena
					tiles={tiles}
					onTileClick={handleTileClick}
					hits={hits}
					minesLeft={minesCount}
					mult={`${multiplier.toFixed(2)}×`}
					note={isPlaying ? "Current multiplier" : "Set mines & bet"}
					result={result}
				/>
			}
			controls={controls}
			action={action}
			bets={mockBets}
		/>
	);
};

export default Mines;
