/**
 * Web Audio API synthesizer for retro chiptune sound effects and music.
 */
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.musicEnabled = true;
        this.soundEnabled = true;
        this.musicInterval = null;
        this.currentMusicNode = null;
        this.tempo = 130; // BPM
        this.beatLength = 60 / this.tempo / 2; // Eighth note duration
    }

    init() {
        if (this.ctx) return;
        // AudioContext initialization on first user interaction
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
            this.ctx = new AudioContextClass();
        }
    }

    setSoundEnabled(enabled) {
        this.soundEnabled = enabled;
    }

    setMusicEnabled(enabled) {
        this.musicEnabled = enabled;
        if (!enabled) {
            this.stopMusic();
        } else if (this.ctx && !this.musicInterval) {
            this.startMusic();
        }
    }

    // Play synthesized sound effects
    playSfx(type) {
        if (!this.soundEnabled) return;
        this.init();
        if (!this.ctx) return;

        // Resume AudioContext if suspended (browser security)
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        const now = this.ctx.currentTime;

        switch (type) {
            case 'coin': {
                // Short retro double chime
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'square';
                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.frequency.setValueAtTime(587.33, now); // D5
                osc.frequency.setValueAtTime(880, now + 0.08); // A5

                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

                osc.start(now);
                osc.stop(now + 0.25);
                break;
            }
            case 'key': {
                // High alert chime
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.frequency.setValueAtTime(659.25, now); // E5
                osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.15); // E6

                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

                osc.start(now);
                osc.stop(now + 0.2);
                break;
            }
            case 'unlock': {
                // Door unlocking - mechanical slide
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.frequency.setValueAtTime(220, now); // A3
                osc.frequency.linearRampToValueAtTime(440, now + 0.15);
                osc.frequency.linearRampToValueAtTime(110, now + 0.3);

                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

                osc.start(now);
                osc.stop(now + 0.35);
                break;
            }
            case 'hit': {
                // Retro explosion / hit noise
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.frequency.setValueAtTime(150, now);
                osc.frequency.exponentialRampToValueAtTime(20, now + 0.2);

                gain.gain.setValueAtTime(0.15, now);
                gain.gain.linearRampToValueAtTime(0.001, now + 0.25);

                osc.start(now);
                osc.stop(now + 0.25);
                break;
            }
            case 'checkpoint': {
                // Rising chord
                const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);

                    osc.frequency.setValueAtTime(freq, now + idx * 0.05);
                    gain.gain.setValueAtTime(0.08, now + idx * 0.05);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);

                    osc.start(now + idx * 0.05);
                    osc.stop(now + idx * 0.05 + 0.25);
                });
                break;
            }
            case 'laser': {
                // Descending zapping sound
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.frequency.setValueAtTime(880, now);
                osc.frequency.exponentialRampToValueAtTime(110, now + 0.15);

                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

                osc.start(now);
                osc.stop(now + 0.15);
                break;
            }
            case 'win': {
                // Upbeat win arpeggio
                const scale = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C major
                scale.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'square';
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);

                    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                    gain.gain.setValueAtTime(0.08, now + idx * 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);

                    osc.start(now + idx * 0.08);
                    osc.stop(now + idx * 0.08 + 0.3);
                });
                break;
            }
            case 'lose': {
                // Sad descending gameover chord
                const scale = [440, 415.30, 392, 349.23]; // A4, G#4, G4, F4
                scale.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);

                    osc.frequency.setValueAtTime(freq, now + idx * 0.15);
                    gain.gain.setValueAtTime(0.08, now + idx * 0.15);
                    gain.gain.linearRampToValueAtTime(0.001, now + idx * 0.15 + 0.4);

                    osc.start(now + idx * 0.15);
                    osc.stop(now + idx * 0.15 + 0.4);
                });
                break;
            }
            case 'fragment': {
                // Spacey epic glow sound
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                
                osc1.type = 'triangle';
                osc2.type = 'sine';
                
                osc1.connect(gain);
                osc2.connect(gain);
                gain.connect(this.ctx.destination);

                osc1.frequency.setValueAtTime(440, now);
                osc1.frequency.exponentialRampToValueAtTime(880, now + 0.5);

                osc2.frequency.setValueAtTime(444, now);
                osc2.frequency.exponentialRampToValueAtTime(888, now + 0.5);

                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

                osc1.start(now);
                osc2.start(now);
                osc1.stop(now + 0.6);
                osc2.stop(now + 0.6);
                break;
            }
        }
    }

    // Play procedural chiptune background music
    startMusic() {
        this.init();
        if (!this.ctx || !this.musicEnabled || this.musicInterval) return;

        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        let step = 0;
        // A simple minor-pentatonic baseline/synth loop
        // Notes in A minor / C major: A2(110Hz), C3(130.81Hz), D3(146.83Hz), E3(164.81Hz), G3(196Hz), A3(220Hz)
        const bassPattern = [
            110.00, 110.00, 130.81, 146.83,
            164.81, 164.81, 196.00, 220.00,
            146.83, 146.83, 164.81, 196.00,
            130.81, 110.00, 146.83, 164.81
        ];

        const melodyPattern = [
            220.00, 0,      261.63, 293.66,
            329.63, 0,      392.00, 440.00,
            293.66, 329.63, 392.00, 0,
            261.63, 220.00, 329.63, 0
        ];

        this.musicInterval = setInterval(() => {
            if (!this.musicEnabled) return;
            const now = this.ctx.currentTime;

            // Bass note trigger (every beat)
            const bassFreq = bassPattern[step % bassPattern.length];
            if (bassFreq > 0) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(bassFreq, now);
                osc.connect(gain);
                gain.connect(this.ctx.destination);

                gain.gain.setValueAtTime(0.04, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + this.beatLength * 0.9);

                osc.start(now);
                osc.stop(now + this.beatLength * 0.9);
            }

            // Lead melody (occasionally triggered)
            if (step % 2 === 0) {
                const melFreq = melodyPattern[Math.floor(step / 2) % melodyPattern.length];
                if (melFreq > 0 && Math.random() > 0.3) {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(melFreq, now);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);

                    gain.gain.setValueAtTime(0.015, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + this.beatLength * 1.5);

                    osc.start(now);
                    osc.stop(now + this.beatLength * 1.5);
                }
            }

            step++;
        }, this.beatLength * 1000);
    }

    stopMusic() {
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
    }
}

export const Sound = new SoundEngine();
