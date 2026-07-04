# 🕵️‍♂️ Agent Heist: The Lost Prompt

A retro 2D top-down cyberpunk adventure game built with vanilla HTML5 Canvas, custom CSS, and Vanilla JavaScript. Guide **Nova** through multiple secure sectors to retrieve five encrypted fragments of the **Master Prompt** stolen by the rogue **Shadow AI**.

---

## 🚀 Key Features

*   **HTML5 Canvas Game Engine:** Grid-based movement, entity collision detection, custom particle effects, and screen shake.
*   **Dynamic AI Agents (Chrome Prompt API):**
    *   **Scout Drone:** Offers real-time, context-aware cryptic hints to help navigate the level.
    *   **Librarian Hologram:** A mysterious digital oracle in the mainframe archives you can converse with to decrypt lore and understand objectives.
    *   **Rule-based Fallback:** Works seamlessly even if Chrome's Gemini Nano (`LanguageModel` API) is not enabled in the browser.
*   **Mainframe Entities:**
    *   **Guard Bots:** Patrolling drones with rigid loop routes that damage Nova upon contact.
    *   **Shadow AI (Final Boss):** Protected by a dynamic encryption shield that requires manual terminal overrides.
*   **Interactive Mainframe Grid:**
    *   **Locked Doors & Keys:** Collect access keys to bypass locked sectors.
    *   **Switches & Terminals:** Activate override terminals (W) to unlock gates and drop boss shields.
    *   **Health Capsules & Credits:** Replenish system integrity (HP) and collect data credits (Coins).
*   **Mainframe Audio & Memory Save:**
    *   Synthesizer SFX and chiptune background music.
    *   Automatic checkpoints and state-saving to browser LocalStorage.

---

## 🛠️ Technology Stack

*   **Frontend Logic:** Vanilla JavaScript (ES Modules)
*   **Graphics:** HTML5 Canvas API (rendered with scanline CRT filter effects)
*   **Styling:** Custom Vanilla CSS (Modern CSS Grid, CSS Variables, Glowing Neon elements, Glassmorphism panels)
*   **LLM Integration:** Built-in Gemini Nano (`window.LanguageModel`) with local semantic rule-based fallback.

---

## 📋 Installation & Running Locally

Ensure you have Node.js installed to run the local development server.

### 1. Start the Local Server
From the root directory:
```bash
npm run dev
```

This starts a local static server on port 3000:
[http://localhost:3000](http://localhost:3000)

### 2. Access the Quiz App
A companion developer quiz PWA is also available under `/quiz-app`:
[http://localhost:3000/quiz-app/](http://localhost:3000/quiz-app/)

---

## 🕹️ Controls Guide

*   **Move Nova:** `W` `A` `S` `D` or **Arrow Keys**
*   **Interact (NPC / Terminal):** `E`
*   **Get Hint:** `H` (or click on the HUD **?** button)
*   **Pause Game:** `Escape` (or click the HUD **II** button)
