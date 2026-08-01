import { ConnectButton } from "@rainbow-me/rainbowkit";
import { cn } from "../utils";

interface ConnectWalletProps {
	className?: string;
	label?: string;
}

/**
 * On-brand "Connect Wallet" pill built on RainbowKit's ConnectButton.Custom so
 * the underlying wagmi / RainbowKit wallet infrastructure is fully preserved —
 * only the visuals match the Hermes redesign.
 */
export default function ConnectWallet({ className, label = "Connect Wallet" }: ConnectWalletProps) {
	return (
		<ConnectButton.Custom>
			{({ account, chain, openAccountModal, openChainModal, openConnectModal, authenticationStatus, mounted }) => {
				const ready = mounted && authenticationStatus !== "loading";
				const connected =
					ready && account && chain && (!authenticationStatus || authenticationStatus === "authenticated");

				const base = cn(
					"flex items-center gap-2.5 rounded-full font-sans font-bold transition-all duration-200 hover:scale-[1.04]",
					className
				);

				return (
					<div
						{...(!ready && { "aria-hidden": true, style: { opacity: 0, pointerEvents: "none", userSelect: "none" } })}
					>
						{(() => {
							if (!connected) {
								return (
									<button
										onClick={openConnectModal}
										type="button"
										className={cn(base, "bg-hg-green px-[22px] py-[11px] text-[15px] text-hg-bg hover:bg-[#28E07C]")}
									>
										<span className="block h-2 w-2 rounded-full bg-hg-bg" />
										{label}
									</button>
								);
							}

							if (chain.unsupported) {
								return (
									<button
										onClick={openChainModal}
										type="button"
										className={cn(base, "hg-btn-red px-[22px] py-[11px] text-[15px]")}
									>
										Wrong network
									</button>
								);
							}

							return (
								<div className="flex items-center gap-2">
									<button
										onClick={openChainModal}
										type="button"
										className="hidden items-center gap-2 rounded-full border border-hg-line2 bg-hg-surface2 px-3.5 py-2.5 font-sans text-sm font-semibold text-hg-text sm:flex"
									>
										{chain.hasIcon && chain.iconUrl && (
											<img alt={chain.name ?? "Chain"} src={chain.iconUrl} className="h-4 w-4 rounded-full" />
										)}
										{chain.name}
									</button>
									<button
										onClick={openAccountModal}
										type="button"
										className={cn(base, "bg-hg-green px-4 py-[11px] text-[15px] text-hg-bg hover:bg-[#28E07C]")}
									>
										<span className="block h-2 w-2 rounded-full bg-hg-bg" />
										{account.displayName}
									</button>
								</div>
							);
						})()}
					</div>
				);
			}}
		</ConnectButton.Custom>
	);
}
