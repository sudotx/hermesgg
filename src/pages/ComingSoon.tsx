import { ArrowLeft, Bell } from "lucide-react";
import { Link } from "react-router-dom";
import GameNavbar from "../components/GameNavbar";

const ComingSoon = () => {
	return (
		<div className="flex min-h-full flex-col bg-hg-bg text-hg-text">
			<GameNavbar title="Mint & Stake" note="Own a share of the house" />

			<div className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-16">
				{/* Ambient glow */}
				<div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-hg-gold/10 blur-[120px]" />

				<div className="relative flex max-w-xl flex-col items-center text-center">
					{/* Hermes coin */}
					<div className="relative grid h-[150px] w-[150px] place-items-center rounded-full bg-[radial-gradient(circle_at_34%_28%,#FFEA9A,#E8A400_60%,#8A5F00)] shadow-[inset_0_0_0_6px_rgba(0,0,0,.1),0_16px_30px_rgba(0,0,0,.5)]">
						<img
							src="/assets/hermes-head.png"
							alt="Hermes"
							className="h-28 w-28 object-contain drop-shadow"
						/>
						<div className="absolute inset-[10px] rounded-full border-[3px] border-[rgba(122,84,0,.45)]" />
					</div>

					<span className="mt-9 inline-flex items-center gap-2 rounded-full border border-hg-line2 bg-hg-surface2 px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-hg-gold">
						<span className="hg-blink h-1.5 w-1.5 rounded-full bg-hg-gold" />
						Coming Soon
					</span>

					<h1 className="mt-6 font-display text-4xl font-bold leading-tight text-hg-text md:text-5xl">
						Founder Pass &amp; $HERMES staking
					</h1>

					<p className="mt-5 max-w-md font-sans text-[15px] leading-relaxed text-hg-muted">
						Soon you'll be able to mint the Hermes Founder Pass and stake $HERMES to
						earn a share of the house edge, streamed onchain as rounds settle. We're
						putting the finishing touches on it — check back shortly.
					</p>

					<div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
						<button
							disabled
							className="hg-btn hg-btn-gold flex items-center gap-2 rounded-2xl px-8 py-4 font-display text-lg font-bold"
						>
							<Bell className="h-5 w-5" />
							Notify me
						</button>
						<Link
							to="/app/crash"
							className="flex items-center gap-2 rounded-2xl border border-hg-line2 bg-hg-surface2 px-8 py-4 font-display text-lg font-semibold text-hg-text transition-colors hover:bg-hg-surface"
						>
							<ArrowLeft className="h-5 w-5" />
							Back to games
						</Link>
					</div>

					{/* Teaser stats */}
					<div className="mt-12 grid w-full max-w-md grid-cols-3 overflow-hidden rounded-2xl border border-hg-line bg-hg-surface">
						{[
							{ v: "50%", l: "House edge to holders" },
							{ v: "1,000", l: "Total passes" },
							{ v: "∞", l: "Divine mischief" },
						].map((s, i) => (
							<div
								key={s.l}
								className={i < 2 ? "border-r border-hg-line px-4 py-5" : "px-4 py-5"}
							>
								<div className="hg-num font-display text-2xl font-bold text-hg-gold">
									{s.v}
								</div>
								<div className="mt-1.5 font-sans text-[11px] leading-tight text-hg-muted">
									{s.l}
								</div>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
};

export default ComingSoon;
