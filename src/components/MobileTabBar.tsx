import { NavLink } from "react-router-dom";
import { cn } from "../utils";

const items = [
	{
		name: "Games",
		href: "/app",
		end: true,
		icon: (
			<>
				<rect x="2.5" y="2.5" width="6" height="6" rx="1.5" />
				<rect x="11.5" y="2.5" width="6" height="6" rx="1.5" />
				<rect x="2.5" y="11.5" width="6" height="6" rx="1.5" />
				<rect x="11.5" y="11.5" width="6" height="6" rx="1.5" />
			</>
		),
	},
	{
		name: "Wallet",
		href: "/app/wallet",
		icon: (
			<>
				<path d="M2.5 6h15v11h-15z" />
				<path d="M2.5 6 13 3v3" />
			</>
		),
	},
	{
		name: "Mint",
		href: "/app/stake",
		icon: <path d="M10 2.5 17 7v6l-7 4.5L3 13V7z" />,
	},
];

/** Phone navigation — mirrors the three-tab bar in the Mobile design. */
export default function MobileTabBar() {
	return (
		<nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-hg-line bg-[#101317] pb-[max(env(safe-area-inset-bottom),12px)] lg:hidden">
			{items.map(({ name, href, end, icon }) => (
				<NavLink
					key={name}
					to={href}
					end={end}
					className={({ isActive }) =>
						cn("relative flex-1 px-1 pb-[11px] pt-[13px] text-center", isActive ? "text-hg-gold" : "text-hg-dim")
					}
				>
					{({ isActive }) => (
						<>
							{isActive && <span className="absolute inset-x-[20%] top-0 h-[3px] rounded-b bg-hg-gold" />}
							<svg
								width="22"
								height="22"
								viewBox="0 0 20 20"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.7"
								className="mx-auto"
							>
								{icon}
							</svg>
							<div
								className={cn(
									"mt-[7px] text-[11px] leading-none",
									isActive ? "font-display font-bold" : "font-sans font-semibold"
								)}
							>
								{name}
							</div>
						</>
					)}
				</NavLink>
			))}
		</nav>
	);
}
