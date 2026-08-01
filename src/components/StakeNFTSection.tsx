import { Link } from "react-router-dom";

const StakeNFTSection = () => {
	return (
		<div className="w-full bg-[#10151A] px-4 py-10">
			<div className="mx-auto grid w-full max-w-6xl gap-8 md:grid-cols-2">
				{/* NFT Market */}
				<div className="relative min-h-[360px] overflow-hidden rounded-3xl bg-[#3B3486] p-8 md:p-11">
					<div className="relative z-[2] max-w-[62%] md:max-w-[56%]">
						<h3 className="font-sans text-[32px] font-extrabold leading-[1.05] text-white/90 md:text-[38px]">
							NFT
							<br />
							Market
						</h3>
						<p className="mt-5 font-sans text-[15px] leading-[1.55] text-[#D5D2F0] md:text-base">
							Own a piece of the house. Each Hermes NFT is a stake in the platform that
							streams you a share of every game's revenue, onchain and automatic.
						</p>
						<Link
							to="/app/stake"
							className="mt-7 inline-block rounded-full bg-[#D9C97B] px-8 py-3.5 font-sans text-[15px] font-extrabold text-[#3B3486] transition hover:brightness-105"
						>
							Go Over
						</Link>
					</div>
					<img
						src="https://res.cloudinary.com/dma1c8i6n/image/upload/v1754088065/20250713_1709_Futuristic_Heroic_Robot_remix_01k021tryxfbeskdahqrbyhr9s-Photoroom_2_czmnpn.png"
						alt="NFT Hero"
						className="pointer-events-none absolute -right-8 bottom-0 z-[1] h-full w-auto max-w-[62%] select-none object-contain"
						draggable={false}
					/>
				</div>

				{/* Stake Hermes Tokens */}
				<div className="relative min-h-[360px] overflow-hidden rounded-3xl bg-[#FFE94A] p-8 md:p-11">
					<div className="relative z-[2] max-w-[62%] md:max-w-[52%]">
						<h3 className="font-sans text-[32px] font-extrabold leading-[1.05] text-hg-bg md:text-[38px]">
							Stake Hermes
							<br />
							Tokens
						</h3>
						<p className="mt-5 font-sans text-[15px] leading-[1.55] text-[#3A3410] md:text-base">
							Stake $HERMES and earn a share of the house edge, paid out as rounds settle.
						</p>
						<Link
							to="/app/stake"
							className="mt-7 inline-block rounded-full bg-hg-bg px-8 py-3.5 font-sans text-[15px] font-extrabold text-[#FFE94A] transition hover:brightness-125"
						>
							Join Now
						</Link>
					</div>
					<img
						src="https://res.cloudinary.com/dma1c8i6n/image/upload/v1754088070/20250714_1655_Modern_Digital_Illustration_remix_01k04kd0mpermrzxdqprvfbgkz_3_mazm1n.png"
						alt="Hermes King"
						className="pointer-events-none absolute -right-2 bottom-0 z-[1] h-[96%] w-auto max-w-[52%] select-none object-contain"
						draggable={false}
					/>
				</div>
			</div>
		</div>
	);
};

export default StakeNFTSection;
