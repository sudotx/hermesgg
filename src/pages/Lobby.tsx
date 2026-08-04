import { Link } from "react-router-dom";
import GameNavbar from "../components/GameNavbar";
import { GAMES } from "../config/games";
import { playSound } from "../lib/sound";

const stats = [
	{ value: "48,912", label: "Bets settled", tone: "text-hg-text", desktopOnly: true },
	{ value: "1.24M", label: "Wagered", tone: "text-hg-text", desktopOnly: true },
	{ value: "99.0%", label: "Average return", tone: "text-hg-green", desktopOnly: false },
	{ value: "612", label: "Playing now", tone: "text-hg-text", desktopOnly: false },
];

const Lobby = () => {
	return (
		<div className="flex min-h-full flex-col bg-hg-bg text-hg-text">
			<GameNavbar brand title="Lobby" note={`${GAMES.length} originals. Instant settlement.`} />

			<div className="p-4 lg:mx-auto lg:w-full lg:max-w-[1500px] lg:p-6">
				{/* Stats */}
				<div className="mb-4 grid grid-cols-2 overflow-hidden rounded-[14px] border border-hg-line bg-hg-surface lg:mb-6 lg:grid-cols-4">
					{stats.map((s, i) => (
						<div
							key={s.label}
							className={`${s.desktopOnly ? "hidden lg:block" : ""} border-hg-line px-4 py-3.5 lg:px-6 lg:py-5 ${
								i < stats.length - 1 ? "lg:border-r" : ""
							} ${i === 2 ? "border-r lg:border-r" : ""}`}
						>
							<div className={`hg-num font-display text-[19px] font-bold lg:text-[26px] ${s.tone}`}>{s.value}</div>
							<div className="mt-1.5 font-sans text-[11px] font-medium text-hg-muted lg:text-[13px]">{s.label}</div>
						</div>
					))}
				</div>

				{/* Section head */}
				<div className="mb-3 flex items-baseline justify-between lg:mb-4">
					<span className="font-display text-[17px] font-bold text-hg-text lg:text-[22px]">In-house games</span>
					<span className="font-sans text-xs font-medium text-hg-dim lg:text-[13px]">{GAMES.length} originals</span>
				</div>

				{/* Game grid */}
				<div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
					{GAMES.map((g) => (
						<Link
							key={g.slug}
							to={`/app/${g.slug}`}
							onClick={() => playSound("select")}
							className="group overflow-hidden rounded-[14px] border border-hg-line bg-hg-surface transition-colors hover:border-hg-gold"
						>
							<div className="relative h-[86px] bg-[#0C0E12] lg:h-[150px]">
								<img
									src={g.image}
									alt={g.title}
									className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
								/>
								<div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,13,16,0)_45%,rgba(11,13,16,.7))]" />
							</div>
							<div className="flex items-center justify-between gap-2 px-3 py-2.5 lg:px-4 lg:py-3.5">
								<div className="min-w-0">
									<div className="truncate font-display text-[15px] font-bold text-hg-text lg:text-base">{g.title}</div>
									<div className="hg-num mt-1 truncate font-sans text-[11px] font-medium text-hg-muted lg:text-xs">
										{g.meta}
									</div>
								</div>
								<span className="hidden flex-none rounded-[10px] bg-hg-surface3 px-3 py-2 font-display text-[13px] font-bold text-hg-muted transition-colors group-hover:bg-hg-gold group-hover:text-[#141005] lg:block">
									Play
								</span>
							</div>
						</Link>
					))}
				</div>
			</div>
		</div>
	);
};

export default Lobby;
