import type { AutoBet } from "../../hooks/useAutoBet";
import { cn } from "../../utils";

/* ── Autobet settings card ─────────────────────────────────────────────── */
export function AutoBetPanel({ auto }: { auto: AutoBet }) {
	const field =
		"hg-num min-w-0 flex-1 bg-transparent px-3 font-display text-[15px] font-bold outline-none disabled:opacity-50 lg:px-3.5 lg:text-base";

	return (
		<div className="flex flex-col gap-3 rounded-[14px] border border-hg-line bg-hg-surface3 p-3.5 lg:gap-3.5 lg:p-4">
			<div className="flex items-center justify-between gap-2">
				<span className="flex items-center gap-2 font-sans text-[13px] font-bold tracking-[0.02em] text-[#C6CDD6]">
					<span className="h-[5px] w-[5px] rounded-full bg-hg-gold" />
					AUTOBET SETTINGS
				</span>
				{auto.running && (
					<span
						className={cn(
							"hg-num font-sans text-xs font-bold",
							auto.net > 0 ? "text-hg-green" : auto.net < 0 ? "text-[#FF6A5C]" : "text-hg-muted"
						)}
					>
						{auto.net > 0 ? "+" : ""}
						{auto.net.toFixed(2)}
					</span>
				)}
			</div>

			<div>
				<div className="mb-1.5 font-sans text-xs font-semibold text-hg-muted lg:text-[13px]">Number of bets</div>
				<div className="flex h-12 items-center rounded-[14px] border border-hg-line3 bg-hg-surface2">
					<input
						value={auto.count}
						onChange={(e) => auto.setCount(e.target.value)}
						disabled={auto.running}
						inputMode="numeric"
						placeholder="∞"
						className={cn(field, "text-[#F4F6F8]")}
					/>
					<span className="px-3.5 font-sans text-[13px] font-semibold text-hg-dim">bets</span>
				</div>
			</div>

			<div className="flex gap-2.5">
				<div className="min-w-0 flex-1">
					<div className="mb-1.5 font-sans text-xs font-semibold text-hg-muted lg:text-[13px]">Stop on profit</div>
					<div className="flex h-12 items-center rounded-[14px] border border-hg-line3 bg-hg-surface2">
						<input
							value={auto.stopProfit}
							onChange={(e) => auto.setStopProfit(e.target.value)}
							disabled={auto.running}
							inputMode="decimal"
							placeholder="—"
							className={cn(field, "text-hg-green")}
						/>
					</div>
				</div>
				<div className="min-w-0 flex-1">
					<div className="mb-1.5 font-sans text-xs font-semibold text-hg-muted lg:text-[13px]">Stop on loss</div>
					<div className="flex h-12 items-center rounded-[14px] border border-hg-line3 bg-hg-surface2">
						<input
							value={auto.stopLoss}
							onChange={(e) => auto.setStopLoss(e.target.value)}
							disabled={auto.running}
							inputMode="decimal"
							placeholder="—"
							className={cn(field, "text-[#FF6A5C]")}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}

/* ── Manual / Auto segmented control ───────────────────────────────────── */
export function SegTabs<T extends string>({
	value,
	onChange,
	options,
}: {
	value: T;
	onChange?: (v: T) => void;
	options: readonly T[];
}) {
	return (
		<div className="flex gap-1.5 rounded-[13px] bg-hg-surface3 p-1.5 lg:rounded-none lg:border-b lg:border-hg-line lg:p-2">
			{options.map((opt) => (
				<button
					key={opt}
					onClick={() => onChange?.(opt)}
					className={cn(
						"hg-seg relative flex-1 rounded-[10px] py-[11px] text-center font-display text-[13px] font-bold capitalize lg:rounded-xl lg:py-3.5 lg:text-[15px]",
						value === opt ? "text-hg-text" : "text-[#7A828C]"
					)}
				>
					{value === opt && (
						<span className="absolute inset-0 rounded-[10px] bg-[#232A33] shadow-[inset_0_1px_0_rgba(255,255,255,.06)] lg:rounded-xl" />
					)}
					<span className="relative">{opt}</span>
				</button>
			))}
		</div>
	);
}

/* ── Bet amount field ──────────────────────────────────────────────────── */
export function BetAmountField({
	value,
	onChange,
	disabled,
	hint,
	presets = ["10", "25", "50", "100"],
}: {
	value: string;
	onChange: (v: string) => void;
	disabled?: boolean;
	hint?: string;
	presets?: string[];
}) {
	const num = parseFloat(value || "0") || 0;
	return (
		<div>
			<div className="mb-2 flex items-baseline justify-between">
				<span className="font-sans text-xs font-semibold text-hg-muted lg:text-[13px]">Bet amount</span>
				{hint && <span className="hg-num font-sans text-xs text-[#5D646D]">{hint}</span>}
			</div>
			<div className="flex h-[52px] items-center rounded-[13px] border border-hg-line3 bg-hg-surface2 lg:h-[58px] lg:rounded-2xl">
				<span className="mx-3 h-[18px] w-[18px] flex-none rounded-full bg-[radial-gradient(circle_at_34%_30%,#FFE98A,#E8A400_62%,#8A6000)] shadow-[inset_0_0_0_2px_rgba(255,255,255,.25)] lg:mx-3.5 lg:h-[22px] lg:w-[22px]" />
				<input
					value={value}
					onChange={(e) => onChange(e.target.value)}
					disabled={disabled}
					inputMode="decimal"
					className="hg-num min-w-0 flex-1 bg-transparent font-display text-lg font-bold text-[#F4F6F8] outline-none disabled:opacity-50 lg:text-[22px]"
				/>
				<div className="flex gap-1.5 p-1.5 lg:p-2">
					<button
						onClick={() => onChange((num / 2).toFixed(2))}
						disabled={disabled}
						className="hg-btn rounded-[9px] border border-[#2E353F] bg-[#1B2027] px-[11px] py-[9px] font-sans text-xs font-semibold text-[#B7BEC7] lg:rounded-[10px] lg:px-3 lg:py-2.5 lg:text-[13px]"
					>
						½
					</button>
					<button
						onClick={() => onChange((num * 2).toFixed(2))}
						disabled={disabled}
						className="hg-btn hidden rounded-[9px] border border-[#2E353F] bg-[#1B2027] px-[11px] py-[9px] font-sans text-xs font-semibold text-[#B7BEC7] sm:block lg:rounded-[10px] lg:px-3 lg:py-2.5 lg:text-[13px]"
					>
						2×
					</button>
					<button
						onClick={() => onChange("1000.00")}
						disabled={disabled}
						className="hg-btn rounded-[9px] border border-[#2E353F] bg-[#1B2027] px-[11px] py-[9px] font-sans text-xs font-bold text-hg-gold lg:rounded-[10px] lg:px-3 lg:py-2.5 lg:text-[13px]"
					>
						Max
					</button>
				</div>
			</div>
			{/* preset chips — desktop only, the phone layout keeps the panel short */}
			<div className="mt-2.5 hidden gap-2 lg:flex">
				{presets.map((p) => (
					<button
						key={p}
						onClick={() => onChange(parseFloat(p).toFixed(2))}
						disabled={disabled}
						className="hg-btn flex-1 rounded-xl border border-hg-line3 bg-[#1B2027] py-3 font-sans text-sm font-semibold text-[#9BA2AB]"
					>
						{p}
					</button>
				))}
			</div>
		</div>
	);
}

/* ── Label / value strip (payout, cash-out value…) ─────────────────────── */
export function InfoRow({
	label,
	value,
	tone = "green",
}: {
	label: string;
	value: string;
	tone?: "green" | "plain";
}) {
	return (
		<div className="flex items-center justify-between rounded-[13px] border border-hg-line2 bg-hg-surface3 px-4 py-3.5 lg:rounded-2xl lg:py-4">
			<span className="font-sans text-xs font-semibold text-hg-muted lg:text-[13px]">{label}</span>
			<span
				className={cn(
					"hg-num font-display text-lg font-bold lg:text-xl",
					tone === "green" ? "text-hg-green" : "text-hg-text"
				)}
			>
				{value}
			</span>
		</div>
	);
}

/* ── Primary 3D action button ──────────────────────────────────────────── */
export function ActionButton({
	label,
	hint,
	tone = "gold",
	onClick,
	disabled,
}: {
	label: string;
	hint?: string;
	tone?: "gold" | "green" | "red";
	onClick?: () => void;
	disabled?: boolean;
}) {
	return (
		<button
			onClick={onClick}
			disabled={disabled}
			className={cn(
				"hg-btn flex w-full items-center justify-between rounded-[15px] px-5 py-[19px] text-left font-display text-[17px] font-bold lg:rounded-2xl lg:py-5 lg:text-xl",
				tone === "green" ? "hg-btn-green" : tone === "red" ? "hg-btn-red" : "hg-btn-gold"
			)}
		>
			<span>{label}</span>
			{hint && <span className="hg-num font-sans text-[13px] font-semibold opacity-70 lg:text-[15px]">{hint}</span>}
		</button>
	);
}

/* ── Field label ───────────────────────────────────────────────────────── */
export function FieldLabel({ children }: { children: React.ReactNode }) {
	return <div className="mb-2 font-sans text-xs font-semibold text-hg-muted lg:mb-2.5 lg:text-[13px]">{children}</div>;
}
