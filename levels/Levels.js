/**
 * Grid layout maps and configuration metadata for all 5 levels.
 * Legend:
 * '#' - Wall (Solid blocking tile)
 * '.' - Walkable floor
 * 'P' - Player starting position (replaced with '.' during load)
 * 'C' - Coin (+10 coins)
 * 'H' - Health pack (+30 health)
 * 'K' - Key (collectible to open doors)
 * 'D' - Locked door (solid until opened with key)
 * 'F' - Prompt Fragment (level objective)
 * 'X' - Checkpoint (saves player state when touched)
 * 'L' - Librarian Agent NPC
 * 'S' - Scout Agent (initial spawn, follows player)
 * 'G' - Guard Bot (enemy patroller starting point)
 * 'B' - Shadow AI Boss starting point (Level 5 only)
 * 'W' - Switch / Terminal (interactive object for puzzles)
 */
export const Levels = [
    // --- LEVEL 1: AI LABORATORY ---
    {
        name: "AI Laboratory",
        description: "Recover the first prompt fragment and learn the basics of agent navigation.",
        mission: "Find the security key, talk to the Librarian, and unlock the vault containing Fragment 1.",
        grid: [
            "####################",
            "#P...#.......#.....#",
            "#.C..#..L....#..F..#",
            "#....#.......#.###D#",
            "###.########.#.#...#",
            "#...#......#.#.#...#",
            "#.G.#.C.H..#...#.X.#",
            "#...#.K....#####.###",
            "#######.####.......#",
            "#..................#",
            "####################"
        ],
        // Guards patrol path definitions: { startRow, startCol, path: [{r, c}, ...] }
        guards: [
            { r: 6, c: 2, path: [{ r: 6, c: 2 }, { r: 6, c: 4 }, { r: 6, c: 2 }] }
        ],
        puzzles: []
    },
    // --- LEVEL 2: DATA CENTER ---
    {
        name: "Data Center",
        description: "Navigate through the humming mainframe servers and avoid patrolling guard bots.",
        mission: "Avoid the server guard bots, activate the checkpoint, and locate the fragment at the core.",
        grid: [
            "####################",
            "#P...#...C....#...K#",
            "#.##.#.######.###.#",
            "#.#..#.#...G#.#...#",
            "#.#.##.#.##.#.#.###",
            "#.#.G..#..#.#.#.#.F",
            "#.#######.###.#.#D#",
            "#...#...X...#...#.#",
            "###.#.#####.#####.#",
            "#C..#...G.......C.#",
            "####################"
        ],
        guards: [
            { r: 3, c: 12, path: [{ r: 3, c: 12 }, { r: 3, c: 8 }, { r: 3, c: 12 }] },
            { r: 5, c: 4, path: [{ r: 5, c: 4 }, { r: 7, c: 4 }, { r: 5, c: 4 }] },
            { r: 9, c: 8, path: [{ r: 9, c: 8 }, { r: 9, c: 15 }, { r: 9, c: 5 }, { r: 9, c: 8 }] }
        ],
        puzzles: []
    },
    // --- LEVEL 3: PROMPT LIBRARY ---
    {
        name: "Prompt Library",
        description: "The archive containing the core prompt knowledge base. Requires puzzle solving.",
        mission: "Talk to the Librarian for hints. Find the three terminal switches (W) and activate them to open the archives.",
        grid: [
            "####################",
            "#P......#..........#",
            "###.###.#.########.#",
            "#C#.#...#.#......W.#",
            "#.#.#.###.#.######.#",
            "#...#.L...#.#..K...#",
            "#.###.#####.#.######",
            "#X#.........#.#...C#",
            "#.#.#######.D.#.G..#",
            "#W#.......W.#.#....#",
            "####################"
        ],
        guards: [
            { r: 8, c: 17, path: [{ r: 8, c: 17 }, { r: 8, c: 14 }, { r: 8, c: 17 }] }
        ],
        puzzles: [
            { id: "terminals", type: "switch", required: 3, activeCount: 0, positions: [{r: 3, c: 17}, {r: 9, c: 1}, {r: 9, c: 10}], solved: false }
        ]
    },
    // --- LEVEL 4: MCP FACTORY ---
    {
        name: "MCP Factory",
        description: "The Model Context Protocol factory floor. High security with active hazards.",
        mission: "Deactivate laser barriers (W) and dodge bots to retrieve the fourth key and fragment.",
        grid: [
            "####################",
            "#P......#...W....C.#",
            "#######.#.########.#",
            "#C......#.#........#",
            "#.#####.#.#.######.#",
            "#.#...#.#.#.#.K....#",
            "#.#.G.#...#.#.######",
            "#.#...#####.#.#...X#",
            "#.#.#######.D.D.G..#",
            "#W#.........#.######",
            "####################"
        ],
        guards: [
            { r: 6, c: 4, path: [{ r: 6, c: 4 }, { r: 6, c: 2 }, { r: 6, c: 4 }] },
            { r: 8, c: 16, path: [{ r: 8, c: 16 }, { r: 8, c: 13 }, { r: 8, c: 16 }] }
        ],
        puzzles: [
            { id: "factory_switches", type: "switch", required: 2, activeCount: 0, positions: [{r: 1, c: 12}, {r: 9, c: 1}], solved: false }
        ]
    },
    // --- LEVEL 5: SHADOW CORE ---
    {
        name: "Shadow Core",
        description: "The final lair of Shadow AI. The core is unstable and heavily guarded.",
        mission: "Shadow AI is protecting the final fragment. Find the 3 terminal overrides (W) to break its shields, then secure the Lost Prompt!",
        grid: [
            "####################",
            "#P...#.......#....C#",
            "#.##.#########.###.#",
            "#.#....G.......#W..#",
            "#.#.##########.#.###",
            "#...#...B......#.X.#",
            "#.###.####D####.####",
            "#.#...#..F..#......#",
            "#.#.K.#.....#..C...#",
            "#W....#.....#.W....#",
            "####################"
        ],
        guards: [
            { r: 3, c: 7, path: [{ r: 3, c: 7 }, { r: 3, c: 12 }, { r: 3, c: 5 }, { r: 3, c: 7 }] }
        ],
        puzzles: [
            { id: "boss_shields", type: "switch", required: 3, activeCount: 0, positions: [{r: 3, c: 17}, {r: 9, c: 1}, {r: 9, c: 14}], solved: false }
        ]
    }
];
