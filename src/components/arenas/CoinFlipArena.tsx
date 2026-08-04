interface CoinFlipArenaProps {
	/** cumulative rotation in degrees; even multiples of 360 land on heads, +180 lands on tails */
	rotation: number;
	/** how long the coin takes to reach `rotation` — 0 snaps without animating */
	spinMs: number;
	faceText: string;
	subText: string;
}

const faceBase: React.CSSProperties = {
	position: "absolute",
	inset: 0,
	borderRadius: "50%",
	display: "grid",
	placeItems: "center",
	backfaceVisibility: "hidden",
	boxShadow: "inset 0 0 0 7px rgba(0,0,0,.1),0 18px 34px rgba(0,0,0,.5)",
};

export default function CoinFlipArena({ rotation, spinMs, faceText, subText }: CoinFlipArenaProps) {
	return (
		<div className="absolute inset-0 grid place-items-center">
			{/* Table + felt mat */}
			<div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_42%,#123A2E,#0C2A22_45%,#08130F_100%)]" />
			<div className="absolute inset-6 rounded-[26px] border-2 border-hg-gold/30 bg-[radial-gradient(110%_80%_at_50%_40%,#1B5C43,#0E3A2C_70%)] shadow-[inset_0_0_60px_rgba(0,0,0,.55),inset_0_0_0_2px_rgba(255,214,0,.14)] md:inset-9" />

			<div className="relative flex flex-col items-center gap-5 lg:gap-10">
				<div
					className="hg-bob grid h-[132px] w-[132px] place-items-center sm:h-[170px] sm:w-[170px] lg:h-[210px] lg:w-[210px]"
					style={{ perspective: 1000 }}
				>
					<div
						className="relative h-[126px] w-[126px] sm:h-[160px] sm:w-[160px] lg:h-[200px] lg:w-[200px]"
						style={{
							transformStyle: "preserve-3d",
							transform: `rotateX(${rotation}deg)`,
							transition: spinMs ? `transform ${spinMs}ms cubic-bezier(.2,.7,.2,1)` : "none",
						}}
					>
						{/* Heads */}
						<div style={{ ...faceBase, background: "radial-gradient(circle at 34% 28%,#FFEA9A,#E8A400 60%,#8A5F00)" }}>
							<img src="/assets/hermes-head.png" alt="Heads" className="h-[84px] w-[84px] object-contain drop-shadow sm:h-[110px] sm:w-[110px] lg:h-[132px] lg:w-[132px]" />
							<div className="absolute inset-[13px] rounded-full border-[3px] border-[rgba(122,84,0,.45)]" />
						</div>
						{/* Tails */}
						<div style={{ ...faceBase, background: "radial-gradient(circle at 34% 28%,#F4F7FA,#AEB7C1 58%,#5B626B)", transform: "rotateX(180deg)" }}>
							<svg width="110" height="110" viewBox="-60 -60 120 120">
								<circle r="46" fill="none" stroke="#7E868F" strokeWidth="3" />
								<path d="M-30 24 0-34 30 24z" fill="none" stroke="#4A5058" strokeWidth="8" strokeLinejoin="round" />
								<path d="M-17 24h34" stroke="#4A5058" strokeWidth="8" strokeLinecap="round" />
							</svg>
						</div>
					</div>
				</div>
				<div className="relative text-center">
					<div className="hg-num font-display text-2xl font-bold text-hg-text md:text-3xl">{faceText}</div>
					<div className="mt-2 font-sans text-sm font-medium text-[#9FB3AC]">{subText}</div>
				</div>
			</div>
		</div>
	);
}
