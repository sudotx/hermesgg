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
import { CoinFlipArena } from "../../components/arenas";
import { useAutoBet } from "../../hooks/useAutoBet";
import { playSound } from "../../lib/sound";
import { cn } from "../../utils";

const mockPlayers = [
	{ id: 1, username: "haargpooolnt", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
	{ id: 2, username: "Kevin", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
	{ id: 3, username: "badalasong", avatar: "👤", multiplier: "2.2x", bet: "6.83241" },
];

const mockBets = [
	{ id: 1, game: "Coin Flip", username: "Kevin", avatar: "👤", bet: "1.0851361", multiplier: "1.98x", payout: "2.1485694" },
	{ id: 2, game: "Coin Flip", username: "badalasong", avatar: "👤", bet: "0.5000000", multiplier: "0.00x", payout: "0.0000000" },
	{ id: 3, game: "Coin Flip", username: "haargpooolnt", avatar: "👤", bet: "1.2500000", multiplier: "1.98x", payout: "2.4750000" },
];

const PAYOUT = 1.98;
const FLIP_MS = 2000;
const PICK_MS = 520;

type Side = "heads" | "tails";

/** Rotation that shows `face`, always reached by turning forwards from `from`. */
const spinTo = (from: number, face: Side) => {
	const target = face === "tails" ? 180 : 0;
	const next = Math.ceil((from - target) / 360) * 360 + target;
	// re-picking the side already showing still earns a full turn, so the tap
	// always produces movement
	return next > from ? next : next + 360;
};

const CoinFlip = () => {
	const [betMode, setBetMode] = useState<"manual" | "auto">("manual");
	const [betAmount, setBetAmount] = useState("10.00");
	const [side, setSide] = useState<Side>("heads");
	const [isFlipping, setIsFlipping] = useState(false);
	const [rotation, setRotation] = useState(0);
	const [spinMs, setSpinMs] = useState(0);
	const [won, setWon] = useState<boolean | null>(null);
	const [history, setHistory] = useState<HistoryChip[]>([]);
	const rotationRef = useRef(0);

	// the coin itself is the source of truth for which face is up
	const shownFace: Side = ((rotation % 360) + 360) % 360 === 180 ? "tails" : "heads";

	const auto = useAutoBet();
	const autoRunning = useRef(false);
	autoRunning.current = auto.running;
	const playRef = useRef<() => void>(() => {});

	/** Call a side and spin the coin over to it right away. */
	const chooseSide = (next: Side) => {
		if (isFlipping || auto.running) return;
		setSide(next);
		playSound("select");
		const final = spinTo(rotationRef.current, next);
		rotationRef.current = final;
		setSpinMs(PICK_MS);
		setRotation(final);
		setWon(null);
	};

	const handleFlip = () => {
		if (isFlipping) return;
		playSound("flip");
		const outcome: Side = Math.random() < 0.5 ? "heads" : "tails";
		const base = Math.ceil(rotationRef.current / 360) * 360 + 5 * 360;
		const final = base + (outcome === "tails" ? 180 : 0);
		rotationRef.current = final;
		setSpinMs(FLIP_MS);
		setRotation(final);
		setWon(null);
		setIsFlipping(true);
		setTimeout(() => {
			setIsFlipping(false);
			const w = outcome === side;
			setWon(w);
			playSound(w ? "win" : "lose");
			setHistory((h) => [{ label: w ? "1.98x" : "0.00x", tone: w ? "mint" : "red" } as HistoryChip, ...h].slice(0, 5));

			if (autoRunning.current) {
				const wager = parseFloat(betAmount || "0");
				if (auto.settle(w ? wager * (PAYOUT - 1) : -wager)) setTimeout(() => playRef.current(), 650);
			}
		}, FLIP_MS);
	};
	playRef.current = handleFlip;

	const startAuto = () => {
		auto.start();
		autoRunning.current = true;
		setTimeout(() => playRef.current(), 60);
	};

	const payout = (parseFloat(betAmount || "0") * PAYOUT).toFixed(2);
	const faceText = isFlipping ? "Flipping…" : shownFace === "heads" ? "Heads" : "Tails";
	const subText = isFlipping ? "Good luck" : won === null ? "Your call" : won ? "You won!" : "No win";

	const action =
		betMode === "auto" ? (
			auto.running ? (
				<ActionButton label="Stop autobet" hint={`${auto.net >= 0 ? "+" : ""}${auto.net.toFixed(2)}`} tone="red" onClick={auto.stop} />
			) : (
				<ActionButton label="Start autobet" hint={wagerHint(betAmount)} onClick={startAuto} />
			)
		) : (
			<ActionButton
				label={isFlipping ? "Flipping…" : "Flip coin"}
				hint={wagerHint(betAmount)}
				onClick={handleFlip}
				disabled={isFlipping}
			/>
		);

	const controls = (
		<div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
			<div className="flex-none p-4 pb-0 lg:p-0">
				<SegTabs value={betMode} onChange={setBetMode} options={["manual", "auto"] as const} />
			</div>
			<div className="flex flex-col gap-3.5 p-4 lg:gap-5 lg:p-5">
				<BetAmountField value={betAmount} onChange={setBetAmount} disabled={isFlipping || auto.running} />

				<div>
					<FieldLabel>Your call</FieldLabel>
					<div className="flex gap-2.5">
						<button
							onClick={() => chooseSide("heads")}
							disabled={isFlipping || auto.running}
							className={cn(
								"hg-pick relative flex flex-1 items-center gap-2.5 p-3 lg:gap-3 lg:p-4",
								side === "heads" && "border-2 border-hg-gold bg-hg-gold/10"
							)}
						>
							<span className="h-7 w-7 flex-none rounded-full bg-[radial-gradient(circle_at_34%_30%,#FFE98A,#E8A400_62%,#8A6000)] shadow-[inset_0_0_0_2px_rgba(255,255,255,.28)]" />
							<span className="font-display text-[15px] font-bold text-hg-text lg:text-base">Heads</span>
						</button>
						<button
							onClick={() => chooseSide("tails")}
							disabled={isFlipping || auto.running}
							className={cn(
								"hg-pick relative flex flex-1 items-center gap-2.5 p-3 lg:gap-3 lg:p-4",
								side === "tails" && "border-2 border-[#C6CDD6] bg-[#C6CDD6]/10"
							)}
						>
							<span className="h-7 w-7 flex-none rounded-full bg-[radial-gradient(circle_at_34%_30%,#F2F5F8,#A8B0BA_62%,#5B626B)] shadow-[inset_0_0_0_2px_rgba(255,255,255,.28)]" />
							<span className="font-display text-[15px] font-bold text-hg-text lg:text-base">Tails</span>
						</button>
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
			title="Coin Flip"
			note="Call it in the air · 1.98× on a win"
			historyChips={history}
			arena={<CoinFlipArena rotation={rotation} spinMs={spinMs} faceText={faceText} subText={subText} />}
			controls={controls}
			action={action}
			bets={mockBets}
		/>
	);
};

export default CoinFlip;
