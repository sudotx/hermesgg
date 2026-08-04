import { ChevronLeft, ChevronRight } from 'lucide-react'; // Using icons for better quality
import { useState, useCallback } from 'react';
import GameCard from './GameCard';
import { GAMES } from '../config/games';

const GamesSection = () => {
	// One catalog for the lobby and the landing carousel, so a new game only has
	// to be added in config/games.ts.
	const [games, setGames] = useState(GAMES);
	const visibleCount = 5;
	const visibleGames = games.slice(0, visibleCount);
	const activeIndex = Math.floor((visibleCount - 1) / 2);

	const handlePrev = useCallback(() => {
		setGames(prevGames => [prevGames[prevGames.length - 1], ...prevGames.slice(0, prevGames.length - 1)]);
	}, []);

	const handleNext = useCallback(() => {
		setGames(prevGames => [...prevGames.slice(1), prevGames[0]]);
	}, []);

	return (
		<div className="w-full py-12 flex items-center justify-center">
			<div className="relative flex items-center justify-center gap-6 w-full max-w-5xl">
				{/* Left Navigation Arrow */}
				<button
					onClick={handlePrev}
					className="absolute left-0 -translate-x-1/2 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-[#2FFF8A] rounded-full flex items-center justify-center shadow-lg hover:bg-[#28e07c] transition-colors z-20"
				>
					<ChevronLeft className="w-8 h-8 text-black" />
				</button>

				{/* Game Cards Container */}
				<div className="flex gap-4 items-center justify-center">
					{visibleGames.map((game, index) => (
						<GameCard
							key={game.slug}
							title={game.title}
							image={game.image}
							slug={game.slug}
							isActive={index === activeIndex}
						/>
					))}
				</div>

				{/* Right Navigation Arrow */}
				<button
					onClick={handleNext}
					className="absolute right-0 translate-x-1/2 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-[#2FFF8A] rounded-full flex items-center justify-center shadow-lg hover:bg-[#28e07c] transition-colors z-20"
				>
					<ChevronRight className="w-8 h-8 text-black" />
				</button>
			</div>
		</div>
	)
}

export default GamesSection;