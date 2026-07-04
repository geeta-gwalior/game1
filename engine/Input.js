/**
 * Input Manager for listening to keyboard inputs.
 */
class InputManager {
    constructor() {
        this.keys = {};
        this.actionTriggered = {};
        
        // Listeners for key presses
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = true;
            this.keys[e.key] = true; // Support original case (like Escape, Enter, ArrowUp)
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = false;
            this.keys[e.key] = false;
            this.actionTriggered[key] = false;
            this.actionTriggered[e.key] = false;
        });

        // Add blur listener to reset inputs when window loses focus
        window.addEventListener('blur', () => {
            this.keys = {};
            this.actionTriggered = {};
        });
    }

    isPressed(key) {
        return !!this.keys[key.toLowerCase()] || !!this.keys[key];
    }

    // Returns true only ONCE per key press
    justPressed(key) {
        const k = key.toLowerCase();
        if (this.isPressed(k)) {
            if (!this.actionTriggered[k]) {
                this.actionTriggered[k] = true;
                return true;
            }
        } else {
            this.actionTriggered[k] = false;
        }
        return false;
    }

    get movement() {
        let x = 0;
        let y = 0;

        if (this.isPressed('w') || this.isPressed('ArrowUp')) y = -1;
        if (this.isPressed('s') || this.isPressed('ArrowDown')) y = 1;
        if (this.isPressed('a') || this.isPressed('ArrowLeft')) x = -1;
        if (this.isPressed('d') || this.isPressed('ArrowRight')) x = 1;

        return { x, y };
    }
}

export const Input = new InputManager();
