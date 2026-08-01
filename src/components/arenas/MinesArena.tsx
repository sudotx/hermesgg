import ResultBanner from "./ResultBanner";

export type TileState = "hidden" | "gem" | "mine";

interface MinesArenaProps {
	tiles: TileState[];
	onTileClick: (idx: number) => void;
	hits: number;
	minesLeft: number;
	mult: string;
	note: string;
	result: { show: boolean; win: boolean; amount: string };
}

export default function MinesArena({ tiles, onTileClick, hits, minesLeft, mult, note, result }: MinesArenaProps) {
	return (
		<div className="absolute inset-0 grid place-items-center overflow-hidden">
			<div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_42%,#2A1530,#170B1D_55%,#0A060E_100%)]" />

			<ResultBanner {...result} />

			<div className="relative flex flex-col items-center gap-2 lg:gap-5">
				<div className="grid grid-cols-5 gap-2 rounded-[18px] border-2 border-hg-gold/[.16] bg-[rgba(10,7,14,.5)] p-2 shadow-[inset_0_0_50px_rgba(0,0,0,.5)] lg:gap-[11px] lg:rounded-[22px] lg:p-[22px]">
					{tiles.map((t, i) => (
						<button
							key={i}
							onClick={() => onTileClick(i)}
							className="relative grid h-10 w-10 place-items-center rounded-[10px] border border-[#2A313B] bg-[#1C2027] shadow-[inset_3px_3px_0_rgba(255,255,255,.05),inset_-3px_-3px_0_rgba(0,0,0,.42)] sm:h-[52px] sm:w-[52px] lg:h-[72px] lg:w-[72px] lg:rounded-[13px]"
						>
							<svg width="26" height="26" viewBox="0 0 40 40">
								<path d="M20 5 33 20 20 35 7 20z" fill="none" stroke="#2E353F" strokeWidth="2" />
							</svg>
							{t === "gem" && (
								<div className="absolute inset-0 grid place-items-center rounded-[13px] bg-[#12B45C]" style={{ animation: "hg-pop .28s ease-out" }}>
									<svg width="42" height="42" viewBox="0 0 40 40">
										<path d="M20 4 34 15 20 36 6 15Z" fill="#0A2E1C" />
										<path d="M20 4 34 15H20Z" fill="#5CF0A8" />
										<path d="M20 4 6 15h14Z" fill="#2FD98C" />
										<path d="M20 36 34 15H20Z" fill="#0E3F27" />
										<path d="M20 36 6 15h14Z" fill="#145235" />
									</svg>
								</div>
							)}
							{t === "mine" && (
								<div className="absolute inset-0 grid place-items-center rounded-[13px] bg-[#D92B1F]" style={{ animation: "hg-pop .28s ease-out" }}>
									<svg width="40" height="40" viewBox="0 0 40 40" stroke="#4A0703" strokeWidth="3.4" fill="none" strokeLinecap="round">
										<path d="M20 5v-2M20 35v2M5 20H3M35 20h2M9 9 7.5 7.5M31 31l1.5 1.5M31 9l1.5-1.5M9 31l-1.5 1.5" />
										<circle cx="20" cy="20" r="10" fill="#180302" stroke="none" />
										<circle cx="16.5" cy="16.5" r="3.2" fill="rgba(255,255,255,.32)" stroke="none" />
									</svg>
								</div>
							)}
						</button>
					))}
				</div>

				{/* Stats */}
				<div className="flex items-stretch overflow-hidden rounded-[12px] border border-hg-line bg-hg-surface lg:rounded-[14px]">
					<div className="border-r border-hg-line px-3 py-1.5 lg:px-[22px] lg:py-3">
						<div className="hg-num font-display text-base font-bold text-hg-green lg:text-[22px]">{hits}</div>
						<div className="mt-1 font-sans text-[10px] text-hg-muted lg:mt-1.5 lg:text-xs">Gems found</div>
					</div>
					<div className="border-r border-hg-line px-3 py-1.5 lg:px-[22px] lg:py-3">
						<div className="hg-num font-display text-base font-bold text-[#FF6A5C] lg:text-[22px]">{minesLeft}</div>
						<div className="mt-1 font-sans text-[10px] text-hg-muted lg:mt-1.5 lg:text-xs">Mines hidden</div>
					</div>
					<div className="px-3 py-1.5 lg:px-[22px] lg:py-3">
						<div className="hg-num font-display text-base font-bold text-hg-text lg:text-[22px]">{mult}</div>
						<div className="mt-1 font-sans text-[10px] text-hg-muted lg:mt-1.5 lg:text-xs">{note}</div>
					</div>
				</div>
			</div>
		</div>
	);
}
