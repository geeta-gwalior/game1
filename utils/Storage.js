/**
 * Storage Utility for saving and loading game progress.
 */
export const Storage = {
    KEY: 'agent_heist_save_data',

    getDefaults() {
        return {
            level: 1,
            coins: 0,
            fragments: [false, false, false, false, false], // Level 1-5 fragments
            checkpoint: null, // { x, y }
            settings: {
                sound: true,
                music: true
            }
        };
    },

    load() {
        try {
            const data = localStorage.getItem(this.KEY);
            if (data) {
                const parsed = JSON.parse(data);
                // Merge defaults to handle schema changes gracefully
                return { ...this.getDefaults(), ...parsed };
            }
        } catch (e) {
            console.error('Failed to load game save data:', e);
        }
        return this.getDefaults();
    },

    save(data) {
        try {
            const current = this.load();
            const updated = { ...current, ...data };
            localStorage.setItem(this.KEY, JSON.stringify(updated));
            return true;
        } catch (e) {
            console.error('Failed to save game data:', e);
            return false;
        }
    },

    reset() {
        try {
            localStorage.setItem(this.KEY, JSON.stringify(this.getDefaults()));
            return true;
        } catch (e) {
            console.error('Failed to reset game save data:', e);
            return false;
        }
    }
};
