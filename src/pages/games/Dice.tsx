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
import { DiceArena } from "../../components/arenas";
import { useAutoBet } from "../../hooks/useAutoBet";
import { playSound } from "../../lib/sound";
import { cn } from "../../utils";

const mockPlayers = [
	{ id: 1, username: "haargpooolnt", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
	{ id: 2, username: "Kevin", avatar: "👤", multiplier: "1.8x", bet: "4.12345" },
	{ id: 3, username: "badalasong", avatar: "👤", multiplier: "3.1x", bet: "2.98765" },
];

const mockBets = [
	{ id: 1, game: "Dice", username: "Kevin", avatar: "👤", bet: "1.0851361", multiplier: "5.88x", payout: "6.3806005" },
	{ id: 2, game: "Dice", username: "badalasong", avatar: "👤", bet: "0.5000000", multiplier: "0.00x", payout: "0.0000000" },
	{ id: 3, game: "Dice", username: "haargpooolnt", avatar: "👤", bet: "2.0000000", multiplier: "5.88x", payout: "11.760000" },
];

const PIP_MAP: Record<number, number[]> = {
	1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
};

const PAYOUT = 5.88;

const Dice = () => {
	const [betMode, setBetMode] = useState<"manual" | "auto">("manual");
	const [betAmount, setBetAmount] = useState("10.00");
	const [selectedDice, setSelectedDice] = useState(4);
	const [isRolling, setIsRolling] = useState(false);
	/** face currently shown by the cube — follows your pick until a roll settles */
	const [value, setValue] = useState(4);
	const [spinKey, setSpinKey] = useState(0);
	const [won, setWon] = useState<boolean | null>(null);
	const [rolled, setRolled] = useState(false);
	const [history, setHistory] = useState<HistoryChip[]>([]);

	const auto = useAutoBet();
	const autoRunning = useRef(false);
	autoRunning.current = auto.running;
	const playRef = useRef<() => void>(() => {});

	const pickFace = (face: number) => {
		if (isRolling) return;
		setSelectedDice(face);
		setValue(face); // the die turns to the face you picked
		setRolled(false);
		setWon(null);
		playSound("select");
	};

	const handlePlay = () => {
		if (isRolling) return;
		playSound("roll");
		const outcome = Math.floor(Math.random() * 6) + 1;
		setValue(outcome);
		setSpinKey((k) => k + 1);
		setWon(null);
		setIsRolling(true);
		setTimeout(() => {
			setIsRolling(false);
			setRolled(true);
			const w = outcome === selectedDice;
			setWon(w);
			playSound(w ? "win" : "lose");
			setHistory((h) => [{ label: `${outcome}`, tone: w ? "mint" : "red" } as HistoryChip, ...h].slice(0, 5));

			if (autoRunning.current) {
				const wager = parseFloat(betAmount || "0");
				if (auto.settle(w ? wager * (PAYOUT - 1) : -wager)) setTimeout(() => playRef.current(), 650);
			}
		}, 1900);
	};
	playRef.current = handlePlay;

	const startAuto = () => {
		auto.start();
		autoRunning.current = true;
		setTimeout(() => playRef.current(), 60);
	};

	const facePips = (v: number): boolean[] => {
		const on = new Set(PIP_MAP[v]);
		return Array.from({ length: 9 }, (_, i) => on.has(i));
	};

	const payout = (parseFloat(betAmount || "0") * PAYOUT).toFixed(2);
	const text = isRolling ? "Rolling…" : rolled ? `You rolled ${value}` : `Your pick · ${selectedDice}`;
	const subText = isRolling ? "Good luck" : won === null ? "Roll to beat the house" : won ? "You won!" : "No win";

	const action =
		betMode === "auto" ? (
			auto.running ? (
				<ActionButton label="Stop autobet" hint={`${auto.net >= 0 ? "+" : ""}${auto.net.toFixed(2)}`} tone="red" onClick={auto.stop} />
			) : (
				<ActionButton label="Start autobet" hint={wagerHint(betAmount)} onClick={startAuto} />
			)
		) : (
			<ActionButton
				label={isRolling ? "Rolling…" : "Roll dice"}
				hint={wagerHint(betAmount)}
				onClick={handlePlay}
				disabled={isRolling}
			/>
		);

	const controls = (
		<div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
			<div className="flex-none p-4 pb-0 lg:p-0">
				<SegTabs value={betMode} onChange={setBetMode} options={["manual", "auto"] as const} />
			</div>
			<div className="flex flex-col gap-3.5 p-4 lg:gap-5 lg:p-5">
				<BetAmountField value={betAmount} onChange={setBetAmount} disabled={isRolling || auto.running} />

				<div>
					<FieldLabel>Winning face</FieldLabel>
					<div className="grid grid-cols-6 gap-2 lg:grid-cols-3 lg:gap-2.5">
						{[1, 2, 3, 4, 5, 6].map((d) => (
							<button
								key={d}
								disabled={isRolling || auto.running}
								onClick={() => pickFace(d)}
								className={cn(
									"hg-pick relative grid h-[50px] place-items-center lg:h-[60px]",
									selectedDice === d && "border-2 border-hg-gold bg-hg-gold/10"
								)}
							>
								<div className="grid grid-cols-3 grid-rows-3 gap-[3px] lg:gap-1">
									{facePips(d).map((on, i) => (
										<span key={i} className="grid h-[6px] w-[6px] place-items-center lg:h-2 lg:w-2">
											{on && <span className="h-[5px] w-[5px] rounded-full bg-[#DDE3EA] lg:h-[7px] lg:w-[7px]" />}
										</span>
									))}
								</div>
							</button>
						))}
					</div>
				</div>

				{betMode === "auto" && <AutoBetPanel auto={auto} />}

				<InfoRow label="Payout on win" value={payout} />

				<div className="hidden lg:block">
					<div className="mb-2 h-px bg-hg-line" />
					<PlayersList players={mockPlayers} />
				</div>
			</div>
		</div>
	);

	return (
		<GameShell
			title="Dice"
			note="Call a face · 5.88× on a hit"
			historyChips={history}
			arena={<DiceArena value={value} spinKey={spinKey} rolling={isRolling} text={text} subText={subText} />}
			controls={controls}
			action={action}
			bets={mockBets}
		/>
	);
};

export default Dice;
