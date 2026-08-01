import { useRef, useState } from "react";
import GameShell from "../../components/GameShell";
import type { HistoryChip } from "../../components/GameShell";
import PlayersList from "../../components/PlayersList";
import { ActionButton, AutoBetPanel, BetAmountField, FieldLabel, SegTabs } from "../../components/controls";
import { wagerHint } from "../../config/games";
import { RouletteArena } from "../../components/arenas";
import { useAutoBet } from "../../hooks/useAutoBet";
import { playSound } from "../../lib/sound";
import { cn } from "../../utils";

const mockPlayers = [
	{ id: 1, username: "haargpooolnt", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
	{ id: 2, username: "Kevin", avatar: "👤", multiplier: "1.8x", bet: "4.12345" },
	{ id: 3, username: "badalasong", avatar: "👤", multiplier: "3.1x", bet: "2.98765" },
];

const mockBets = [
	{ id: 1, game: "Roulette", username: "Kevin", avatar: "👤", bet: "1.0851361", multiplier: "2.00x", payout: "2.1702722" },
	{ id: 2, game: "Roulette", username: "badalasong", avatar: "👤", bet: "0.5432109", multiplier: "0.00x", payout: "0.0000000" },
	{ id: 3, game: "Roulette", username: "haargpooolnt", avatar: "👤", bet: "2.1234567", multiplier: "14.0x", payout: "29.728394" },
];

const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const SEG = 360 / 37;

type BetColor = "green" | "black" | "red";

const options: { key: BetColor; label: string; pays: string; swatch: string; payout: number }[] = [
	{ key: "red", label: "Red", pays: "pays 2×", swatch: "bg-[linear-gradient(180deg,#F0453A,#C41E14)]", payout: 2 },
	{ key: "black", label: "Black", pays: "pays 2×", swatch: "bg-[linear-gradient(180deg,#2B313A,#141a20)] border border-[#3A4250]", payout: 2 },
	{ key: "green", label: "Zero", pays: "pays 14×", swatch: "bg-[linear-gradient(180deg,#2FE07E,#12934F)]", payout: 14 },
];

const Roulette = () => {
	const [betMode, setBetMode] = useState<"manual" | "auto">("manual");
	const [betAmount, setBetAmount] = useState("10.00");
	const [selectedColor, setSelectedColor] = useState<BetColor | null>("red");
	const [isSpinning, setIsSpinning] = useState(false);
	const [rotation, setRotation] = useState(0);
	const [last, setLast] = useState<number | null>(null);
	const [result, setResult] = useState({ show: false, win: false, amount: "0" });
	const [history, setHistory] = useState<HistoryChip[]>([]);
	const rotationRef = useRef(0);
	const resultTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const auto = useAutoBet();
	const autoRunning = useRef(false);
	autoRunning.current = auto.running;
	const playRef = useRef<() => void>(() => {});

	const handlePlaceBet = () => {
		if (isSpinning || !selectedColor) return;
		playSound("spin");

		const targetIndex = Math.floor(Math.random() * 37);
		const outcome = ORDER[targetIndex];

		const currentMod = ((rotationRef.current % 360) + 360) % 360;
		const targetAngle = (((-targetIndex * SEG) % 360) + 360) % 360;
		const delta = (((targetAngle - currentMod) % 360) + 360) % 360;
		const newRotation = rotationRef.current + 360 * 4 + delta;
		rotationRef.current = newRotation;
		setRotation(newRotation);
		setIsSpinning(true);
		setResult((r) => ({ ...r, show: false }));

		setTimeout(() => {
			setIsSpinning(false);
			setLast(outcome);
			const outcomeColor: BetColor = outcome === 0 ? "green" : RED.has(outcome) ? "red" : "black";
			const won = outcomeColor === selectedColor;
			const opt = options.find((o) => o.key === selectedColor)!;
			const wager = parseFloat(betAmount || "0");
			const amount = won ? (wager * opt.payout).toFixed(2) : betAmount;
			playSound(won ? "win" : "lose");
			setResult({ show: true, win: won, amount });
			setHistory((h) =>
				[
					{
						label: `${outcome}`,
						tone: outcome === 0 ? "mint" : RED.has(outcome) ? "red" : "neutral",
					} as HistoryChip,
					...h,
				].slice(0, 6)
			);
			if (resultTimer.current) clearTimeout(resultTimer.current);
			resultTimer.current = setTimeout(() => setResult((r) => ({ ...r, show: false })), 2400);

			if (autoRunning.current) {
				if (auto.settle(won ? wager * (opt.payout - 1) : -wager)) setTimeout(() => playRef.current(), 900);
			}
		}, 4200);
	};
	playRef.current = handlePlaceBet;

	const startAuto = () => {
		auto.start();
		autoRunning.current = true;
		setTimeout(() => playRef.current(), 60);
	};

	const action =
		betMode === "auto" ? (
			auto.running ? (
				<ActionButton label="Stop autobet" hint={`${auto.net >= 0 ? "+" : ""}${auto.net.toFixed(2)}`} tone="red" onClick={auto.stop} />
			) : (
				<ActionButton label="Start autobet" hint={wagerHint(betAmount)} onClick={startAuto} disabled={!selectedColor} />
			)
		) : (
			<ActionButton
				label={isSpinning ? "Spinning…" : "Spin wheel"}
				hint={wagerHint(betAmount)}
				onClick={handlePlaceBet}
				disabled={isSpinning || !selectedColor}
			/>
		);

	const controls = (
		<div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
			<div className="flex-none p-4 pb-0 lg:p-0">
				<SegTabs value={betMode} onChange={setBetMode} options={["manual", "auto"] as const} />
			</div>
			<div className="flex flex-col gap-3.5 p-4 lg:gap-5 lg:p-5">
				<BetAmountField value={betAmount} onChange={setBetAmount} disabled={isSpinning || auto.running} />

				<div>
					<FieldLabel>Where the ball lands</FieldLabel>
					{/* phone: three compact tiles · desktop: full-width rows */}
					<div className="grid grid-cols-3 gap-2 lg:flex lg:flex-col lg:gap-2.5">
						{options.map((o) => (
							<button
								key={o.key}
								disabled={isSpinning || auto.running}
								onClick={() => {
									setSelectedColor(o.key);
									playSound("select");
								}}
								className={cn(
									"hg-pick relative flex flex-col items-center gap-1.5 px-2 py-2.5 lg:flex-row lg:justify-between lg:gap-0 lg:px-4 lg:py-4",
									selectedColor === o.key && "border-2 border-hg-text bg-white/[.06]"
								)}
							>
								<span className="relative flex flex-col items-center gap-1.5 lg:flex-row lg:gap-3">
									<span className={cn("h-[22px] w-[22px] rounded-[6px] lg:h-6 lg:w-6 lg:rounded-[7px]", o.swatch)} />
									<span className="font-display text-[13px] font-bold text-hg-text lg:text-base">{o.label}</span>
								</span>
								<span className="hg-num relative font-sans text-[11px] font-semibold text-hg-muted lg:text-sm">
									{o.pays}
								</span>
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
			title="Roulette"
			note="Pick a colour · single zero"
			historyChips={history}
			arenaHeight="h-[300px]"
			arena={
				<RouletteArena
					rotation={rotation}
					spinning={isSpinning}
					text={isSpinning ? "Spinning…" : last !== null ? String(last) : "Pick a colour"}
					subText={isSpinning ? "No more bets" : last !== null ? "Last result" : "Red, black or zero"}
					result={result}
				/>
			}
			controls={controls}
			action={action}
			bets={mockBets}
		/>
	);
};

export default Roulette;
