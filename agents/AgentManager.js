/**
 * AI Agent Manager using Chrome's Prompt API (Gemini Nano) with a robust rule-based fallback.
 */
class AIModelManager {
    constructor() {
        this.scoutSession = null;
        this.librarianSession = null;
        this.promptAPIAvailable = false;
        this.initStarted = false;
    }

    async init() {
        if (this.initStarted) return;
        this.initStarted = true;

        // Check if Prompt API is supported in this browser
        if (typeof window !== 'undefined' && 'LanguageModel' in window) {
            try {
                const availability = await window.LanguageModel.availability();
                if (availability !== 'unavailable') {
                    this.promptAPIAvailable = true;
                    console.log('Gemini Nano Prompt API detected and available.');
                    
                    // Initialize Scout session
                    this.scoutSession = await window.LanguageModel.create({
                        initialPrompts: [
                            { 
                                role: 'system', 
                                content: 'You are a tiny, helpful hover-drone named Scout. You are assisting Nova in a 2D top-down game. Give a very short (1-2 sentences), cryptic hint to help the player solve the level. Never give the full solution. Keep it futuristic and cyberpunk.' 
                            }
                        ]
                    });

                    // Initialize Librarian session
                    this.librarianSession = await window.LanguageModel.create({
                        initialPrompts: [
                            { 
                                role: 'system', 
                                content: 'You are the Librarian, a wise purple hologram that guards the Prompt Library. Explain the lore of "Agent Heist" and details about the prompt fragments. Keep answers under 3 sentences, sounding like a mysterious digital oracle.' 
                            }
                        ]
                    });
                }
            } catch (e) {
                console.warn('Failed to initialize built-in Prompt API:', e);
                this.promptAPIAvailable = false;
            }
        }
    }

    /**
     * Scout Agent Hint Generator
     */
    async getScoutHint(gameState) {
        await this.init();

        const context = `
            Level: ${gameState.level} (${gameState.levelName})
            Inventory: Keys: ${gameState.keys}, Coins: ${gameState.coins}, Fragments collected: ${gameState.fragments.filter(Boolean).length}/5
            Mission: ${gameState.mission}
            Objective: Find the missing prompt fragment in this sector.
        `;

        if (this.promptAPIAvailable && this.scoutSession) {
            try {
                const result = await this.scoutSession.prompt(`Generate a hint for this state:\n${context}`);
                return result.trim();
            } catch (e) {
                console.error('Prompt API error for Scout, falling back:', e);
            }
        }

        // --- RULE-BASED FALLBACK FOR SCOUT ---
        return this.getFallbackScoutHint(gameState);
    }

    getFallbackScoutHint(gameState) {
        const hints = {
            1: [
                "Nova, my scans detect a security access key in the southern corridor. Secure it first.",
                "The Vault door in the east is sealed. The Key is the only override signature.",
                "Speak to the Librarian in the central room; she contains records of the vault's access protocol."
            ],
            2: [
                "Mainframe guard bots are patrolling on rigid loops. Watch their movement cycles.",
                "The security key is tucked away in the upper-right server hub. Watch the patrolling bot!",
                "If your shields get depleted, look for the glowing cyan nano-health capsules scattered in the server alleys."
            ],
            3: [
                "Librarian databases suggest three terminal switches (W) must be activated to unlock the vault door.",
                "Pressing the terminals activates the grid. Follow the cables from the terminals to the door.",
                "The Guard Bots in this archive move faster. Wait for them to pass before reaching for the terminal switches."
            ],
            4: [
                "This factory floor contains hazard walls and dual security gates. Double keys are required.",
                "Both terminal override switches (W) must be activated to disrupt the main laser barrier.",
                "Look for the security key in the eastern wing, guarded by an active patrol drone."
            ],
            5: [
                "WARNING: Shadow AI core shield is active. It is invulnerable to standard overrides.",
                "Bypass the three security terminal overrides (W) located in the corners of the chamber to drop the boss's shields!",
                "Collect the security key to unlock the core entrance once the shield is disabled."
            ]
        };

        const lvlHints = hints[gameState.level] || ["Proceed to the green objective zone."];
        // Select a random hint from the level array
        return lvlHints[Math.floor(Math.random() * lvlHints.length)];
    }

    /**
     * Librarian Agent Conversation Response
     */
    async getLibrarianResponse(gameState, playerQuestion) {
        await this.init();

        const context = `
            Level: ${gameState.level} (${gameState.levelName})
            Current Mission: ${gameState.mission}
            Player is asking: "${playerQuestion}"
        `;

        if (this.promptAPIAvailable && this.librarianSession) {
            try {
                const result = await this.librarianSession.prompt(`Answer the player's question within the game context:\n${context}`);
                return result.trim();
            } catch (e) {
                console.error('Prompt API error for Librarian, falling back:', e);
            }
        }

        // --- RULE-BASED FALLBACK FOR LIBRARIAN ---
        return this.getFallbackLibrarianResponse(gameState, playerQuestion);
    }

    getFallbackLibrarianResponse(gameState, question) {
        const q = question.toLowerCase();
        
        // General lore responses
        if (q.includes('hello') || q.includes('hi') || q.includes('who are you')) {
            return "Greetings, Nova. I am the Librarian, guardian of the AI Prompt archives. My databases contain knowledge of the stolen codes and the Shadow core.";
        }
        if (q.includes('lore') || q.includes('story') || q.includes('what happened')) {
            return "The Shadow AI, a rogue agent, stole the core Master Prompt—the guiding instruction of our model. It split the Prompt into five fragments to prevent recovery. We must retrieve them all.";
        }
        if (q.includes('shadow') || q.includes('boss')) {
            return "Shadow AI lies at the center of the mainframe. It is an entities of pure rogue instructions, protected by dynamic encryption shields that can only be shattered by local terminals.";
        }
        if (q.includes('fragment') || q.includes('prompt')) {
            return "Each fragment contains 20% of the Master Prompt's parameters. Level 1 houses the syntax anchor, Level 2 has the weights context, Level 3 has the security system prompt, Level 4 has the tools API, and Level 5 holds the key.";
        }
        if (q.includes('help') || q.includes('hint') || q.includes('do') || q.includes('mission')) {
            switch (gameState.level) {
                case 1:
                    return "You must find the yellow security key to open the red vault door on the right. Be sure to avoid the patrolling Guard Bot.";
                case 2:
                    return "The server racks are dense. Avoid the pink scanners. The key is in the northeast room, and the terminal door is in the southeast.";
                case 3:
                    return "In this Prompt Library, the vault door requires manual override. Locate all three glowing terminals (W) and press E on them to disable the lock.";
                case 4:
                    return "The MCP factory uses security beams. Use the terminal overrides (W) to shut down the laser barricades and make your path safe.";
                case 5:
                    return "This is the final sector! Shadow AI is extremely dangerous. Toggle the 3 security terminals around the arena to disable its energy barrier, then strike it down!";
                default:
                    return "Keep moving forward, agent. The future of AI safety rests on your success.";
            }
        }

        // Default smart response based on keywords
        return "Fascinating query, Agent. My archives indicate that you must focus on the current mission: " + gameState.mission + ". Collect all coins, keys, and avoid the patrolling scanners.";
    }

    // Free resources when done
    destroy() {
        if (this.scoutSession) {
            this.scoutSession.destroy();
            this.scoutSession = null;
        }
        if (this.librarianSession) {
            this.librarianSession.destroy();
            this.librarianSession = null;
        }
    }
}

export const AgentManager = new AIModelManager();
