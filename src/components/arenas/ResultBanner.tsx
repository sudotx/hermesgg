import { TOKEN_SYMBOL } from "../../config/games";
import { cn } from "../../utils";

interface ResultBannerProps {
	show: boolean;
	win: boolean;
	amount: string;
}

/** Shared "YOU WON / NO WIN" flash + banner used by Mines, Plinko, Roulette. */
export default function ResultBanner({ show, win, amount }: ResultBannerProps) {
	if (!show) return null;
	return (
		<div className="pointer-events-none absolute inset-0 z-[7] overflow-hidden">
			<div
				className={cn(
					"hg-flash absolute inset-0",
					win
						? "bg-[radial-gradient(circle_at_50%_46%,rgba(47,255,138,.42),rgba(47,255,138,0)_62%)]"
						: "bg-[radial-gradient(circle_at_50%_46%,rgba(240,69,58,.38),rgba(240,69,58,0)_62%)]"
				)}
			/>
			<div className="hg-bannerpop absolute left-1/2 top-1/2">
				{win ? (
					<div className="flex flex-col items-center gap-2 rounded-[22px] bg-[linear-gradient(180deg,#5BF89A,#12A257)] px-11 py-5 shadow-[0_20px_50px_rgba(0,0,0,.6),0_0_0_4px_rgba(255,255,255,.18),inset_0_2px_0_rgba(255,255,255,.5)]">
						<span className="font-display text-4xl font-bold text-[#053B22]">YOU WON</span>
						<span className="hg-num font-display text-3xl font-bold text-[#053B22]">{amount} {TOKEN_SYMBOL}</span>
					</div>
				) : (
					<div className="flex flex-col items-center gap-2 rounded-[22px] bg-[linear-gradient(180deg,#F0453A,#9A160D)] px-11 py-5 shadow-[0_20px_50px_rgba(0,0,0,.6),0_0_0_4px_rgba(255,255,255,.12),inset_0_2px_0_rgba(255,255,255,.28)]">
						<span className="font-display text-4xl font-bold text-white">NO WIN</span>
						<span className="hg-num font-display text-3xl font-bold text-[#FFEAEA]">{amount} {TOKEN_SYMBOL}</span>
					</div>
				)}
			</div>
		</div>
	);
}
