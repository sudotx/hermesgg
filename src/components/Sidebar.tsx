import {
	Bird,
	Bomb,
	CircleDollarSign,
	Dice5,
	Disc3,
	Gem,
	LayoutGrid,
	PanelLeftClose,
	PanelLeftOpen,
	Rocket,
	Triangle,
	Wallet as WalletIcon,
} from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { cn } from "../utils";

const games = [
	{ name: "Crash", href: "/app/crash", icon: Rocket },
	{ name: "Plinko", href: "/app/plinko", icon: Triangle },
	{ name: "Roulette", href: "/app/roulette", icon: Disc3 },
	{ name: "Dice", href: "/app/dice", icon: Dice5 },
	{ name: "Coin Flip", href: "/app/coin-flip", icon: CircleDollarSign },
	{ name: "Mines", href: "/app/mines", icon: Bomb },
	{ name: "Chicken Road", href: "/app/chicken-road", icon: Bird },
];

const secondary = [
	{ name: "Lobby", href: "/app", icon: LayoutGrid, end: true },
	{ name: "Wallet", href: "/app/wallet", icon: WalletIcon },
	{ name: "Mint & stake", href: "/app/stake", icon: Gem },
];

interface RowProps {
	name: string;
	href: string;
	icon: React.ComponentType<{ className?: string }>;
	expanded: boolean;
	end?: boolean;
}

function Row({ name, href, icon: Icon, expanded, end }: RowProps) {
	return (
		<NavLink
			to={href}
			end={end}
			title={name}
			className={({ isActive }) =>
				cn(
					"hg-row relative flex items-center gap-3 rounded-xl px-3 py-[11px] font-sans text-[15px] font-semibold",
					expanded ? "" : "justify-center",
					isActive ? "text-hg-text" : "text-[#9BA2AB] hover:text-hg-text"
				)
			}
		>
			{({ isActive }) => (
				<>
					{isActive && (
						<span className="absolute inset-0 rounded-xl border-l-[3px] border-hg-gold bg-[#1B1F26]" />
					)}
					<Icon className="relative h-5 w-5 flex-none" />
					{expanded && <span className="relative">{name}</span>}
				</>
			)}
		</NavLink>
	);
}

export default function Sidebar() {
	const [expanded, setExpanded] = useState(true);

	return (
		<aside
			className={cn(
				"hidden md:flex flex-none flex-col bg-[#101317] border-r-2 border-hg-line transition-[width] duration-200",
				expanded ? "w-64" : "w-[76px]"
			)}
		>
			{/* Brand + collapse toggle */}
			<div className="flex h-[72px] items-center justify-between gap-2.5 border-b-2 border-hg-line px-[15px]">
				<div className="flex min-w-0 items-center gap-3">
					<span className="grid h-10 w-10 flex-none place-items-center overflow-hidden rounded-[13px] bg-[linear-gradient(150deg,#FFE24D,#FFB800_58%,#E08600)] shadow-[0_6px_18px_rgba(255,184,0,.32),inset_0_1px_0_rgba(255,255,255,.55)]">
						<img
							src="/assets/hermes-logo.png"
							alt="Hermes"
							className="h-full w-full object-cover"
						/>
					</span>
					{expanded && (
						<div className="flex flex-col gap-1">
							<span className="font-display text-xl font-bold leading-none text-hg-text">
								Hermes
							</span>
							<span className="font-sans text-[9px] font-bold leading-none tracking-[0.22em] text-[#FFB800]">
								GAMES
							</span>
						</div>
					)}
				</div>
				<button
					onClick={() => setExpanded((v) => !v)}
					title={expanded ? "Collapse" : "Expand"}
					className={cn(
						"grid h-[30px] w-[30px] flex-none place-items-center rounded-[10px] border border-hg-line2 bg-[#171B21] text-hg-muted hover:text-hg-text",
						expanded ? "" : "hidden"
					)}
				>
					<PanelLeftClose className="h-4 w-4" />
				</button>
			</div>

			{/* Games */}
			<nav className="flex flex-col gap-0.5 p-2 pt-3">
				{games.map((g) => (
					<Row key={g.name} {...g} expanded={expanded} />
				))}
			</nav>

			<div className="mx-4 my-1.5 h-0.5 bg-hg-line" />

			{/* Lobby / Mint & stake */}
			<nav className="flex flex-col gap-0.5 p-2">
				{secondary.map((g) => (
					<Row key={g.name} {...g} expanded={expanded} />
				))}
			</nav>

			<div className="flex-1" />

			{/* Expand affordance when collapsed */}
			{!expanded && (
				<button
					onClick={() => setExpanded(true)}
					title="Expand"
					className="mx-auto mb-3 grid h-[30px] w-[30px] place-items-center rounded-[10px] border border-hg-line2 bg-[#171B21] text-hg-muted hover:text-hg-text"
				>
					<PanelLeftOpen className="h-4 w-4" />
				</button>
			)}

			{/* Footer */}
			{expanded && (
				<div className="flex flex-col gap-2.5 border-t-2 border-hg-line p-4">
					<a
						href="https://hermesgames.gitbook.io/hermes-games/"
						target="_blank"
						rel="noopener noreferrer"
						className="font-sans text-[13px] text-hg-muted hover:text-hg-text"
					>
						Documentation
					</a>
					<a href="#" className="font-sans text-[13px] text-hg-muted hover:text-hg-text">
						Terms
					</a>
					<div className="hg-num mt-1 flex items-center gap-[7px] font-sans text-xs text-hg-muted">
						<span className="hg-blink block h-1.5 w-1.5 bg-hg-gold" />
						Sepolia · 41ms
					</div>
				</div>
			)}
		</aside>
	);
}
