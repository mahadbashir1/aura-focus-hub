# 🌟 Aura - Personal Focus & Productivity Hub

Aura is a premium, distraction-free focus workspace and productivity dashboard. Built using a modern glassmorphic UI, responsive layouts, and standard HTML5, CSS3, and JavaScript, Aura operates entirely in the browser with **zero dependencies**.

---

## ✨ Features

### 1. 🕒 Live Clock & Atmosphere Greetings
*   A clean digital clock showing 12-hour format, AM/PM, and the current date.
*   Dynamic, time-of-day-based greeting prompts (e.g., "Good morning, Flow State").
*   A curated set of rotating inspirational quotes loaded on startup to set the mindset.

### 2. ⏱️ Focus Session (Pomodoro Timer)
*   Three quick-select presets: **Focus** (25 mins), **Short Break** (5 mins), and **Long Break** (15 mins).
*   A smooth, high-fidelity SVG circular progress ring that dynamically tracks the session.
*   Adaptive, mood-synchronized themes for each mode (Muted Purple for Focus, Calm Teal for Short Breaks, Cosmic Blue for Long Breaks).
*   Synthesized notification bell upon completion (no audio file required).

### 3. 🌊 Real-Time Ambient Synthesizers (Web Audio API)
Aura features a built-in, 100% self-contained ambient sound engine. Instead of streaming audio files, it synthesizes audio nodes using the Web Audio API:
*   🌧️ **Cosmic Rain**: Synthesized Brownian noise modulated through low-pass and band-pass filters to recreate natural raindrop frequencies.
*   🌊 **Deep Ocean Waves**: A slow Low Frequency Oscillator (LFO at 0.08 Hz) sweeps the cutoff frequency and amplitude of filtered brown noise to produce rhythmic, calming wave rolls.
*   🧠 **Binaural Focus Beat**: Left and right channels play offset sine frequencies (150 Hz and 158 Hz), producing an 8 Hz Alpha wave beat in your auditory cortex to stimulate relaxed concentration.
*   🎚️ **Dynamic Mixing**: Adjust the slider inputs to customize and mix your focus soundtrack in real-time.

### 4. 📝 Focus Intentions (Task Manager)
*   A minimalist, persistent todo tracker.
*   Add intentions, complete them with a check, or delete items instantly.
*   Persistent state using browser `localStorage` (your tasks survive page refreshes).
*   Dynamic "tasks left" counter badge and slide-in entry animations.

### 5. ☀️ Atmospheric Themes (Weather Presets)
Clicking the weather widget in the top right cycles through atmospheric settings:
*   ☀️ **Sunny Flow**
*   🌧️ **Rainy Chill**
*   🌫️ **Mist Focus**
*   🌙 **Cosmic Night**
*(Cycles adjust the background color gradients of the floating ambient backdrop blobs to match the mood)*

---

## 🛠️ Architecture & Tech Stack
*   **Structure**: Semantic HTML5 markup
*   **Styling**: Vanilla CSS3 Custom Properties (CSS variables) for real-time theme swapping, CSS flexbox/grid for responsive layout, and backdrop-filter blur for glassmorphism.
*   **Logic**: Standard JavaScript ES6+ (Web Audio API, localStorage, Canvas/SVG control, Event Listeners).
*   **Icons**: [FontAwesome CDN](https://cdnjs.com/libraries/font-awesome)
*   **Typography**: Google Fonts (Outfit & Playfair Display)

---

## 🚀 Running Locally

Because Aura relies on the Web Audio API, certain browsers block audio synthesis on files opened directly from the local file system (`file://` protocol). It is highly recommended to run it through a local HTTP server.

### Option 1: Using Node.js (Recommended)
You can start a quick static server with `npx`:
```bash
npx http-server -p 8000
```
Then, open [http://localhost:8000](http://localhost:8000) in your browser.

### Option 2: Using Python
If you have Python installed, you can start a local server out-of-the-box:
```bash
python -m http.server 8000
```
Then, open [http://localhost:8000](http://localhost:8000) in your browser.
