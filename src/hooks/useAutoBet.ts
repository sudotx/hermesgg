import { useRef, useState } from "react";

/**
 * Shared autobet driver. A game calls `start()` to begin a run and then
 * `settle(profit)` once each round resolves; the return value says whether
 * another round should fire. Stop conditions mirror the App design's
 * "AUTOBET SETTINGS" card: bet count, stop-on-profit and stop-on-loss.
 */
export function useAutoBet() {
	const [running, setRunning] = useState(false);
	const [count, setCount] = useState("10");
	const [stopProfit, setStopProfit] = useState("");
	const [stopLoss, setStopLoss] = useState("");
	/** running profit for the current session, shown in the panel */
	const [net, setNet] = useState(0);

	const remaining = useRef(0);
	const netRef = useRef(0);

	const start = () => {
		const n = parseInt(count || "0", 10);
		remaining.current = Number.isFinite(n) && n > 0 ? n : Infinity;
		netRef.current = 0;
		setNet(0);
		setRunning(true);
	};

	const stop = () => {
		remaining.current = 0;
		setRunning(false);
	};

	/** Record a settled round. Returns true when another round should run. */
	const settle = (profit: number) => {
		netRef.current += profit;
		remaining.current -= 1;
		setNet(netRef.current);

		const profitTarget = parseFloat(stopProfit || "");
		const lossTarget = parseFloat(stopLoss || "");
		const hitProfit = !Number.isNaN(profitTarget) && profitTarget > 0 && netRef.current >= profitTarget;
		const hitLoss = !Number.isNaN(lossTarget) && lossTarget > 0 && -netRef.current >= lossTarget;

		const more = remaining.current > 0 && !hitProfit && !hitLoss;
		if (!more) {
			remaining.current = 0;
			setRunning(false);
		}
		return more;
	};

	return {
		running,
		net,
		start,
		stop,
		settle,
		count,
		setCount,
		stopProfit,
		setStopProfit,
		stopLoss,
		setStopLoss,
	};
}

export type AutoBet = ReturnType<typeof useAutoBet>;
