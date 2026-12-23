const NOTES = [146.83, 174.61, 220, 196, 164.81, 146.83, 130.81, 164.81];

/** A quiet, original generative instrumental created only after a user gesture. */
export class AmbientAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private phrase = 0;

  async start() {
    if (!this.context) this.createGraph();
    if (!this.context || !this.master) return;

    await this.context.resume();
    this.master.gain.setTargetAtTime(0.16, this.context.currentTime, 0.35);
    this.schedulePhrase();
    if (!this.timer) {
      this.timer = setInterval(() => this.schedulePhrase(), 12000);
    }
  }

  stop() {
    if (!this.context || !this.master) return;
    this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.18);
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  dispose() {
    this.stop();
    void this.context?.close();
    this.context = null;
    this.master = null;
  }

  private createGraph() {
    const AudioContextClass = window.AudioContext;
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = 0;

    const filter = this.context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1800;

    const limiter = this.context.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.ratio.value = 8;

    this.master.connect(filter);
    filter.connect(limiter);
    limiter.connect(this.context.destination);
  }

  private schedulePhrase() {
    if (!this.context || !this.master || document.hidden) return;
    const start = this.context.currentTime + 0.08;

    NOTES.forEach((frequency, index) => {
      const when = start + index * 1.35;
      const octave = this.phrase % 2 === 0 ? 1 : 0.5;
      this.pluck(frequency * octave, when, 2.8, 0.11);
      if (index % 2 === 0) this.pluck(frequency * 2, when + 0.04, 1.8, 0.025);
    });

    this.pluck(73.42, start, 10.5, 0.045);
    this.phrase += 1;
  }

  private pluck(frequency: number, when: number, duration: number, volume: number) {
    if (!this.context || !this.master) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, when);
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(volume, when + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.1);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }
}
