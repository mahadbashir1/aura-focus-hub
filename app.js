/* ==========================================================================
   Aura Focus Hub - Javascript Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- State Variables ---
    let theme = localStorage.getItem('theme') || 'dark';
    let timerInterval = null;
    let timerState = 'idle'; // idle, running, paused
    let currentMode = 'focus'; // focus, shortBreak, longBreak
    let timeLeft = 25 * 60; // 25 minutes in seconds
    
    // Audio Context & Synthesizers
    let audioCtx = null;
    let synthNodes = {
        rain: null,
        waves: null,
        binaural: null
    };

    // --- Weather States for Theme Cycle ---
    const weatherStates = [
        { temp: '22°C', desc: 'Sunny Flow', icon: 'fa-sun', blobs: ['#fb7185', '#fda4af', '#f43f5e'] },
        { temp: '16°C', desc: 'Rainy Chill', icon: 'fa-cloud-showers-heavy', blobs: ['#3b82f6', '#1d4ed8', '#06b6d4'] },
        { temp: '19°C', desc: 'Mist Focus', icon: 'fa-smog', blobs: ['#64748b', '#475569', '#a1a1aa'] },
        { temp: '14°C', desc: 'Cosmic Night', icon: 'fa-moon', blobs: ['#4f46e5', '#7c3aed', '#06b6d4'] }
    ];
    let currentWeatherIdx = 3; // Start with Cosmic Night

    // --- Dom Elements ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const clockEl = document.getElementById('digital-clock');
    const clockAmpmEl = document.getElementById('clock-ampm');
    const dateEl = document.getElementById('current-date');
    const greetingEl = document.getElementById('greeting');
    const quoteEl = document.getElementById('quote');
    const quoteAuthorEl = document.getElementById('quote-author');
    
    // Weather Elements
    const weatherWidget = document.getElementById('weather-widget');
    const weatherTemp = document.getElementById('weather-temp');
    const weatherDesc = document.getElementById('weather-desc');
    const weatherIcon = document.getElementById('weather-icon');
    
    // Timer Elements
    const timerDisplay = document.getElementById('timer-display');
    const timerStartBtn = document.getElementById('timer-start');
    const timerResetBtn = document.getElementById('timer-reset');
    const modeBtns = document.querySelectorAll('.mode-btn');
    const progressRing = document.querySelector('.progress-ring__circle');
    
    // Task Elements
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const taskCounter = document.getElementById('task-counter');

    // Ambient Sound Elements
    const soundCards = document.querySelectorAll('.sound-control-card');

    // --- Config Parameters ---
    const timerConfigurations = {
        focus: 25 * 60,
        shortBreak: 5 * 60,
        longBreak: 15 * 60
    };

    const quotesList = [
        { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
        { text: "Focus is a matter of deciding what things you're not going to do.", author: "John Carmack" },
        { text: "Your mind is for having ideas, not holding them.", author: "David Allen" },
        { text: "Deep work is the superpower of the 21st century.", author: "Cal Newport" },
        { text: "Make it simple, but significant.", author: "Don Draper" },
        { text: "The successful warrior is the average man, with laser-like focus.", author: "Bruce Lee" },
        { text: "Great things are done by a series of small things brought together.", author: "Vincent van Gogh" }
    ];

    // SVG Progress Circle Math
    const radius = progressRing.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
    progressRing.style.strokeDashoffset = circumference;

    // --- 1. Theme Configuration & Blobs ---
    function initTheme() {
        if (theme === 'light') {
            document.body.classList.add('light-theme');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        } else {
            document.body.classList.remove('light-theme');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        }
    }

    themeToggleBtn.addEventListener('click', () => {
        if (document.body.classList.contains('light-theme')) {
            document.body.classList.remove('light-theme');
            theme = 'dark';
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        } else {
            document.body.classList.add('light-theme');
            theme = 'light';
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }
        localStorage.setItem('theme', theme);
    });

    // Cycle Weather & Background Blobs
    weatherWidget.addEventListener('click', () => {
        currentWeatherIdx = (currentWeatherIdx + 1) % weatherStates.length;
        updateWeatherUI();
    });

    function updateWeatherUI() {
        const state = weatherStates[currentWeatherIdx];
        weatherTemp.textContent = state.temp;
        weatherDesc.textContent = state.desc;
        weatherIcon.className = `fa-solid ${state.icon}`;

        // Dynamic gradient blob shift
        const root = document.documentElement;
        root.style.setProperty('--blob-1-color', state.blobs[0]);
        root.style.setProperty('--blob-2-color', state.blobs[1]);
        root.style.setProperty('--blob-3-color', state.blobs[2]);
        
        // Visual indicator glow on click
        weatherWidget.style.transform = 'scale(0.95)';
        setTimeout(() => weatherWidget.style.transform = 'scale(1)', 150);
    }

    // --- 2. Clock, Date, Greetings & Quotes ---
    function updateClock() {
        const now = new Date();
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        
        // Formatted hours (12hr format)
        const displayHours = hours % 12 || 12;
        clockEl.textContent = `${displayHours}:${minutes}`;
        clockAmpmEl.textContent = ampm;

        // Date String (e.g. Wednesday, July 15)
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        dateEl.textContent = now.toLocaleDateString('en-US', options);

        // Dynamic Greetings
        if (hours < 12) {
            greetingEl.textContent = "Good morning, Flow State";
        } else if (hours < 18) {
            greetingEl.textContent = "Good afternoon, Innovator";
        } else {
            greetingEl.textContent = "Good evening, Creative Mind";
        }
    }

    function setRandomQuote() {
        const randomIndex = Math.floor(Math.random() * quotesList.length);
        const quote = quotesList[randomIndex];
        quoteEl.textContent = `"${quote.text}"`;
        quoteAuthorEl.textContent = `— ${quote.author}`;
    }

    // --- 3. Pomodoro Timer Focus System ---
    function updateTimerProgress() {
        const total = timerConfigurations[currentMode];
        const offset = circumference - (timeLeft / total) * circumference;
        progressRing.style.strokeDashoffset = offset;

        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    function startTimer() {
        if (timerInterval) return;
        timerState = 'running';
        timerStartBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
        timerStartBtn.classList.remove('btn-primary');
        timerStartBtn.classList.add('btn-secondary');

        timerInterval = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimerProgress();
            } else {
                clearInterval(timerInterval);
                timerInterval = null;
                timerState = 'idle';
                triggerAlarm();
                switchMode(currentMode === 'focus' ? 'shortBreak' : 'focus');
            }
        }, 1000);
    }

    function pauseTimer() {
        clearInterval(timerInterval);
        timerInterval = null;
        timerState = 'paused';
        timerStartBtn.innerHTML = '<i class="fa-solid fa-play"></i> Resume';
        timerStartBtn.classList.remove('btn-secondary');
        timerStartBtn.classList.add('btn-primary');
    }

    function resetTimer() {
        clearInterval(timerInterval);
        timerInterval = null;
        timerState = 'idle';
        timeLeft = timerConfigurations[currentMode];
        updateTimerProgress();
        timerStartBtn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
        timerStartBtn.classList.remove('btn-secondary');
        timerStartBtn.classList.add('btn-primary');
    }

    function switchMode(newMode) {
        currentMode = newMode;
        timeLeft = timerConfigurations[newMode];
        
        modeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === newMode);
        });

        // Set accent colors based on timer mode for visually distinct focus states
        const root = document.documentElement;
        if (newMode === 'focus') {
            root.style.setProperty('--accent-color', '#a78bfa'); // Purple
            root.style.setProperty('--accent-glow', 'rgba(167, 139, 250, 0.4)');
            root.style.setProperty('--accent-hover', '#c084fc');
        } else if (newMode === 'shortBreak') {
            root.style.setProperty('--accent-color', '#2dd4bf'); // Teal
            root.style.setProperty('--accent-glow', 'rgba(45, 212, 191, 0.4)');
            root.style.setProperty('--accent-hover', '#14b8a6');
        } else {
            root.style.setProperty('--accent-color', '#38bdf8'); // Blue
            root.style.setProperty('--accent-glow', 'rgba(56, 189, 248, 0.4)');
            root.style.setProperty('--accent-hover', '#0ea5e9');
        }

        resetTimer();
    }

    timerStartBtn.addEventListener('click', () => {
        initAudioContext(); // Resume audio context context locks
        if (timerState === 'running') {
            pauseTimer();
        } else {
            startTimer();
        }
    });

    timerResetBtn.addEventListener('click', resetTimer);

    modeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            switchMode(e.target.dataset.mode);
        });
    });

    // --- 4. Web Audio Synthesizer (Ambient Sounds) ---
    function initAudioContext() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Dynamic noise buffers (Brown and White Noise)
    function createNoiseBuffer(type) {
        const sampleRate = audioCtx.sampleRate;
        const bufferSize = 2 * sampleRate;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;

        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            if (type === 'brown') {
                // Brown noise filter approximation
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 3.5; // Gain compensation
            } else {
                output[i] = white;
            }
        }
        return noiseBuffer;
    }

    // Audio Bell Trigger for completed timer
    function triggerAlarm() {
        initAudioContext();
        
        const now = audioCtx.currentTime;
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(440, now); // A4 note
        osc1.frequency.exponentialRampToValueAtTime(880, now + 0.1); // Octave jump for bell sparkle

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(220, now); // Harmonic low support

        gainNode.gain.setValueAtTime(0.001, now);
        gainNode.gain.linearRampToValueAtTime(0.4, now + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.6);
        osc2.stop(now + 1.6);
    }

    // Start/Stop Synthesizers
    function toggleAmbientSound(type, volumeSlider, cardEl, btnEl) {
        initAudioContext();

        // If running, stop it
        if (synthNodes[type]) {
            stopSynth(type);
            cardEl.classList.remove('playing');
            btnEl.innerHTML = '<i class="fa-solid fa-play"></i>';
            return;
        }

        // Start synth node graph
        const gainNode = audioCtx.createGain();
        const volumeVal = parseFloat(volumeSlider.value) / 100;
        gainNode.gain.setValueAtTime(volumeVal, audioCtx.currentTime);

        let sourceNode = null;
        let finalNode = gainNode;

        if (type === 'rain') {
            // Synthesize cosmic rain
            // Source: Brown Noise
            const noise = audioCtx.createBufferSource();
            noise.buffer = createNoiseBuffer('brown');
            noise.loop = true;

            // Filters: Low pass & Bandpass for wind/splatter elements
            const filterLow = audioCtx.createBiquadFilter();
            filterLow.type = 'lowpass';
            filterLow.frequency.setValueAtTime(900, audioCtx.currentTime);

            const filterBand = audioCtx.createBiquadFilter();
            filterBand.type = 'peaking';
            filterBand.frequency.setValueAtTime(2000, audioCtx.currentTime);
            filterBand.Q.setValueAtTime(2.0, audioCtx.currentTime);
            filterBand.gain.setValueAtTime(8, audioCtx.currentTime);

            noise.connect(filterLow);
            filterLow.connect(filterBand);
            filterBand.connect(gainNode);

            sourceNode = noise;
            sourceNode.start(0);

        } else if (type === 'waves') {
            // Synthesize rolling ocean waves
            // Source: Brown Noise
            const noise = audioCtx.createBufferSource();
            noise.buffer = createNoiseBuffer('brown');
            noise.loop = true;

            // Lowpass modulation using LFO (Low Frequency Oscillator)
            const lowpass = audioCtx.createBiquadFilter();
            lowpass.type = 'lowpass';
            lowpass.frequency.setValueAtTime(200, audioCtx.currentTime);

            const lfo = audioCtx.createOscillator();
            lfo.frequency.setValueAtTime(0.08, audioCtx.currentTime); // Slow roll cycle (12 seconds)
            
            const lfoGain = audioCtx.createGain();
            lfoGain.gain.setValueAtTime(150, audioCtx.currentTime); // sweep range

            // Slow gain fluctuation to sync sound pressure
            const volumeLFO = audioCtx.createGain();
            volumeLFO.gain.setValueAtTime(0.5, audioCtx.currentTime);

            const lfoVolumeOsc = audioCtx.createOscillator();
            lfoVolumeOsc.frequency.setValueAtTime(0.08, audioCtx.currentTime);
            const lfoVolumeGain = audioCtx.createGain();
            lfoVolumeGain.gain.setValueAtTime(0.4, audioCtx.currentTime);

            // Connect LFO graph for filter sweeps
            lfo.connect(lfoGain);
            lfoGain.connect(lowpass.frequency);

            // Connect LFO graph for volume sweeps
            lfoVolumeOsc.connect(lfoVolumeGain);
            lfoVolumeGain.connect(volumeLFO.gain);

            noise.connect(lowpass);
            lowpass.connect(volumeLFO);
            volumeLFO.connect(gainNode);

            sourceNode = noise;
            synthNodes[type + '_lfo1'] = lfo;
            synthNodes[type + '_lfo2'] = lfoVolumeOsc;

            sourceNode.start(0);
            lfo.start(0);
            lfoVolumeOsc.start(0);

        } else if (type === 'binaural') {
            // Synthesize focus-optimizing binaural beats (Alpha/Theta differential)
            // Left Oscillator: 150 Hz
            // Right Oscillator: 158 Hz (8 Hz differential - perfect alpha wave)
            const oscL = audioCtx.createOscillator();
            oscL.frequency.setValueAtTime(150, audioCtx.currentTime);
            oscL.type = 'sine';

            const oscR = audioCtx.createOscillator();
            oscR.frequency.setValueAtTime(158, audioCtx.currentTime);
            oscR.type = 'sine';

            // Stereo panning logic
            const panL = audioCtx.createStereoPanner();
            panL.pan.setValueAtTime(-1, audioCtx.currentTime);

            const panR = audioCtx.createStereoPanner();
            panR.pan.setValueAtTime(1, audioCtx.currentTime);

            oscL.connect(panL);
            oscR.connect(panR);

            panL.connect(gainNode);
            panR.connect(gainNode);

            sourceNode = {
                stop: () => {
                    oscL.stop();
                    oscR.stop();
                }
            };

            synthNodes[type + '_oscL'] = oscL;
            synthNodes[type + '_oscR'] = oscR;

            oscL.start(0);
            oscR.start(0);
        }

        gainNode.connect(audioCtx.destination);
        synthNodes[type] = { source: sourceNode, gain: gainNode };

        cardEl.classList.add('playing');
        btnEl.innerHTML = '<i class="fa-solid fa-pause"></i>';
    }

    function stopSynth(type) {
        if (!synthNodes[type]) return;

        try {
            synthNodes[type].source.stop();
        } catch(e) {}
        
        // Clean up LFO nodes
        if (type === 'waves') {
            try { synthNodes[type + '_lfo1'].stop(); } catch(e){}
            try { synthNodes[type + '_lfo2'].stop(); } catch(e){}
            delete synthNodes[type + '_lfo1'];
            delete synthNodes[type + '_lfo2'];
        }
        if (type === 'binaural') {
            try { synthNodes[type + '_oscL'].stop(); } catch(e){}
            try { synthNodes[type + '_oscR'].stop(); } catch(e){}
            delete synthNodes[type + '_oscL'];
            delete synthNodes[type + '_oscR'];
        }

        synthNodes[type].gain.disconnect();
        delete synthNodes[type];
    }

    soundCards.forEach(card => {
        const soundType = card.dataset.sound;
        const volumeSlider = card.querySelector('.volume-slider');
        const playBtn = card.querySelector('.sound-toggle-btn');

        // Toggle Sound Click
        playBtn.addEventListener('click', () => {
            toggleAmbientSound(soundType, volumeSlider, card, playBtn);
        });

        // Dynamic Volume Change
        volumeSlider.addEventListener('input', () => {
            initAudioContext();
            const volumeVal = parseFloat(volumeSlider.value) / 100;
            
            // If sound is playing, update node volume directly in real-time
            if (synthNodes[soundType]) {
                synthNodes[soundType].gain.gain.setValueAtTime(volumeVal, audioCtx.currentTime);
            }
            
            // Add playing status if volume goes up from 0, or turn off if 0
            if (volumeVal > 0 && !synthNodes[soundType]) {
                toggleAmbientSound(soundType, volumeSlider, card, playBtn);
            } else if (volumeVal === 0 && synthNodes[soundType]) {
                toggleAmbientSound(soundType, volumeSlider, card, playBtn);
            }
        });
    });

    // --- 5. Focus Intentions Task Manager ---
    let tasks = JSON.parse(localStorage.getItem('aura-tasks')) || [];

    function saveTasks() {
        localStorage.setItem('aura-tasks', JSON.stringify(tasks));
        renderTasks();
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        if (tasks.length === 0) {
            taskList.innerHTML = `
                <li class="task-placeholder" style="text-align: center; color: var(--text-secondary); padding: 1.5rem 0; font-size: 0.95rem; font-style: italic;">
                    No focus intentions set. Add one above!
                </li>
            `;
            taskCounter.textContent = '0 tasks';
            return;
        }

        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.index = index;

            li.innerHTML = `
                <div class="task-item-left">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} aria-label="Toggle task completed">
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
                <button class="delete-task-btn" aria-label="Delete task"><i class="fa-solid fa-trash-can"></i></button>
            `;

            // Checkbox completed event
            li.querySelector('.task-checkbox').addEventListener('change', () => {
                tasks[index].completed = !tasks[index].completed;
                saveTasks();
            });

            // Delete event
            li.querySelector('.delete-task-btn').addEventListener('click', () => {
                tasks.splice(index, 1);
                saveTasks();
            });

            taskList.appendChild(li);
        });

        const activeCount = tasks.filter(t => !t.completed).length;
        taskCounter.textContent = `${activeCount} task${activeCount === 1 ? '' : 's'} left`;
    }

    function addTask() {
        const text = taskInput.value.trim();
        if (text === '') return;

        tasks.push({ text: text, completed: false });
        taskInput.value = '';
        saveTasks();
    }

    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    // --- 6. Initialization ---
    initTheme();
    updateClock();
    updateWeatherUI();
    setRandomQuote();
    renderTasks();
    setInterval(updateClock, 1000); // Live clock loop
});
