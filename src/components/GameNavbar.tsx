import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ChevronLeft, Volume2, VolumeX } from "lucide-react";
import { Link } from "react-router-dom";
import BalancePill from "./BalancePill";
import { useSoundStore } from "../store/sound";
import { playSound } from "../lib/sound";

interface GameNavbarProps {
	title?: string;
	note?: string;
	/** shows a back chevron on the phone layout */
	backTo?: string;
	/** phone layout shows the Hermes lockup instead of a screen title */
	brand?: boolean;
}

const GameNavbar: React.FC<GameNavbarProps> = ({
	title = "Hermes Games",
	note = "Provably fair · onchain settlement",
	backTo,
	brand = false,
}) => {
	const { muted, toggle } = useSoundStore();

	const handleToggleSound = () => {
		toggle();
		if (muted) playSound("select"); // audible confirmation when turning sound back on
	};

	return (
		<header className="flex h-14 flex-none items-center justify-between gap-3 border-b border-hg-line bg-hg-bg px-4 lg:h-[72px] lg:bg-[linear-gradient(180deg,#12161B,#0F1216)] lg:px-7">
			{/* phone: brand lockup, or back + screen title */}
			<div className="flex min-w-0 items-center gap-2.5 lg:hidden">
				{brand ? (
					<>
						<span className="grid h-[34px] w-[34px] flex-none place-items-center overflow-hidden rounded-[11px] bg-[linear-gradient(150deg,#FFE24D,#FFB800_58%,#E08600)] shadow-[0_4px_12px_rgba(255,184,0,.3)]">
							<img src="/assets/hermes-logo.png" alt="Hermes" className="h-full w-full object-cover" />
						</span>
						<span className="flex flex-col gap-[3px]">
							<span className="font-display text-base font-bold leading-none text-hg-text">Hermes</span>
							<span className="font-sans text-[8px] font-bold leading-none tracking-[0.2em] text-[#FFB800]">GAMES</span>
						</span>
					</>
				) : (
					<>
						{backTo && (
							<Link to={backTo} aria-label="Back" className="-ml-1 grid h-8 w-8 flex-none place-items-center text-hg-muted">
								<ChevronLeft className="h-5 w-5" />
							</Link>
						)}
						<span className="truncate font-display text-[19px] font-bold text-hg-text">{title}</span>
					</>
				)}
			</div>

			{/* desktop: title + note */}
			<div className="hidden min-w-0 flex-col gap-1 lg:flex">
				<h1 className="truncate font-display text-[25px] font-bold leading-none text-hg-text">{title}</h1>
				<span className="truncate font-sans text-[13px] font-medium leading-none text-[#7C838C]">{note}</span>
			</div>

			<div className="flex flex-none items-center gap-2.5">
				<button
					onClick={handleToggleSound}
					title={muted ? "Unmute" : "Mute"}
					aria-label={muted ? "Unmute" : "Mute"}
					className="hg-btn grid h-9 w-9 flex-none place-items-center rounded-[11px] border border-hg-line2 bg-hg-surface2 text-hg-muted lg:h-11 lg:w-11 lg:rounded-xl"
				>
					{muted ? (
						<VolumeX className="h-[18px] w-[18px] text-[#7C838C] lg:h-5 lg:w-5" />
					) : (
						<Volume2 className="h-[18px] w-[18px] text-hg-gold lg:h-5 lg:w-5" />
					)}
				</button>
				<BalancePill className="lg:hidden" />
				<div className="hidden lg:block">
					<ConnectButton showBalance={false} accountStatus="full" />
				</div>
			</div>
		</header>
	);
};

export default GameNavbar;
