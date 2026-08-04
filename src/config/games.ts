/**
 * Wagering token. WMTX is the house token on WMChain (WMC is the chain, not the
 * currency). Note the app currently connects to Sepolia, so the balance chip in
 * the header still reports whatever native symbol the connected chain returns.
 */
export const TOKEN_SYMBOL = "WMTX";

/** Formats a wager for an action-button hint, e.g. "10.00 ETH". */
export const wagerHint = (amount: string) => `${amount} ${TOKEN_SYMBOL}`;

export interface GameMeta {
	slug: string;
	title: string;
	image: string;
	/** short stat line shown on lobby cards */
	meta: string;
}

export const GAMES: GameMeta[] = [
	{
		slug: "crash",
		title: "Crash",
		image:
			"https://res.cloudinary.com/dma1c8i6n/image/upload/v1754055246/20250711_0435_Rocket_s_Rise_simple_compose_01jzvhxecxf5wv1w8ct0345fks_ezq5eq.png",
		meta: "99% · up to 100×",
	},
	{
		slug: "plinko",
		title: "Plinko",
		image:
			"https://res.cloudinary.com/dma1c8i6n/image/upload/v1754055244/20250711_0441_Electric_Plinko_Adventure_simple_compose_01jzvj9t_kiix7d.png",
		meta: "99% · up to 16×",
	},
	{
		slug: "roulette",
		title: "Roulette",
		image:
			"https://res.cloudinary.com/dma1c8i6n/image/upload/v1754055253/20250711_0455_Dynamic_Roulette_Spin_simple_compose_01jzvk2a0af419z5s48sm52dqd_qins71.png",
		meta: "97.3% · single zero",
	},
	{
		slug: "dice",
		title: "Dice",
		image:
			"https://res.cloudinary.com/dma1c8i6n/image/upload/v1754055256/20250711_0436_Dynamic_Dice_Roll_simple_compose_01jzvj0xxpey0b1g9dxj01h7em_zemqds.png",
		meta: "98.5% · 5.88× a face",
	},
	{
		slug: "coin-flip",
		title: "Coin Flip",
		image:
			"https://res.cloudinary.com/dma1c8i6n/image/upload/v1754055244/20250711_0455_Suspenseful_Coinflip_Casino_remix_01jzvk1a6tfdabsantqec6vp1m_af9xug.png",
		meta: "99% · 1.98× a call",
	},
	{
		slug: "mines",
		title: "Mines",
		image:
			"https://res.cloudinary.com/dma1c8i6n/image/upload/v1754055267/20250711_0454_Suspenseful_Mines_Game_Moment_simple_compose_01jz_xts5zy.png",
		meta: "99% · up to 24 gems",
	},
	{
		slug: "chicken-road",
		title: "Chicken Road",
		image: "/assets/chicken-road.png",
		meta: "98% · up to 300×",
	},
];
