import { useEffect, useRef, useState } from "react";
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
import { CrashArena } from "../../components/arenas";
import type { CrashPhase } from "../../components/arenas";
import { useAutoBet } from "../../hooks/useAutoBet";
import { playSound } from "../../lib/sound";

const mockPlayers = [
	{ id: 1, username: "haargpooolnt", avatar: "", multiplier: "2.2x", bet: "6.83241" },
	{ id: 2, username: "Kevin", avatar: "", multiplier: "1.8x", bet: "4.12345" },
	{ id: 3, username: "badalasong", avatar: "", multiplier: "3.1x", bet: "2.98765" },
];

const mockBets = [
	{ id: 1, game: "Crash", username: "Kevin", avatar: "👤", bet: "1.0851361", multiplier: "8.4x", payout: "9.1151432" },
	{ id: 2, game: "Crash", username: "badalasong", avatar: "👤", bet: "0.5432109", multiplier: "2.1x", payout: "1.1407429" },
	{ id: 3, game: "Crash", username: "haargpooolnt", avatar: "👤", bet: "2.1234567", multiplier: "1.5x", payout: "3.1851851" },
];

/** Provably-fair-shaped crash point (1% house edge), capped for display. */
function pickCrashPoint() {
	return Math.min(30, Math.max(1.01, 0.99 / (1 - Math.random())));
}

const Crash = () => {
	const [betMode, setBetMode] = useState<"manual" | "auto">("manual");
	const [betAmount, setBetAmount] = useState("10.00");
	const [autoCashout, setAutoCashout] = useState("2.00");

	const [gameStatus, setGameStatus] = useState<"idle" | "starting" | "running" | "crashed">("idle");
	const [countdown, setCountdown] = useState(5.0);
	const [currentMultiplier, setCurrentMultiplier] = useState(1.0);
	const [hasCashedOut, setHasCashedOut] = useState(false);
	const [hasPlacedBet, setHasPlacedBet] = useState(false);
	const [history, setHistory] = useState<HistoryChip[]>([
		{ label: "2.21x", tone: "mint" },
		{ label: "1.04x", tone: "red" },
		{ label: "5.80x", tone: "mint" },
		{ label: "1.32x", tone: "red" },
	]);

	const countdownRef = useRef(5.0);
	const crashPointRef = useRef(2.0);
	const rafRef = useRef<number | null>(null);
	const cashedRef = useRef(false);
	const placedRef = useRef(false);

	const auto = useAutoBet();
	const autoRunning = useRef(false);
	autoRunning.current = auto.running;
	const betRef = useRef(betAmount);
	betRef.current = betAmount;

	/** live multiplier, kept in a ref so timers/RAF never read a stale value */
	const multRef = useRef(1);
	const cashoutMultRef = useRef(1);

	const handleCashout = () => {
		if (gameStatus === "running" && !hasCashedOut && hasPlacedBet) {
			setHasCashedOut(true);
			cashedRef.current = true;
			cashoutMultRef.current = multRef.current;
			playSound("cashout");
		}
	};

	const handlePlaceBet = () => {
		if ((gameStatus === "idle" || gameStatus === "crashed") && !hasPlacedBet) {
			setHasPlacedBet(true);
			placedRef.current = true;
			playSound("bet");
		}
	};

	useEffect(() => {
		let timer: ReturnType<typeof setTimeout>;

		if (gameStatus === "idle") {
			countdownRef.current = 5.0;
			setCountdown(5.0);
			// autobet joins the upcoming round automatically
			if (autoRunning.current && !placedRef.current) {
				placedRef.current = true;
				setHasPlacedBet(true);
				playSound("bet");
			}
			const tick = () => {
				const prev = countdownRef.current;
				countdownRef.current -= 0.1;
				setCountdown(countdownRef.current);
				// one soft tick per second over the last three seconds
				if (Math.ceil(prev) !== Math.ceil(countdownRef.current) && countdownRef.current <= 3) playSound("tick");
				if (countdownRef.current <= 0.1) return setGameStatus("starting");
				timer = setTimeout(tick, 100);
			};
			timer = setTimeout(tick, 100);
		} else if (gameStatus === "starting") {
			setCurrentMultiplier(1.0);
			setHasCashedOut(false);
			cashedRef.current = false;
			crashPointRef.current = pickCrashPoint();
			timer = setTimeout(() => setGameStatus("running"), 1000);
		} else if (gameStatus === "running") {
			const start = performance.now();
			const loop = (now: number) => {
				const mult = Math.exp(0.00035 * (now - start));
				if (mult >= crashPointRef.current) {
					multRef.current = crashPointRef.current;
					setCurrentMultiplier(crashPointRef.current);
					const survived = cashedRef.current;
					const played = placedRef.current;
					setHistory((h) =>
						[
							{ label: `${crashPointRef.current.toFixed(2)}x`, tone: survived ? "mint" : "red" } as HistoryChip,
							...h,
						].slice(0, 4)
					);
					if (played && !survived) playSound("lose");
					placedRef.current = false;

					// autobet books the round; the idle phase places the next one
					if (autoRunning.current && played) {
						const wager = parseFloat(betRef.current || "0");
						auto.settle(survived ? wager * (cashoutMultRef.current - 1) : -wager);
					}
					return setGameStatus("crashed");
				}
				multRef.current = mult;
				setCurrentMultiplier(mult);
				rafRef.current = requestAnimationFrame(loop);
			};
			rafRef.current = requestAnimationFrame(loop);
		}

		return () => {
			clearTimeout(timer);
			if (rafRef.current) cancelAnimationFrame(rafRef.current);
		};
	}, [gameStatus]);

	useEffect(() => {
		if (gameStatus === "running" && betMode === "auto" && !hasCashedOut && hasPlacedBet && autoCashout) {
			if (currentMultiplier >= parseFloat(autoCashout)) handleCashout();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [currentMultiplier, gameStatus, autoCashout, hasCashedOut, betMode, hasPlacedBet]);

	useEffect(() => {
		if (gameStatus === "crashed") {
			const t = setTimeout(() => {
				setGameStatus("idle");
				setHasPlacedBet(false);
			}, 3000);
			return () => clearTimeout(t);
		}
	}, [gameStatus]);

	const locked = gameStatus === "running" || gameStatus === "starting";
	const cashoutMode = gameStatus === "running" && hasPlacedBet && !hasCashedOut;

	const buttonLabel = () => {
		if (gameStatus === "running") {
			if (hasCashedOut) return `Cashed out ${currentMultiplier.toFixed(2)}×`;
			if (!hasPlacedBet) return "Waiting for next round";
			return "Cash out";
		}
		if (hasPlacedBet && gameStatus !== "crashed") return "Bet placed";
		return "Place bet";
	};

	const disabled =
		(gameStatus === "idle" && hasPlacedBet) ||
		gameStatus === "starting" ||
		(gameStatus === "running" && (hasCashedOut || !hasPlacedBet)) ||
		gameStatus === "crashed";

	const phase: CrashPhase =
		gameStatus === "crashed" ? "crashed" : hasCashedOut ? "cashed" : gameStatus === "running" ? "running" : "idle";

	const arenaSub =
		gameStatus === "crashed"
			? "Round over"
			: gameStatus === "running"
			? hasCashedOut
				? `Cashed out @ ${currentMultiplier.toFixed(2)}×`
				: "Cash out any time"
			: gameStatus === "starting"
			? "Starting…"
			: `Starting in ${countdown.toFixed(1)}s`;

	const startAuto = () => {
		auto.start();
		autoRunning.current = true;
		if (gameStatus === "idle" && !placedRef.current) {
			placedRef.current = true;
			setHasPlacedBet(true);
			playSound("bet");
		}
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
		) : (
			<ActionButton
				label={buttonLabel()}
				hint={cashoutMode ? `${currentMultiplier.toFixed(2)}×` : wagerHint(betAmount)}
				tone={gameStatus === "crashed" ? "red" : cashoutMode ? "green" : "gold"}
				onClick={cashoutMode ? handleCashout : handlePlaceBet}
				disabled={disabled}
			/>
		);

	const controls = (
		<div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
			<div className="flex-none p-4 pb-0 lg:p-0">
				<SegTabs value={betMode} onChange={setBetMode} options={["manual", "auto"] as const} />
			</div>
			<div className="flex flex-col gap-3.5 p-4 lg:gap-5 lg:p-5">
				<BetAmountField
					value={betAmount}
					onChange={setBetAmount}
					disabled={locked}
					hint={`Auto out ${parseFloat(autoCashout || "0").toFixed(2)}×`}
				/>

				{/* auto cash-out target — desktop keeps the full field */}
				<div className="hidden lg:block">
					<FieldLabel>Auto cash out at</FieldLabel>
					<div className="flex h-14 items-center rounded-2xl border border-hg-line3 bg-hg-surface2">
						<input
							value={autoCashout}
							onChange={(e) => setAutoCashout(e.target.value)}
							disabled={locked}
							inputMode="decimal"
							className="hg-num min-w-0 flex-1 bg-transparent px-4 font-display text-[20px] font-bold text-[#F4F6F8] outline-none disabled:opacity-50"
						/>
						<span className="px-[18px] font-display text-lg font-bold text-hg-dim">×</span>
					</div>
					<div className="mt-2 flex gap-2">
						{["2.00", "10.00"].map((v) => (
							<button
								key={v}
								onClick={() => setAutoCashout(v)}
								disabled={locked}
								className="hg-btn flex-1 rounded-xl border border-hg-line3 bg-[#1B2027] py-2.5 font-sans text-[13px] font-semibold text-[#9BA2AB]"
							>
								{v}×
							</button>
						))}
					</div>
				</div>

				{betMode === "auto" && <AutoBetPanel auto={auto} />}

				<InfoRow label="Cash out value" value={(parseFloat(betAmount || "0") * currentMultiplier).toFixed(2)} />

				<div className="hidden lg:block">
					<div className="mb-2 h-px bg-hg-line" />
					<PlayersList players={mockPlayers} />
				</div>
			</div>
		</div>
	);

	return (
		<GameShell
			title="Crash"
			note={gameStatus === "running" ? "Round running · cash out any time" : "Place your bet for the next round"}
			historyChips={history}
			arena={<CrashArena multiplier={currentMultiplier} phase={phase} subText={arenaSub} />}
			controls={controls}
			action={action}
			bets={mockBets}
		/>
	);
};

export default Crash;
