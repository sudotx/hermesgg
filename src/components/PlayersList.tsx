
import React from "react";
import { cn } from "../utils/cn";

interface Player {
  id: number;
  username: string;
  avatar: string;
  multiplier: string;
  bet: string;
}

interface PlayersListProps {
  players: Player[];
}

const PlayersList: React.FC<PlayersListProps> = ({ players }) => {
  return (
    <div className="flex-1 mt-6">
      <div className="flex justify-between items-end mb-4 px-1">
        <h3 className="font-display text-lg font-bold tracking-tight text-hg-text">{players.length} players</h3>
        <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-hg-muted"><span className="hg-blink h-1.5 w-1.5 rounded-full bg-hg-green" />Live</span>
      </div>
      
      <div className="space-y-1">
        {players.map((player) => (
          <div
            key={player.id}
            className="group flex items-center justify-between p-2.5 rounded-lg hover:bg-[#252A36]/60 transition-colors border border-transparent hover:border-gray-800/50"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-black/30 rounded-full flex items-center justify-center text-xs overflow-hidden border border-gray-800 shadow-sm relative group-hover:border-gray-600 transition-colors">
                {/* Random avatar bg colors for variety since it's mock data */}
                <div className={cn(
                  "absolute inset-0 opacity-20",
                  player.id % 3 === 0 ? "bg-purple-500" : player.id % 2 === 0 ? "bg-blue-500" : "bg-red-500"
                )}></div>
                <span className="opacity-80 drop-shadow-md z-10">{player.avatar || "👤"}</span>
              </div>
              <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{player.username}</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="hg-num text-sm font-semibold text-hg-muted transition-colors group-hover:text-hg-text">{player.multiplier}</span>
              <div className="flex min-w-[70px] items-center justify-end space-x-1.5">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full">
                  <div className="h-2.5 w-2.5 rounded-full bg-[radial-gradient(circle_at_34%_30%,#FFE98A,#E8A400_62%,#8A6000)]"></div>
                </div>
                <span className="hg-num text-sm font-medium tracking-tight text-hg-text">{player.bet}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlayersList;
