import { Link } from "react-router-dom";

const LeftCard = () => {
	return (
		<section
			id="top"
			className="relative mx-4 mt-2 grid min-h-[520px] overflow-hidden rounded-[18px] bg-[#15181D] md:min-h-[560px] md:grid-cols-[minmax(0,1.02fr)_minmax(0,.98fr)]"
		>
			{/* Base gradient */}
			<div className="absolute inset-0 bg-[linear-gradient(120deg,#1A1D22_0%,#101317_55%,#0B0D10_100%)]" />

			{/* Gold zigzag polygon */}
			<svg
				viewBox="0 0 900 560"
				preserveAspectRatio="none"
				className="absolute left-0 top-0 h-full w-[78%] drop-shadow-[8px_0_0_rgba(0,0,0,.25)] md:w-[62%]"
			>
				<polygon
					points="0,0 470,0 512,52 452,104 540,150 448,206 548,262 452,318 560,392 452,452 512,516 470,560 0,560"
					fill="#FFD600"
				/>
			</svg>

			{/* Copy */}
			<div className="relative z-[3] flex flex-col justify-center px-8 py-14 md:px-12 md:py-16">
				<h1 className="font-sans text-[54px] font-extrabold leading-[.98] tracking-[-.03em] text-hg-bg md:text-[76px]">
					HERMES
					<br />
					GAMES
				</h1>
				<p className="mt-6 max-w-[30ch] font-sans text-[17px] font-medium leading-[1.5] text-[#2A2A22] md:text-[19px]">
					Hermes Games is a new kind of onchain casino — fast, fair, and fully
					transparent. Real rewards. Full control. Built for speed, trust, and degen
					fun, all with a touch of divine mischief.
				</p>
				<div className="mt-9 flex gap-3">
					<Link
						to="/app/crash"
						className="flex items-center whitespace-nowrap rounded-full bg-hg-bg px-8 py-4 font-sans text-lg font-extrabold text-white transition-all duration-200 hover:bg-[#1B1F26] hover:scale-[1.03] md:px-10 md:py-5 md:text-xl"
					>
						Play Hermes
					</Link>
					<Link
						to="/app/crash"
						className="grid h-14 w-14 flex-none place-items-center rounded-full bg-hg-bg text-2xl text-white transition-transform duration-200 hover:rotate-45 md:h-16 md:w-16"
					>
						↗
					</Link>
				</div>
			</div>

			{/* Character */}
			<div className="relative z-[2] hidden md:block">
				<img
					src="https://res.cloudinary.com/dma1c8i6n/image/upload/v1753573580/20250710_2048_Modern_Zeus_Illustration_remix_01jztq4y0ce3v9zsawtzz1cet3_2_vy00vz.png"
					alt="Hermes"
					className="pointer-events-none absolute bottom-0 right-6 h-[96%] w-auto max-w-full select-none object-contain"
					draggable={false}
				/>
			</div>
		</section>
	);
};

export default LeftCard;
