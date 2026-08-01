import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useBalance } from "wagmi";
import { cn } from "../utils";

/**
 * Compact balance chip used in the mobile header. Reads the real on-chain
 * balance through wagmi; falls back to a gold "Connect" pill when there is no
 * wallet connected (RainbowKit still owns the connect flow).
 */
export default function BalancePill({ className }: { className?: string }) {
	const { address, isConnected } = useAccount();
	const { data } = useBalance({ address });

	if (!isConnected) {
		return (
			<ConnectButton.Custom>
				{({ openConnectModal, mounted }) => (
					<button
						onClick={openConnectModal}
						disabled={!mounted}
						className={cn(
							"hg-btn hg-btn-gold rounded-[11px] px-[15px] py-[11px] font-display text-[13px] font-bold",
							className
						)}
					>
						Connect
					</button>
				)}
			</ConnectButton.Custom>
		);
	}

	const amount = data ? Number(data.formatted) : 0;
	const shown = amount >= 1000 ? amount.toFixed(0) : amount.toFixed(amount >= 1 ? 2 : 4);

	return (
		<ConnectButton.Custom>
			{({ openAccountModal }) => (
				<button
					onClick={openAccountModal}
					className={cn(
						"flex items-center gap-2 rounded-[11px] border border-hg-line2 bg-hg-surface2 px-[13px] py-[9px]",
						className
					)}
				>
					<span className="hg-num font-display text-sm font-bold text-hg-text">{shown}</span>
					<span className="font-sans text-[10px] font-semibold text-hg-gold">{data?.symbol ?? "ETH"}</span>
				</button>
			)}
		</ConnectButton.Custom>
	);
}
