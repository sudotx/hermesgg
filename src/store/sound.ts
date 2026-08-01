import { create } from "zustand";
import { isMuted, setMuted } from "../lib/sound";

interface SoundState {
	muted: boolean;
	toggle: () => void;
}

/** Global mute flag, mirrored into the sound engine and localStorage. */
export const useSoundStore = create<SoundState>((set, get) => ({
	muted: isMuted(),
	toggle: () => {
		const next = !get().muted;
		setMuted(next);
		set({ muted: next });
	},
}));
