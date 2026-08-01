import { Link } from "react-router-dom";
import ConnectWallet from "./ConnectWallet";

const NavBar = () => {
	return (
		<nav className="mx-auto flex max-w-[1600px] items-center justify-between gap-8 px-6 py-[18px] md:px-10">
			{/* Logo */}
			<Link to="/" className="flex items-center gap-3">
				<span className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-hg-gold">
					<img
						src="/assets/hermes-head.png"
						alt="Hermes"
						className="h-[34px] w-[34px] object-contain"
					/>
				</span>
			</Link>

			{/* Right side */}
			<div className="flex items-center gap-6 md:gap-8">
				<ul className="hidden list-none items-center gap-8 p-0 md:flex">
					<li>
						<a href="#about" className="font-sans text-[15px] font-bold text-hg-gold transition-colors hover:text-hg-gold-hover">
							About Us
						</a>
					</li>
					<li>
						<a href="#games" className="font-sans text-[15px] font-medium text-hg-text transition-colors hover:text-hg-green">
							Inhouse Games
						</a>
					</li>
					<li>
						<a
							href="https://hermesgames.gitbook.io/hermes-games/"
							target="_blank"
							rel="noopener noreferrer"
							className="font-sans text-[15px] font-medium text-hg-text transition-colors hover:text-hg-green"
						>
							Documentation
						</a>
					</li>
					<li>
						<a
							href="https://medium.com/@hermesonwmc"
							target="_blank"
							rel="noopener noreferrer"
							className="font-sans text-[15px] font-medium text-hg-text transition-colors hover:text-hg-green"
						>
							Medium
						</a>
					</li>
				</ul>
				<ConnectWallet />
			</div>
		</nav>
	);
};

export default NavBar;
