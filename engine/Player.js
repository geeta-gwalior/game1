import { Sound } from '../utils/Sound.js';

export const TILE_SIZE = 48;

export class Player {
    constructor(gridX, gridY) {
        this.x = gridX * TILE_SIZE + TILE_SIZE / 2;
        this.y = gridY * TILE_SIZE + TILE_SIZE / 2;
        this.width = 28;
        this.height = 28;
        this.speed = 3;
        
        // Attributes
        this.maxHealth = 100;
        this.health = 100;
        this.coins = 0;
        this.keys = 0;
        this.fragments = [false, false, false, false, false];
        
        // State
        this.isDead = false;
        this.facing = 'down'; // 'up', 'down', 'left', 'right'
        this.animFrame = 0;
        this.animTimer = 0;
        
        // Checkpoint state
        this.checkpoint = {
            x: this.x,
            y: this.y,
            coins: 0,
            keys: 0
        };

        // Invulnerability frame (after taking damage)
        this.invulnFrames = 0;
    }

    resetToCheckpoint() {
        this.x = this.checkpoint.x;
        this.y = this.checkpoint.y;
        this.health = this.maxHealth;
        this.coins = this.checkpoint.coins;
        this.keys = this.checkpoint.keys;
        this.isDead = false;
        this.invulnFrames = 60; // 1 second invulnerability on respawn
    }

    setCheckpoint(x, y) {
        this.checkpoint = {
            x: x,
            y: y,
            coins: this.coins,
            keys: this.keys
        };
    }

    takeDamage(amount) {
        if (this.invulnFrames > 0 || this.isDead) return false;
        
        this.health -= amount;
        this.invulnFrames = 45; // ~0.75s invulnerability
        Sound.playSfx('hit');

        if (this.health <= 0) {
            this.health = 0;
            this.isDead = true;
            Sound.playSfx('lose');
        }
        return true;
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    // Check collision against walls (#), locked doors (D), and boundaries
    checkCollision(newX, newY, grid) {
        const left = newX - this.width / 2;
        const right = newX + this.width / 2;
        const top = newY - this.height / 2;
        const bottom = newY + this.height / 2;

        // Check map boundaries
        if (left < 0 || top < 0) return true;
        const numRows = grid.length;
        const numCols = grid[0].length;
        if (right > numCols * TILE_SIZE || bottom > numRows * TILE_SIZE) return true;

        // Check overlapping tiles
        const startCol = Math.floor(left / TILE_SIZE);
        const endCol = Math.floor(right / TILE_SIZE);
        const startRow = Math.floor(top / TILE_SIZE);
        const endRow = Math.floor(bottom / TILE_SIZE);

        for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
                const cell = grid[r][c];
                // Wall collision
                if (cell === '#') return true;
                // Locked door collision
                if (cell === 'D') return true;
            }
        }
        return false;
    }

    update(input, grid) {
        if (this.isDead) return;

        if (this.invulnFrames > 0) {
            this.invulnFrames--;
        }

        const move = input.movement;
        let dx = move.x * this.speed;
        let dy = move.y * this.speed;

        // Adjust direction facing
        if (move.x < 0) this.facing = 'left';
        else if (move.x > 0) this.facing = 'right';
        else if (move.y < 0) this.facing = 'up';
        else if (move.y > 0) this.facing = 'down';

        // Check horizontal movement with sliding
        if (dx !== 0) {
            if (!this.checkCollision(this.x + dx, this.y, grid)) {
                this.x += dx;
            } else {
                // Try sliding (smooth navigation around corners)
                const checkOffset = 8;
                if (!this.checkCollision(this.x + dx, this.y - checkOffset, grid)) {
                    this.y -= this.speed / 2;
                } else if (!this.checkCollision(this.x + dx, this.y + checkOffset, grid)) {
                    this.y += this.speed / 2;
                }
            }
        }

        // Check vertical movement with sliding
        if (dy !== 0) {
            if (!this.checkCollision(this.x, this.y + dy, grid)) {
                this.y += dy;
            } else {
                // Try sliding
                const checkOffset = 8;
                if (!this.checkCollision(this.x - checkOffset, this.y + dy, grid)) {
                    this.x -= this.speed / 2;
                } else if (!this.checkCollision(this.x + checkOffset, this.y + dy, grid)) {
                    this.x += this.speed / 2;
                }
            }
        }

        // Animation update
        if (dx !== 0 || dy !== 0) {
            this.animTimer++;
            if (this.animTimer > 10) {
                this.animFrame = (this.animFrame + 1) % 4;
                this.animTimer = 0;
            }
        } else {
            this.animFrame = 0;
        }
    }

    draw(ctx) {
        ctx.save();

        // Flash player if invulnerable
        if (this.invulnFrames > 0 && Math.floor(this.invulnFrames / 4) % 2 === 0) {
            ctx.globalAlpha = 0.3;
        }

        // Draw glowing aura/shadow (Cyberpunk feel)
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 15;
        
        // Draw Nova's cybernetic body
        ctx.fillStyle = '#00ffcc'; // Glowing teal
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();

        // Disable shadow for internal details
        ctx.shadowBlur = 0;

        // Cyber visor/face detail based on facing direction
        ctx.fillStyle = '#ff007f'; // Neon pink visor
        ctx.beginPath();
        let visorX = this.x;
        let visorY = this.y;
        let visorW = 6;
        let visorH = 6;

        switch (this.facing) {
            case 'up':
                visorY -= 8;
                visorW = 12;
                visorH = 3;
                visorX -= 6;
                break;
            case 'down':
                visorY += 2;
                visorW = 12;
                visorH = 4;
                visorX -= 6;
                break;
            case 'left':
                visorX -= 8;
                visorY -= 2;
                visorW = 4;
                visorH = 8;
                break;
            case 'right':
                visorX += 4;
                visorY -= 2;
                visorW = 4;
                visorH = 8;
                break;
        }
        ctx.rect(visorX, visorY, visorW, visorH);
        ctx.fill();

        // Animated antenna pulsing light on Nova's head
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - 10);
        ctx.lineTo(this.x, this.y - 16);
        ctx.stroke();

        const pulseSize = 2 + Math.abs(Math.sin(Date.now() / 150)) * 3;
        ctx.fillStyle = '#00ffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y - 16, pulseSize, 0, Math.PI * 2);
        ctx.fill();

        // Subtle wheel/hover dust effect below Nova
        if (this.animFrame > 0) {
            ctx.fillStyle = 'rgba(0, 255, 204, 0.4)';
            ctx.beginPath();
            ctx.arc(this.x + (Math.random() - 0.5) * 8, this.y + 12, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}
