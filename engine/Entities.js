import { TILE_SIZE } from './Player.js';
import { Sound } from '../utils/Sound.js';

// --- BASE ENTITY CLASS ---
export class Entity {
    constructor(gridX, gridY) {
        this.x = gridX * TILE_SIZE + TILE_SIZE / 2;
        this.y = gridY * TILE_SIZE + TILE_SIZE / 2;
        this.width = 24;
        this.height = 24;
    }

    update() {}
    draw(ctx) {}
}

// --- SCOUT AGENT (HELPER) ---
// Follows player with a slight delay and hovers nearby
export class ScoutAgent extends Entity {
    constructor(gridX, gridY) {
        super(gridX, gridY);
        this.width = 16;
        this.height = 16;
        this.hoverOffset = 0;
        this.pulseTime = 0;
    }

    update(player) {
        // Target position is slightly behind the player
        let targetX = player.x - 24;
        let targetY = player.y - 20;

        if (player.facing === 'left') {
            targetX = player.x + 24;
        } else if (player.facing === 'up') {
            targetY = player.y + 24;
        }

        // Smoothly interpolate (lerp) toward target
        this.x += (targetX - this.x) * 0.08;
        this.y += (targetY - this.y) * 0.08;

        this.pulseTime += 0.05;
        this.hoverOffset = Math.sin(this.pulseTime) * 4;
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffff00'; // Cute yellow helper bot

        // Outer chassis
        ctx.beginPath();
        ctx.arc(this.x, this.y + this.hoverOffset, this.width / 2, 0, Math.PI * 2);
        ctx.fill();

        // Eye lens
        ctx.fillStyle = '#00ffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y + this.hoverOffset, 3, 0, Math.PI * 2);
        ctx.fill();

        // Holographic signal light underneath
        ctx.fillStyle = 'rgba(255, 255, 0, 0.2)';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.hoverOffset);
        ctx.lineTo(this.x - 8, this.y + this.hoverOffset + 14);
        ctx.lineTo(this.x + 8, this.y + this.hoverOffset + 14);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}

// --- LIBRARIAN AGENT (NPC) ---
// Stationary lore provider
export class LibrarianAgent extends Entity {
    constructor(gridX, gridY) {
        super(gridX, gridY);
        this.width = 32;
        this.height = 32;
        this.bobbing = 0;
    }

    update() {
        this.bobbing = Math.sin(Date.now() / 300) * 3;
    }

    draw(ctx, playerInRange) {
        ctx.save();
        ctx.shadowColor = '#9400d3'; // Deep violet hologram
        ctx.shadowBlur = 12;
        
        // Draw hologram base
        ctx.fillStyle = '#4b0082';
        ctx.fillRect(this.x - 16, this.y + 12, 32, 6);

        // Hologram projection columns
        const gradient = ctx.createLinearGradient(this.x, this.y - 20, this.x, this.y + 12);
        gradient.addColorStop(0, 'rgba(148, 0, 211, 0.8)');
        gradient.addColorStop(0.5, 'rgba(186, 85, 211, 0.4)');
        gradient.addColorStop(1, 'rgba(148, 0, 211, 0)');
        ctx.fillStyle = gradient;

        // Wise droid projection shape
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - 12 + this.bobbing);
        ctx.lineTo(this.x - 12, this.y + this.bobbing);
        ctx.lineTo(this.x + 12, this.y + this.bobbing);
        ctx.closePath();
        ctx.fill();

        // Glowing core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y + this.bobbing - 2, 4, 0, Math.PI * 2);
        ctx.fill();

        // If player is in range to talk, show interact prompt
        if (playerInRange) {
            ctx.shadowBlur = 5;
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('[E] TALK', this.x, this.y - 25 + this.bobbing);
        }

        ctx.restore();
    }
}

// --- GUARD BOT (ENEMY) ---
// Patrols a set of waypoints and deals damage
export class GuardBot extends Entity {
    constructor(gridX, gridY, waypoints) {
        super(gridX, gridY);
        this.waypoints = waypoints; // Array of {r, c}
        this.currentWaypointIndex = 0;
        this.speed = 1.2;
        this.detectionRadius = 120; // range at which it chases or alerts
        this.isAlert = false;
        
        // Target coordinates
        this.targetX = WaypointToX(waypoints[0].c);
        this.targetY = WaypointToY(waypoints[0].r);

        this.width = 24;
        this.height = 24;
    }

    update(player, grid) {
        const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
        
        // Chase player if in line of sight and close
        if (distToPlayer < this.detectionRadius && !player.isDead) {
            if (!this.isAlert) {
                this.isAlert = true;
                Sound.playSfx('laser'); // alert sound
            }
            
            // Move toward player
            const angle = Math.atan2(player.y - this.y, player.x - this.x);
            const dx = Math.cos(angle) * (this.speed * 1.3);
            const dy = Math.sin(angle) * (this.speed * 1.3);
            
            // Basic collision sliding for enemy
            if (!this.checkWallCollision(this.x + dx, this.y, grid)) {
                this.x += dx;
            }
            if (!this.checkWallCollision(this.x, this.y + dy, grid)) {
                this.y += dy;
            }

            // Damage player on contact
            if (distToPlayer < 24) {
                player.takeDamage(15);
            }
        } else {
            // Calm patrolling state
            this.isAlert = false;
            
            // Move to current waypoint
            const distToWaypoint = Math.hypot(this.targetX - this.x, this.targetY - this.y);
            if (distToWaypoint < 4) {
                // Next waypoint
                this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
                this.targetX = WaypointToX(this.waypoints[this.currentWaypointIndex].c);
                this.targetY = WaypointToY(this.waypoints[this.currentWaypointIndex].r);
            }

            const angle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
            this.x += Math.cos(angle) * this.speed;
            this.y += Math.sin(angle) * this.speed;

            // Damage player if they walk into patrol
            if (distToPlayer < 24) {
                player.takeDamage(10);
            }
        }
    }

    checkWallCollision(newX, newY, grid) {
        const size = this.width / 2;
        const cellX = Math.floor(newX / TILE_SIZE);
        const cellY = Math.floor(newY / TILE_SIZE);
        
        if (cellY < 0 || cellY >= grid.length || cellX < 0 || cellX >= grid[0].length) return true;
        return grid[cellY][cellX] === '#' || grid[cellY][cellX] === 'D';
    }

    draw(ctx) {
        ctx.save();
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.isAlert ? '#ff003c' : '#ff007f'; // Angry red/pink
        ctx.fillStyle = this.isAlert ? '#ff003c' : '#c0005a';

        // Outer chassis
        ctx.beginPath();
        ctx.rect(this.x - 12, this.y - 12, 24, 24);
        ctx.fill();

        // Scanner visor
        ctx.fillStyle = this.isAlert ? '#ffffff' : '#ff003c';
        ctx.fillRect(this.x - 10, this.y - 6, 20, 4);

        // Hover engines
        ctx.fillStyle = '#555555';
        ctx.fillRect(this.x - 8, this.y + 12, 4, 3);
        ctx.fillRect(this.x + 4, this.y + 12, 4, 3);

        ctx.restore();
    }
}

// --- SHADOW AI (FINAL BOSS) ---
export class ShadowAI extends Entity {
    constructor(gridX, gridY) {
        super(gridX, gridY);
        this.width = 48;
        this.height = 48;
        this.speed = 1.0;
        this.maxHealth = 300;
        this.health = 300;
        
        // Attack variables
        this.shootCooldown = 0;
        this.shieldActive = true;
        this.floatTimer = 0;
        this.projectiles = [];
    }

    update(player, grid) {
        this.floatTimer += 0.05;
        this.y += Math.sin(this.floatTimer) * 0.3; // Floating bobbing

        // Update existing projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.update();
            
            // Check collision with player
            const dist = Math.hypot(player.x - proj.x, player.y - proj.y);
            if (dist < 18) {
                player.takeDamage(20);
                this.projectiles.splice(i, 1);
                continue;
            }

            // Check wall collision
            const cellX = Math.floor(proj.x / TILE_SIZE);
            const cellY = Math.floor(proj.y / TILE_SIZE);
            if (grid[cellY] && grid[cellY][cellX] === '#') {
                this.projectiles.splice(i, 1);
            }
        }

        if (player.isDead) return;

        // Movement pattern: Hover in place or slowly follow player
        const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
        if (distToPlayer > 100) {
            const angle = Math.atan2(player.y - this.y, player.x - this.x);
            this.x += Math.cos(angle) * this.speed;
            this.y += Math.sin(angle) * this.speed;
        }

        // Fire projectiles
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        } else {
            // Shoot a homing energy orb at the player
            this.shootCooldown = 120; // Fires every 2 seconds
            Sound.playSfx('laser');
            this.projectiles.push(new Projectile(this.x, this.y, player));
        }
    }

    takeDamage(amount) {
        if (this.shieldActive) return false; // Invulnerable while shield is active
        this.health -= amount;
        if (this.health < 0) this.health = 0;
        return true;
    }

    draw(ctx) {
        // Draw boss projectiles
        this.projectiles.forEach(p => p.draw(ctx));

        ctx.save();
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.shieldActive ? '#00ffff' : '#ff00ff';

        // Outer Dark Core
        ctx.fillStyle = '#0f051d';
        ctx.strokeStyle = this.shieldActive ? '#00ffff' : '#ff00ff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        
        // Draw a spiky dark polygon
        const numSpikes = 8;
        const outerRad = 24;
        const innerRad = 12;
        const time = Date.now() / 200;
        
        for (let i = 0; i < numSpikes * 2; i++) {
            const angle = (i * Math.PI) / numSpikes + time;
            const r = i % 2 === 0 ? outerRad : innerRad;
            const sx = this.x + Math.cos(angle) * r;
            const sy = this.y + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing red center eye
        ctx.fillStyle = '#ff003c';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 6 + Math.abs(Math.sin(Date.now() / 100)) * 3, 0, Math.PI * 2);
        ctx.fill();

        // Draw protective shield ring if active
        if (this.shieldActive) {
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.4)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 40, 0, Math.PI * 2);
            ctx.stroke();

            // Shield segments rotation
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            const startAngle = Date.now() / 300;
            ctx.arc(this.x, this.y, 40, startAngle, startAngle + Math.PI * 0.4);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(this.x, this.y, 40, startAngle + Math.PI, startAngle + Math.PI * 1.4);
            ctx.stroke();
        }

        // Draw Health Bar
        if (!this.shieldActive && this.health > 0) {
            const barW = 50;
            const barH = 5;
            ctx.fillStyle = '#333333';
            ctx.fillRect(this.x - barW / 2, this.y - 36, barW, barH);
            ctx.fillStyle = '#ff00ff';
            ctx.fillRect(this.x - barW / 2, this.y - 36, barW * (this.health / this.maxHealth), barH);
        }

        ctx.restore();
    }
}

// --- PROJECTILE ---
class Projectile {
    constructor(x, y, player) {
        this.x = x;
        this.y = y;
        this.radius = 6;
        this.speed = 2.5;

        // Calculate direction vector toward player
        const angle = Math.atan2(player.y - y, player.x - x);
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff00ff';
        ctx.fillStyle = '#ff00ff'; // Magenta energy orb
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Helper methods to calculate positions
function WaypointToX(col) {
    return col * TILE_SIZE + TILE_SIZE / 2;
}

function WaypointToY(row) {
    return row * TILE_SIZE + TILE_SIZE / 2;
}
