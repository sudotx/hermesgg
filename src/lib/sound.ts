/**
 * Tiny Web-Audio sound engine. Every effect is synthesised at runtime, so the
 * app ships no audio assets and makes no network requests for sound.
 */

export type SoundName =
	| "select"
	| "bet"
	| "win"
	| "lose"
	| "cashout"
	| "roll"
	| "flip"
	| "spin"
	| "gem"
	| "mine"
	| "tick"
	| "land";

let ctx: AudioContext | null = null;
let muted = typeof localStorage !== "undefined" && localStorage.getItem("hg-muted") === "1";

export function setMuted(value: boolean) {
	muted = value;
	try {
		localStorage.setItem("hg-muted", value ? "1" : "0");
	} catch {
		/* storage unavailable — keep the in-memory flag */
	}
}

export function isMuted() {
	return muted;
}

function audio(): AudioContext | null {
	if (typeof window === "undefined") return null;
	if (!ctx) {
		const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!Ctor) return null;
		ctx = new Ctor();
	}
	// browsers suspend the context until a gesture; playback follows a click
	if (ctx.state === "suspended") void ctx.resume();
	return ctx;
}

/** One enveloped oscillator. */
function tone(
	freq: number,
	{
		type = "sine",
		start = 0,
		duration = 0.16,
		gain = 0.16,
		sweepTo,
	}: { type?: OscillatorType; start?: number; duration?: number; gain?: number; sweepTo?: number } = {}
) {
	const ac = audio();
	if (!ac) return;
	const t0 = ac.currentTime + start;
	const osc = ac.createOscillator();
	const amp = ac.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, t0);
	if (sweepTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), t0 + duration);
	amp.gain.setValueAtTime(0.0001, t0);
	amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
	amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
	osc.connect(amp).connect(ac.destination);
	osc.start(t0);
	osc.stop(t0 + duration + 0.02);
}

/** Filtered noise burst — used for dice tumbles and mine blasts. */
function noise({
	duration = 0.25,
	gain = 0.14,
	from = 1800,
	to = 400,
}: { duration?: number; gain?: number; from?: number; to?: number } = {}) {
	const ac = audio();
	if (!ac) return;
	const t0 = ac.currentTime;
	const frames = Math.floor(ac.sampleRate * duration);
	const buffer = ac.createBuffer(1, frames, ac.sampleRate);
	const data = buffer.getChannelData(0);
	for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;

	const src = ac.createBufferSource();
	src.buffer = buffer;
	const filter = ac.createBiquadFilter();
	filter.type = "lowpass";
	filter.frequency.setValueAtTime(from, t0);
	filter.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + duration);
	const amp = ac.createGain();
	amp.gain.setValueAtTime(gain, t0);
	amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
	src.connect(filter).connect(amp).connect(ac.destination);
	src.start(t0);
}

export function playSound(name: SoundName) {
	if (muted) return;
	switch (name) {
		case "select":
			tone(880, { type: "square", duration: 0.05, gain: 0.05 });
			break;
		case "tick":
			tone(1200, { type: "square", duration: 0.035, gain: 0.03 });
			break;
		case "bet":
			tone(440, { type: "triangle", duration: 0.1, gain: 0.12 });
			tone(660, { type: "triangle", start: 0.07, duration: 0.12, gain: 0.1 });
			break;
		case "flip":
			tone(400, { type: "sine", duration: 0.5, gain: 0.1, sweepTo: 1300 });
			break;
		case "roll":
			noise({ duration: 0.34, gain: 0.1, from: 2600, to: 500 });
			break;
		case "spin":
			noise({ duration: 1.6, gain: 0.07, from: 1400, to: 260 });
			break;
		case "gem":
			tone(1180, { type: "triangle", duration: 0.14, gain: 0.12 });
			tone(1760, { type: "triangle", start: 0.06, duration: 0.14, gain: 0.08 });
			break;
		case "mine":
			noise({ duration: 0.5, gain: 0.22, from: 900, to: 60 });
			tone(90, { type: "sawtooth", duration: 0.4, gain: 0.16, sweepTo: 40 });
			break;
		case "land":
			tone(520, { type: "square", duration: 0.07, gain: 0.09 });
			break;
		case "cashout":
		case "win":
			tone(660, { type: "triangle", duration: 0.14, gain: 0.14 });
			tone(880, { type: "triangle", start: 0.1, duration: 0.14, gain: 0.13 });
			tone(1320, { type: "triangle", start: 0.2, duration: 0.24, gain: 0.12 });
			break;
		case "lose":
			tone(300, { type: "sawtooth", duration: 0.34, gain: 0.11, sweepTo: 110 });
			break;
	}
}
