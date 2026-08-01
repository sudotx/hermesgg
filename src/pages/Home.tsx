import Footer from "../components/Footer";
import LeftCard from "../components/LeftCard";
import NavBar from "../components/NavBar";

import BannerSection from "../components/BannerSection";
import Faqs from "../components/Faqs";
import GamesSection from "../components/GamesSection";

import AboutUs from "../components/AboutUs";
import StakeNFTSection from "../components/StakeNFTSection";

const Home = () => {
	return (
		<div className="min-h-screen overflow-x-hidden bg-hg-bg font-sans text-hg-text">
			<div className="mx-auto w-full max-w-[1600px]">
				<NavBar />

				<LeftCard />

				{/* Inhouse Games Section */}
				<section id="games" className="px-6 pb-10 pt-20 md:px-10">
					<div className="mb-3 text-center">
						<h2 className="font-sans text-3xl font-extrabold tracking-[-.02em] text-white md:text-4xl">
							Inhouse Games
						</h2>
						<p className="mx-auto mt-4 max-w-[52ch] font-sans text-base text-hg-muted">
							A curated selection of original onchain classics built in-house by Hermes
							and played by mortals.
						</p>
					</div>

					<GamesSection />
				</section>

				<BannerSection />

				<div id="about">
					<AboutUs />
				</div>

				<StakeNFTSection />

				<Faqs />

				<Footer />
			</div>
		</div>
	);
};

export default Home;
