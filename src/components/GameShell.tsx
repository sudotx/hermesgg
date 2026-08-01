import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ArrowRight } from "lucide-react";
import { useAccount } from "wagmi";
import BetsList from "./BetsList";
import GameNavbar from "./GameNavbar";
import { cn } from "../utils";

interface Bet {
	id: number;
	game: string;
	username: string;
	avatar: string;
	bet: string;
	multiplier: string;
	payout: string;
}

/** Previous-round outcome, shown as a chip in the arena's round strip. */
export interface HistoryChip {
	label: string;
	tone?: "mint" | "red" | "neutral";
}

const chipTone = {
	mint: "border-[#26402F] text-hg-green",
	red: "border-[#40272A] text-[#FF6A5C]",
	neutral: "border-hg-line2 text-hg-muted",
} as const;

interface GameShellProps {
	title: string;
	note: string;
	roundId?: string;
	historyChips?: HistoryChip[];
	arena: React.ReactNode;
	controls: React.ReactNode;
	/**
	 * Primary action. On the phone it is pinned to the foot of the panel so it
	 * can never scroll out of reach; desktop keeps it inline in `controls`.
	 */
	action?: React.ReactNode;
	bets: Bet[];
	/** phone-only arena height — each game needs a different amount of room */
	arenaHeight?: string;
}

/** Shown on the phone when no wallet is connected (a dedicated screen in the design). */
function ConnectGate() {
	return (
		<div className="flex flex-1 flex-col gap-4 p-4">
			<div>
				<div className="font-display text-[22px] font-bold leading-tight text-hg-text">Connect a wallet to play</div>
				<p className="mt-2.5 font-sans text-sm font-medium leading-[1.55] text-hg-muted">
					No account, no email, no deposit. Bets settle straight from your wallet, and the
					payout lands in the same transaction.
				</p>
			</div>
			<ConnectButton.Custom>
				{({ openConnectModal, mounted }) => (
					<button
						onClick={openConnectModal}
						disabled={!mounted}
						className="hg-btn hg-btn-gold flex w-full items-center justify-center gap-2.5 rounded-[15px] px-5 py-[19px] font-display text-base font-bold"
					>
						<span>Connect wallet</span>
						<ArrowRight className="h-[18px] w-[18px]" />
					</button>
				)}
			</ConnectButton.Custom>
			<a
				href="https://hermesgames.gitbook.io/hermes-games/"
				target="_blank"
				rel="noopener noreferrer"
				className="rounded-[13px] border border-hg-line3 bg-[#101317] p-4 text-center font-sans text-sm font-semibold text-[#9BA2AB]"
			>
				How Hermes works
			</a>
			<div className="mt-auto border-t border-[#1A1E24] pt-3.5">
				<span className="hg-num flex items-center gap-2 font-sans text-xs font-medium text-[#5D646D]">
					<span className="h-1.5 w-1.5 rounded-full bg-hg-green" />
					Sepolia testnet · 41ms
				</span>
			</div>
		</div>
	);
}

export default function GameShell({
	title,
	note,
	roundId = "03498945",
	historyChips = [],
	arena,
	controls,
	action,
	bets,
	arenaHeight = "h-[280px]",
}: GameShellProps) {
	const { isConnected } = useAccount();

	return (
		<div className="flex h-full flex-col overflow-hidden lg:h-auto lg:min-h-full lg:overflow-visible">
			<GameNavbar title={title} note={note} backTo="/app" />

			<div className="flex min-h-0 flex-1 flex-col-reverse lg:mx-auto lg:w-full lg:max-w-[1500px] lg:flex-row lg:gap-6 lg:p-6">
				{/* Controls — below the arena on the phone, left column on desktop */}
				<section className="flex min-h-0 flex-1 flex-col overflow-hidden lg:h-[600px] lg:w-[392px] lg:flex-none lg:rounded-[22px] lg:border lg:border-hg-line lg:bg-hg-surface">
					{isConnected ? (
						<>
							{controls}
							{/* phone: previous outcomes live at the foot of the panel
							    (desktop shows them in the arena's round strip) */}
							{historyChips.length > 0 && (
								<div className="flex flex-none items-center gap-2.5 border-t border-[#1A1E24] px-4 py-2.5 lg:hidden">
									<span className="flex-none font-sans text-[11px] font-semibold text-hg-dim">Last rounds</span>
									<div className="custom-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto">
										{historyChips.map((c, i) => (
											<span
												key={i}
												className={cn(
													"hg-num flex-none rounded-lg border bg-[#171B21] px-2 py-1 font-sans text-[11px] font-semibold",
													chipTone[c.tone ?? "neutral"]
												)}
											>
												{c.label}
											</span>
										))}
									</div>
								</div>
							)}
							{/* the call to action is pinned so it never scrolls out of reach */}
							{action && (
								<div className="flex-none border-t border-[#1A1E24] px-4 pb-4 pt-3 lg:border-t-0 lg:px-5 lg:pb-5">
									{action}
								</div>
							)}
						</>
					) : (
						<>
							<div className="flex min-h-0 flex-1 flex-col lg:hidden">
								<ConnectGate />
							</div>
							<div className="hidden min-h-0 flex-1 flex-col overflow-hidden lg:flex">{controls}</div>
						</>
					)}
				</section>

				{/* Arena — first thing on screen on the phone */}
				<section
					className={cn(
						"relative flex flex-none flex-col overflow-hidden border-b border-[#1E232A] lg:h-[600px] lg:flex-1 lg:rounded-[20px] lg:border lg:border-hg-line",
						arenaHeight,
						"lg:h-[600px]"
					)}
				>
					{/* desktop round strip */}
					<div className="hidden flex-none items-center justify-between gap-4 border-b border-[#1E232A] bg-hg-surface3 px-[18px] py-3.5 lg:flex">
						<div className="flex items-center gap-2.5">
							<span className="hg-blink h-[7px] w-[7px] rounded-full bg-hg-gold" />
							<span className="hg-num font-sans text-[13px] font-semibold text-hg-muted">Round {roundId}</span>
						</div>
						<div className="flex items-center gap-1.5">
							{historyChips.map((c, i) => (
								<span
									key={i}
									className={cn(
										"hg-num rounded-[9px] border bg-[#171B21] px-2.5 py-1.5 font-sans text-xs font-semibold",
										chipTone[c.tone ?? "neutral"]
									)}
								>
									{c.label}
								</span>
							))}
						</div>
					</div>

					<div className="relative min-h-0 flex-1">{arena}</div>

					{/* phone round pill floats over the arena */}
					<div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex items-center gap-2 lg:hidden">
						<span className="h-1.5 w-1.5 rounded-full bg-hg-green" />
						<span className="hg-num font-sans text-xs font-semibold text-white/85">Round {roundId}</span>
					</div>
				</section>
			</div>

			{/* Live bets — desktop only; the phone keeps the game in one screen */}
			<div className="mx-auto hidden w-full max-w-[1500px] px-6 pb-6 lg:block">
				<BetsList bets={bets} />
			</div>
		</div>
	);
}
