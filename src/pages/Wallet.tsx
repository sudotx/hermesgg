import { ConnectButton } from "@rainbow-me/rainbowkit";
import toast from "react-hot-toast";
import { useAccount, useBalance } from "wagmi";
import GameNavbar from "../components/GameNavbar";
import { cn } from "../utils";

const history = [
	{ game: "Crash", detail: "2.31× · 2 min ago", amount: "+32.75", win: true },
	{ game: "Mines", detail: "0.00× · 9 min ago", amount: "-10.00", win: false },
	{ game: "Coin Flip", detail: "1.98× · 14 min ago", amount: "+49.00", win: true },
	{ game: "Plinko", detail: "5.60× · 22 min ago", amount: "+23.00", win: true },
	{ game: "Roulette", detail: "0.00× · 31 min ago", amount: "-15.00", win: false },
];

const Wallet = () => {
	const { address, isConnected } = useAccount();
	const { data } = useBalance({ address });

	const amount = data ? Number(data.formatted) : 0;
	const symbol = data?.symbol ?? "ETH";

	const notLive = (what: string) =>
		toast(`${what} isn't live yet — this build settles bets straight from your wallet.`, {
			icon: "🚧",
			style: { background: "#14171C", color: "#EDEFF1", border: "1px solid #23272F" },
		});

	return (
		<div className="flex min-h-full flex-col bg-hg-bg text-hg-text">
			<GameNavbar title="Wallet" note="Balance, deposits and bet history" />

			<div className="lg:mx-auto lg:w-full lg:max-w-[900px] lg:p-6">
				{/* Balance */}
				<div className="border-b border-hg-line px-4 py-5 lg:rounded-[20px] lg:border lg:bg-hg-surface lg:px-7 lg:py-7">
					<div className="font-sans text-[13px] font-medium text-hg-muted">Available balance</div>

					{isConnected ? (
						<div className="hg-num mt-3 font-display text-[38px] font-bold leading-none text-hg-text">
							{amount.toFixed(amount >= 1 ? 2 : 4)}
							<span className="ml-2.5 font-display text-base font-bold text-hg-gold">{symbol}</span>
						</div>
					) : (
						<div className="mt-3">
							<div className="font-display text-2xl font-bold text-hg-muted">Wallet not connected</div>
							<ConnectButton.Custom>
								{({ openConnectModal, mounted }) => (
									<button
										onClick={openConnectModal}
										disabled={!mounted}
										className="hg-btn hg-btn-gold mt-4 w-full rounded-[13px] px-5 py-4 font-display text-[15px] font-bold lg:w-auto lg:px-8"
									>
										Connect wallet
									</button>
								)}
							</ConnectButton.Custom>
						</div>
					)}

					{isConnected && (
						<>
							<div className="mt-[18px] flex gap-2.5">
								<button
									onClick={() => notLive("Deposit")}
									className="hg-btn hg-btn-gold flex-1 rounded-[13px] py-3.5 font-display text-sm font-bold lg:py-4 lg:text-[15px]"
								>
									Deposit
								</button>
								<button
									onClick={() => notLive("Withdraw")}
									className="hg-btn flex-1 rounded-[13px] border border-hg-line3 bg-[#171B21] py-3.5 font-display text-sm font-bold text-hg-text lg:py-4 lg:text-[15px]"
								>
									Withdraw
								</button>
							</div>

							<div className="mt-4 grid grid-cols-2 overflow-hidden rounded-[13px] border border-hg-line">
								<div className="border-r border-hg-line px-4 py-3">
									<div className="hg-num font-display text-[17px] font-bold text-hg-text">3,120.84</div>
									<div className="mt-1.5 font-sans text-[11px] font-medium text-hg-muted">Wagered this week</div>
								</div>
								<div className="px-4 py-3">
									<div className="hg-num font-display text-[17px] font-bold text-hg-green">+284.12</div>
									<div className="mt-1.5 font-sans text-[11px] font-medium text-hg-muted">Net profit</div>
								</div>
							</div>
						</>
					)}
				</div>

				{/* Bet history */}
				<div className="px-4 pt-4 lg:mt-6 lg:rounded-[20px] lg:border lg:border-hg-line lg:bg-hg-surface lg:px-7 lg:py-6">
					<div className="mb-1.5 flex items-baseline justify-between">
						<span className="font-display text-base font-bold text-hg-text lg:text-lg">Bet history</span>
						<span className="font-sans text-xs font-medium text-hg-dim">All games</span>
					</div>
					{history.map((h, i) => (
						<div
							key={i}
							className={cn(
								"flex items-center justify-between py-3.5",
								i < history.length - 1 && "border-b border-[#1A1E24]"
							)}
						>
							<div>
								<div className="font-sans text-sm font-semibold text-hg-text">{h.game}</div>
								<div className="hg-num mt-1.5 font-sans text-xs font-medium text-hg-dim">{h.detail}</div>
							</div>
							<span
								className={cn("hg-num font-display text-[15px] font-bold", h.win ? "text-hg-green" : "text-hg-muted")}
							>
								{h.amount}
							</span>
						</div>
					))}
					<p className="py-4 text-center font-sans text-xs text-hg-dim">
						Showing sample activity — live history lands with onchain settlement.
					</p>
				</div>
			</div>
		</div>
	);
};

export default Wallet;
