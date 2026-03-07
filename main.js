// Neuromorphic System Logic

// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navLinks = document.getElementById('nav-links');
    
    if (mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
        
        // Close menu when a link is clicked
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', function() {
                navLinks.classList.remove('active');
                mobileMenuToggle.classList.remove('active');
            });
        });
    }
});

// 1. Hero Particle Network Background
function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w, h;
    let particles = [];

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.x = Math.random() * w;
            this.y = Math.random() * h;
            this.vx = (Math.random() - 0.5) * 1;
            this.vy = (Math.random() - 0.5) * 1;
            this.radius = Math.random() * 2 + 1;
            this.glow = Math.random() > 0.8;
            this.connections = [];
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > w) this.vx *= -1;
            if (this.y < 0 || this.y > h) this.vy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.glow ? '#a855f7' : '#38bdf8';
            if (this.glow) {
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#a855f7';
            } else {
                ctx.shadowBlur = 0;
            }
            ctx.fill();
        }
    }

    for (let i = 0; i < 80; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, w, h);

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(56, 189, 248, ${1 - dist / 150})`;
                    ctx.lineWidth = 0.5;
                    ctx.shadowBlur = 0;
                    ctx.stroke();
                }
            }
        }

        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }
    animate();
}

// 2. Three.js Interactive 3D Brain
function init3DBrain() {
    const canvas = document.getElementById('brain-3d-canvas');
    if (!canvas || !window.THREE) return;

    const container = canvas.parentElement;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 15;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Create Brain Geometry (Hemispherical approximation using merged spheres + noise)
    // For simplicity without external models, we'll create a point cloud that resembles a brain shape
    const particleCount = 2000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorCyan = new THREE.Color('#38bdf8');
    const colorPurple = new THREE.Color('#a855f7');

    for (let i = 0; i < particleCount * 3; i += 3) {
        // Parametric brain-like bounding box
        const u = Math.random() * Math.PI * 2;
        const v = Math.random() * Math.PI;

        // Elongated along Z, split along X
        const r = 5 + Math.random();
        let x = r * Math.sin(v) * Math.cos(u) * 0.8;
        const y = r * Math.sin(v) * Math.sin(u) * 0.9;
        const z = r * Math.cos(v) * 1.2;

        // Add a gap between hemispheres (X axis splitting)
        if (x > 0) x += 0.5; else x -= 0.5;

        positions[i] = x;
        positions[i + 1] = y;
        positions[i + 2] = z;

        const mixColor = Math.random() > 0.8 ? colorPurple : colorCyan;
        colors[i] = mixColor.r;
        colors[i + 1] = mixColor.g;
        colors[i + 2] = mixColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom Shader Material for glowing dots
    const material = new THREE.PointsMaterial({
        size: 0.15,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.8
    });

    const brainGroup = new THREE.Group();
    const points = new THREE.Points(geometry, material);
    brainGroup.add(points);
    scene.add(brainGroup);

    // Variables for neural cascade animation
    let cascadeActive = false;
    let cascadeTime = 0;

    document.getElementById('trigger-cascade-btn').addEventListener('click', () => {
        cascadeActive = true;
        cascadeTime = 0;
        // Update UI
        document.getElementById('spike-output').innerText = (Math.random() * 5 + 4).toFixed(1) + " KHz";
        document.getElementById('active-nodes').innerText = Math.floor(Math.random() * 500 + 400);
    });

    // Mouse Interaction via OrbitControls
    let controls;
    if (window.THREE && window.THREE.OrbitControls) {
        controls = new window.THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.0;
        controls.enablePan = false;
    }

    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);

        if (controls) controls.update();
        else {
            // Fallback if OrbitControls failed to load
            brainGroup.rotation.y += 0.002;
        }

        if (cascadeActive) {
            cascadeTime += 0.1;
            const positions = geometry.attributes.position.array;

            // Pulse effect
            material.size = 0.15 + Math.sin(cascadeTime) * 0.1;

            if (cascadeTime > Math.PI * 2) {
                cascadeActive = false;
                material.size = 0.15;
                // Revert UI
                document.getElementById('spike-output').innerText = "1.2 KHz";
                document.getElementById('active-nodes').innerText = "145";
            }
        }

        renderer.render(scene, camera);
    }
    animate();
}

// 3. Spiking Neural Network Simulator (Section 4)
function initSNN() {
    const canvas = document.getElementById('snn-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = canvas.parentElement.clientWidth || 600;
    let h = canvas.parentElement.clientHeight || 500;
    canvas.width = w; canvas.height = h;

    // Handle responsive resizing
    const resizeObserver = new ResizeObserver(() => {
        w = canvas.parentElement.clientWidth;
        h = canvas.parentElement.clientHeight;
        canvas.width = w; canvas.height = h;
        if (!isRunning) {
            ctx.clearRect(0, 0, w, h);
            synapses.forEach(s => s.draw());
            neurons.forEach(n => n.draw());
        }
    });
    resizeObserver.observe(canvas.parentElement);

    let neurons = [];
    let synapses = [];
    let spikes = [];

    let learningRate = 0.05;
    let fireThreshold = 0.7;
    let isRunning = false;
    let totalSpikes = 0;

    // UI Elements
    const elTotalSpikes = document.getElementById('total-spikes');
    const elAvgWeight = document.getElementById('avg-weight');
    const elLR = document.getElementById('sim-lr');
    const elLRVal = document.getElementById('lr-val');
    const elThresh = document.getElementById('sim-thresh');
    const elThreshVal = document.getElementById('thresh-val');

    class Neuron {
        constructor(x, y) {
            this.x = x; this.y = y;
            this.potential = Math.random() * 0.5;
            this.lastFireTime = 0;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
            const intensity = Math.min(255, Math.floor(this.potential * 255));
            ctx.fillStyle = `rgb(${intensity}, ${intensity / 2}, 255)`;
            ctx.shadowBlur = intensity > 100 ? 15 : 0;
            ctx.shadowColor = '#38bdf8';
            ctx.fill();
        }
    }

    class Synapse {
        constructor(from, to, weight) {
            this.from = from; this.to = to;
            this.weight = weight;
        }
        draw() {
            ctx.beginPath();
            ctx.moveTo(this.from.x, this.from.y);
            ctx.lineTo(this.to.x, this.to.y);
            ctx.strokeStyle = `rgba(168, 85, 247, ${this.weight})`;
            ctx.lineWidth = this.weight * 2;
            ctx.shadowBlur = 0;
            ctx.stroke();
        }
    }

    class Spike {
        constructor(synapse) {
            this.synapse = synapse;
            this.progress = 0; // 0 to 1
            this.speed = 0.05 + Math.random() * 0.02;
        }
        update() {
            this.progress += this.speed;
        }
        draw() {
            const x = this.synapse.from.x + (this.synapse.to.x - this.synapse.from.x) * this.progress;
            const y = this.synapse.from.y + (this.synapse.to.y - this.synapse.from.y) * this.progress;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#fff';
            ctx.fill();
        }
    }

    function initNetwork() {
        neurons = []; synapses = []; spikes = []; totalSpikes = 0;
        const numNeurons = 40;
        for (let i = 0; i < numNeurons; i++) {
            neurons.push(new Neuron(Math.random() * (w - 40) + 20, Math.random() * (h - 40) + 20));
        }
        // Connect nearby neurons
        for (let i = 0; i < numNeurons; i++) {
            for (let j = 0; j < numNeurons; j++) {
                if (i === j) continue;
                const dist = Math.hypot(neurons[i].x - neurons[j].x, neurons[i].y - neurons[j].y);
                if (dist < 120 && Math.random() > 0.4) {
                    synapses.push(new Synapse(neurons[i], neurons[j], Math.random() * 0.5 + 0.1));
                }
            }
        }
    }

    function animateSNN() {
        if (!isRunning) return;
        ctx.clearRect(0, 0, w, h);

        // Random input stimulus to a random neuron
        if (Math.random() < 0.2) {
            neurons[Math.floor(Math.random() * neurons.length)].potential += 0.3;
        }

        synapses.forEach(s => s.draw());

        // Update & Draw Neurons
        neurons.forEach(n => {
            n.potential *= 0.98; // Leakage
            if (n.potential >= fireThreshold) {
                // FIRE
                n.potential = 0;
                n.lastFireTime = Date.now();
                totalSpikes++;
                // Create spikes on outgoing synapses
                synapses.forEach(s => {
                    if (s.from === n) spikes.push(new Spike(s));
                });
            }
            n.draw();
        });

        // Update & Draw Spikes
        for (let i = spikes.length - 1; i >= 0; i--) {
            let sp = spikes[i];
            sp.update();
            sp.draw();
            if (sp.progress >= 1) {
                // Spike reached target
                sp.synapse.to.potential += sp.synapse.weight * 0.5;

                // STDP Learning: if target fired recently, increase weight (Hebbian)
                if (Date.now() - sp.synapse.to.lastFireTime < 100) {
                    sp.synapse.weight = Math.min(1, sp.synapse.weight + learningRate);
                } else {
                    // Depression
                    sp.synapse.weight = Math.max(0.1, sp.synapse.weight - learningRate * 0.2);
                }

                spikes.splice(i, 1);
            }
        }

        // Stats
        if (Math.random() < 0.1) {
            elTotalSpikes.innerText = totalSpikes;
            const avgWt = synapses.reduce((acc, s) => acc + s.weight, 0) / synapses.length || 0;
            elAvgWeight.innerText = avgWt.toFixed(2);
        }

        requestAnimationFrame(animateSNN);
    }

    // Controls
    document.getElementById('btn-start-sim').addEventListener('click', (e) => {
        isRunning = !isRunning;
        e.currentTarget.innerHTML = isRunning ? '<i data-lucide="pause"></i> Pause' : '<i data-lucide="play"></i> Start Simulation';
        lucide.createIcons();
        if (isRunning) animateSNN();
    });

    document.getElementById('btn-reset-sim').addEventListener('click', () => {
        initNetwork();
        if (!isRunning) {
            ctx.clearRect(0, 0, w, h);
            synapses.forEach(s => s.draw());
            neurons.forEach(n => n.draw());
            elTotalSpikes.innerText = '0';
        }
    });

    elLR.addEventListener('input', (e) => {
        learningRate = parseFloat(e.target.value);
        elLRVal.innerText = learningRate;
    });

    elThresh.addEventListener('input', (e) => {
        fireThreshold = parseFloat(e.target.value);
        elThreshVal.innerText = fireThreshold;
    });

    initNetwork();
    ctx.clearRect(0, 0, w, h);
    synapses.forEach(s => s.draw());
    neurons.forEach(n => n.draw());
}

// 4. AI Learning Visualization (Section 9)
function initLearningViz() {
    const canvas = document.getElementById('learning-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = canvas.parentElement.clientWidth;
    let h = canvas.parentElement.clientHeight;
    canvas.width = w; canvas.height = h;

    // A simpler version of SNN focused purely on visualizing synaptic weights changing gracefully over time
    let nodes = [];
    let links = [];

    function init() {
        for (let i = 0; i < 30; i++) {
            nodes.push({ x: Math.random() * w, y: Math.random() * h, rad: 4 + Math.random() * 4 });
        }
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                if (Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) < 150) {
                    links.push({ n1: nodes[i], n2: nodes[j], weight: Math.random() * 0.2, targetWeight: Math.random() });
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, w, h);

        // Randomly change targets
        if (Math.random() < 0.05) {
            links[Math.floor(Math.random() * links.length)].targetWeight = Math.random();
        }

        links.forEach(l => {
            // Smoothly interpolate weight
            l.weight += (l.targetWeight - l.weight) * 0.01;

            ctx.beginPath();
            ctx.moveTo(l.n1.x, l.n1.y);
            ctx.lineTo(l.n2.x, l.n2.y);

            // Hue based on weight (blue to purple to cyan)
            const hue = 240 + l.weight * 60;
            ctx.strokeStyle = `hsla(${hue}, 100%, 60%, ${l.weight * 0.8 + 0.1})`;
            ctx.lineWidth = l.weight * 3 + 1;
            ctx.stroke();
        });

        nodes.forEach(n => {
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.rad, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
        });

        requestAnimationFrame(animate);
    }
    init();
    animate();
}

// 5. BCI Games Lab Modal Logic
let currentGameLoop = null;

window.openGameModal = function (gameId) {
    const modal = document.getElementById('game-modal');
    const container = document.getElementById('game-container');
    modal.classList.remove('hidden');

    // Clear previous
    if (currentGameLoop) cancelAnimationFrame(currentGameLoop);
    container.innerHTML = '';

    switch (gameId) {
        case 1: initGame1(container); break;
        case 2: initGame2(container); break;
        case 3: initGame3(container); break;
        case 4: initGame4(container); break;
        case 5: initGame5(container); break;
    }
}

document.querySelector('.close-modal').addEventListener('click', () => {
    document.getElementById('game-modal').classList.add('hidden');
    if (currentGameLoop) cancelAnimationFrame(currentGameLoop);
});

// Game 1: Train the Neuron
function initGame1(container) {
    container.innerHTML = `
        <div class="game-ui">
            <div class="game-header">
                <h2>Train the Neuron (Hebbian Learning)</h2>
                <p>Click the central target fast to strengthen the synapse.</p>
            </div>
            <div class="game-canvas-wrapper">
                <canvas id="g1-canvas"></canvas>
            </div>
            <div class="game-stats">
                <div>Synapse Strength: <span id="g1-str" class="purple-text">0%</span></div>
                <div>Firing Rate: <span id="g1-rate">0 Hz</span></div>
            </div>
        </div>
    `;

    const canvas = document.getElementById('g1-canvas');
    const ctx = canvas.getContext('2d');
    const strEl = document.getElementById('g1-str');
    const rateEl = document.getElementById('g1-rate');

    let w = canvas.parentElement.clientWidth;
    let h = canvas.parentElement.clientHeight;
    canvas.width = w; canvas.height = h;

    let strength = 0;
    let clicks = 0;
    const center = { x: w / 2, y: h / 2 };
    let pulses = [];

    canvas.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        if (Math.hypot(mouseX - center.x, mouseY - center.y) < 40) {
            strength = Math.min(100, strength + 15);
            clicks++;
            pulses.push({ r: 40, maxR: 150, alpha: 1 });
        }
    });

    function logic() {
        ctx.clearRect(0, 0, w, h);

        // Decay
        strength = Math.max(0, strength - 0.2);

        ctx.beginPath();
        ctx.moveTo(0, center.y);
        ctx.lineTo(center.x, center.y);
        ctx.lineWidth = 2 + (strength / 10);
        ctx.strokeStyle = `rgba(168, 85, 247, ${0.2 + (strength / 100)})`;
        ctx.stroke();

        // Target Neuron
        ctx.beginPath();
        ctx.arc(center.x, center.y, 40, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${50 + strength * 2}, ${50 + strength}, 255)`;
        ctx.shadowBlur = strength;
        ctx.shadowColor = '#a855f7';
        ctx.fill();

        // Pulses
        for (let i = pulses.length - 1; i >= 0; i--) {
            let p = pulses[i];
            p.r += 5;
            p.alpha -= 0.05;
            if (p.alpha <= 0) { pulses.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.arc(center.x, center.y, p.r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(56, 189, 248, ${p.alpha})`;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        if (Math.random() < 0.1) {
            strEl.innerText = Math.floor(strength) + '%';
            rateEl.innerText = clicks + ' Clicks';
        }

        currentGameLoop = requestAnimationFrame(logic);
    }
    logic();
}

// Game 2: Mind-Controlled Robot
function initGame2(container) {
    container.innerHTML = `
        <div class="game-ui">
            <div class="game-header">
                <h2>Mind-Controlled Robot (Simulated EEG)</h2>
                <p>Use W, A, S, D to simulate motor-cortex signals guiding the bot to the target.</p>
            </div>
            <div class="game-canvas-wrapper">
                <canvas id="g2-canvas"></canvas>
            </div>
            <div class="game-stats">
                <div>Signal Type: <span id="g2-signal" class="purple-text">Idle (Alpha)</span></div>
                <div>Score: <span id="g2-score">0</span></div>
            </div>
        </div>
    `;
    const canvas = document.getElementById('g2-canvas');
    const ctx = canvas.getContext('2d');
    let w = canvas.parentElement.clientWidth; let h = canvas.parentElement.clientHeight;
    canvas.width = w; canvas.height = h;

    let bot = { x: w / 2, y: h / 2, size: 20, speed: 4, vx: 0, vy: 0 };
    let target = { x: Math.random() * (w - 40) + 20, y: Math.random() * (h - 40) + 20, size: 15 };
    let score = 0;
    const signalEl = document.getElementById('g2-signal');
    const scoreEl = document.getElementById('g2-score');

    let keys = {};
    window.addEventListener('keydown', e => keys[e.key] = true);
    window.addEventListener('keyup', e => keys[e.key] = false);

    function logic() {
        ctx.clearRect(0, 0, w, h);

        // Draw Grid
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        for (let i = 0; i < w; i += 40) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); }
        for (let i = 0; i < h; i += 40) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }

        // Input parsing
        bot.vx = bot.vy = 0;
        let signal = "Idle (Alpha Wave)";

        if (keys['w'] || keys['W']) { bot.vy = -bot.speed; signal = "Forward (Beta Wave)"; }
        if (keys['s'] || keys['S']) { bot.vy = bot.speed; signal = "Backward (Beta Wave)"; }
        if (keys['a'] || keys['A']) { bot.vx = -bot.speed; signal = "Left (Mu Rhythm)"; }
        if (keys['d'] || keys['D']) { bot.vx = bot.speed; signal = "Right (Mu Rhythm)"; }

        bot.x = Math.max(bot.size, Math.min(w - bot.size, bot.x + bot.vx));
        bot.y = Math.max(bot.size, Math.min(h - bot.size, bot.y + bot.vy));

        // Collision
        if (Math.hypot(bot.x - target.x, bot.y - target.y) < bot.size + target.size) {
            score++;
            target.x = Math.random() * (w - 40) + 20;
            target.y = Math.random() * (h - 40) + 20;
            scoreEl.innerText = score;
        }

        // Draw Bot
        ctx.fillStyle = '#38bdf8';
        ctx.shadowBlur = 10; ctx.shadowColor = '#38bdf8';
        ctx.fillRect(bot.x - bot.size, bot.y - bot.size, bot.size * 2, bot.size * 2);

        // Draw Target
        ctx.fillStyle = '#a855f7';
        ctx.shadowColor = '#a855f7';
        ctx.beginPath(); ctx.arc(target.x, target.y, target.size, 0, Math.PI * 2); ctx.fill();

        if (Math.random() < 0.1) signalEl.innerText = signal;

        currentGameLoop = requestAnimationFrame(logic);
    }
    logic();
}

// Game 3: Pattern Recognition Challenge
function initGame3(container) {
    container.innerHTML = `
        <div class="game-ui">
            <div class="game-header">
                <h2>Pattern Recognition</h2>
                <p>Click the matching symbol as fast as possible. Comparing Human vs SNN processing delay.</p>
            </div>
            <div class="game-canvas-wrapper" style="display: flex; flex-direction:column; align-items:center; justify-content:center;">
                <h1 id="g3-target" style="font-size: 5rem; margin-bottom: 2rem; color: #fff;">?</h1>
                <div id="g3-choices" style="display: flex; gap: 2rem;"></div>
            </div>
            <div class="game-stats">
                <div>Your Time: <span id="g3-human" class="cyan-text">-- ms</span></div>
                <div>AI Time: <span id="g3-ai" class="purple-text">25 ms</span></div>
            </div>
        </div>
    `;
    const symbols = ['▲', '■', '●', '★', '◆', '✖', '✚'];
    const targetEl = document.getElementById('g3-target');
    const choicesEl = document.getElementById('g3-choices');
    const humanEl = document.getElementById('g3-human');

    let startTime;
    function nextRound() {
        const target = symbols[Math.floor(Math.random() * symbols.length)];
        targetEl.innerText = target;

        // Pick 3 random
        let options = [target];
        while (options.length < 3) {
            const sym = symbols[Math.floor(Math.random() * symbols.length)];
            if (!options.includes(sym)) options.push(sym);
        }
        options.sort(() => Math.random() - 0.5);

        choicesEl.innerHTML = '';
        options.forEach(sym => {
            let btn = document.createElement('button');
            btn.className = 'btn primary-btn';
            btn.style.fontSize = '2rem';
            btn.innerText = sym;
            btn.onclick = () => {
                const reaction = Date.now() - startTime;
                if (sym === target) {
                    humanEl.innerText = reaction + ' ms';
                    setTimeout(nextRound, 500);
                } else {
                    targetEl.innerText = "MISS";
                    targetEl.style.color = '#ef4444';
                    setTimeout(() => { targetEl.style.color = '#fff'; nextRound(); }, 500);
                }
            };
            choicesEl.appendChild(btn);
        });
        startTime = Date.now();
    }
    nextRound();
}

// Game 4: SNN Builder
function initGame4(container) {
    container.innerHTML = `
        <div class="game-ui">
            <div class="game-header">
                <h2>SNN Builder</h2>
                <p>Click to add Neurons. They auto-connect to nearby ones. Space to Trigger Random Fire.</p>
            </div>
            <div class="game-canvas-wrapper">
                <canvas id="g4-canvas"></canvas>
            </div>
        </div>
    `;
    const canvas = document.getElementById('g4-canvas');
    const ctx = canvas.getContext('2d');
    let w = canvas.parentElement.clientWidth; let h = canvas.parentElement.clientHeight;
    canvas.width = w; canvas.height = h;

    let nodes = [];

    canvas.addEventListener('click', e => {
        const rect = canvas.getBoundingClientRect();
        nodes.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: 1.0 });
    });

    window.addEventListener('keydown', e => {
        if (e.code === 'Space' && nodes.length > 0) {
            nodes[Math.floor(Math.random() * nodes.length)].active = 2.0;
        }
    });

    function logic() {
        ctx.clearRect(0, 0, w, h);

        // Connections
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                if (Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) < 150) {
                    ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y);
                    const avg = (nodes[i].active + nodes[j].active) / 2;
                    ctx.strokeStyle = `rgba(56, 189, 248, ${avg * 0.3})`;
                    ctx.stroke();

                    // Cascade logic simple
                    if (nodes[i].active > 0.5 && nodes[j].active < 0.2) nodes[j].active += 0.05;
                    if (nodes[j].active > 0.5 && nodes[i].active < 0.2) nodes[i].active += 0.05;
                }
            }
        }

        // Nodes
        nodes.forEach(n => {
            n.active *= 0.95; // decay
            ctx.beginPath(); ctx.arc(n.x, n.y, 8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(168, 85, 247, ${n.active + 0.2})`;
            ctx.fill();
        });

        currentGameLoop = requestAnimationFrame(logic);
    }
    logic();
}

// Game 5: Brain Maze
function initGame5(container) {
    container.innerHTML = `
        <div class="game-ui">
            <div class="game-header">
                <h2>Brain Maze</h2>
                <p>Navigate the Neural signal using arrow keys. Reaching the end triggers a reward spike.</p>
            </div>
            <div class="game-canvas-wrapper">
                <canvas id="g5-canvas"></canvas>
            </div>
            <div class="game-stats">
                <div>Path Integrity: <span class="cyan-text">Optimal</span></div>
            </div>
        </div>
    `;
    const canvas = document.getElementById('g5-canvas');
    const ctx = canvas.getContext('2d');
    let w = canvas.parentElement.clientWidth; let h = canvas.parentElement.clientHeight;
    canvas.width = w; canvas.height = h;

    // Game 5: Brain Maze
    let player = { x: 50, y: h / 2, radius: 10, health: 100 };
    let target = { x: w - 50, y: h / 2, radius: 25 };

    let keys = {};
    window.addEventListener('keydown', e => keys[e.key] = true);
    window.addEventListener('keyup', e => keys[e.key] = false);

    let obstacles = [];
    const numObstacles = Math.floor(w / 40);
    for (let i = 0; i < numObstacles; i++) {
        obstacles.push({
            x: Math.random() * (w - 200) + 100,
            y: Math.random() * h,
            r: Math.random() * 15 + 15,
            vy: (Math.random() - 0.5) * 3,
            phase: Math.random() * Math.PI * 2
        });
    }

    let particles = [];
    let state = 'playing'; // playing, hit, won
    const msgEl = document.querySelector('.game-stats span');

    function logic() {
        ctx.clearRect(0, 0, w, h);

        if (state === 'playing') {
            let vx = 0, vy = 0;
            let speed = 4;
            if (keys['ArrowUp'] || keys['w']) vy -= speed;
            if (keys['ArrowDown'] || keys['s']) vy += speed;
            if (keys['ArrowLeft'] || keys['a']) vx -= speed;
            if (keys['ArrowRight'] || keys['d']) vx += speed;

            player.x += vx; player.y += vy;
            // Bounds
            if (player.x < player.radius) player.x = player.radius;
            if (player.x > w - player.radius) player.x = w - player.radius;
            if (player.y < player.radius) player.y = player.radius;
            if (player.y > h - player.radius) player.y = h - player.radius;
        }

        // Draw and update Obstacles (Microglia cells)
        let hit = false;
        obstacles.forEach(ob => {
            ob.y += ob.vy;
            if (ob.y < -ob.r) ob.y = h + ob.r;
            if (ob.y > h + ob.r) ob.y = -ob.r;
            ob.phase += 0.05;

            let currentR = ob.r + Math.sin(ob.phase) * 5;

            ctx.fillStyle = 'rgba(168, 85, 247, 0.3)';
            ctx.beginPath(); ctx.arc(ob.x, ob.y, currentR, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(168, 85, 247, 0.8)';
            ctx.beginPath(); ctx.arc(ob.x, ob.y, currentR * 0.4, 0, Math.PI * 2);
            ctx.shadowBlur = 10; ctx.shadowColor = '#a855f7';
            ctx.fill(); ctx.shadowBlur = 0;

            if (state === 'playing') {
                let dist = Math.hypot(player.x - ob.x, player.y - ob.y);
                if (dist < player.radius + currentR - 5) {
                    hit = true;
                }
            }
        });

        if (state === 'playing') {
            if (hit) {
                player.health -= 2;
                if (Math.random() < 0.3) {
                    particles.push({ x: player.x, y: player.y, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8, life: 1, c: '#ef4444' });
                }
                if (player.health <= 0) {
                    state = 'hit';
                    msgEl.innerText = "Signal Lost! Re-routing...";
                    msgEl.className = "purple-text";
                    for (let i = 0; i < 20; i++) particles.push({ x: player.x, y: player.y, vx: (Math.random() - 0.5) * 15, vy: (Math.random() - 0.5) * 15, life: 1, c: '#ef4444' });
                    setTimeout(() => { player.x = 50; player.y = h / 2; player.health = 100; state = 'playing'; msgEl.innerText = "Optimal"; msgEl.className = "cyan-text"; }, 1500);
                }
            } else if (player.health < 100) {
                player.health = Math.min(100, player.health + 0.2);
            }

            if (state === 'playing') {
                msgEl.innerText = Math.floor(player.health) + "%";
                msgEl.style.color = player.health < 40 ? '#ef4444' : '';
            }

            // Draw Connection Trail
            ctx.beginPath(); ctx.moveTo(50, h / 2); ctx.lineTo(player.x, player.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${player.health / 100})`;
            ctx.lineWidth = 2; ctx.stroke();

            // Player (Pulse)
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
            ctx.shadowBlur = 15; ctx.shadowColor = player.health < 40 ? '#ef4444' : '#38bdf8';
            ctx.fill(); ctx.shadowBlur = 0;

            // Check Win
            if (Math.hypot(player.x - target.x, player.y - target.y) < target.radius) {
                state = 'won';
                msgEl.innerText = "Synapse Reached!";
                msgEl.className = "cyan-text";
                for (let i = 0; i < 30; i++) particles.push({ x: target.x, y: target.y, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, life: 1, c: '#38bdf8' });
                setTimeout(() => { player.x = 50; player.y = h / 2; player.health = 100; state = 'playing'; msgEl.innerText = "Optimal"; }, 2000);
            }
        }

        // Target (Synapse)
        ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.beginPath(); ctx.arc(target.x, target.y, target.radius + Math.sin(Date.now() * 0.005) * 8, 0, Math.PI * 2);
        ctx.shadowBlur = 20; ctx.shadowColor = '#38bdf8';
        ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(target.x, target.y, target.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();

        // Particles
        for (let i = particles.length - 1; i >= 0; i--) {
            let p = particles[i];
            p.x += p.vx; p.y += p.vy;
            p.life -= 0.03;
            if (p.life <= 0) { particles.splice(i, 1); continue; }
            ctx.fillStyle = p.c;
            ctx.globalAlpha = p.life;
            ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        currentGameLoop = requestAnimationFrame(logic);
    }
    logic();
}

// 6. Global Control Center
function initControlCenter() {
    const panel = document.getElementById('global-control-panel');
    const toggle = document.getElementById('toggle-panel');
    if (toggle && panel) {
        toggle.addEventListener('click', () => {
            panel.classList.toggle('collapsed');
        });
    }

    // Smooth scrolling for Nav
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Initialization on load
function initAll() {
    initHeroCanvas();
    init3DBrain();
    initSNN();
    initLearningViz();
    initControlCenter();
}

// 7. Applied Systems Modal Logic
window.openAppModal = function (appId) {
    const modal = document.getElementById('game-modal');
    const container = document.getElementById('game-container');
    modal.classList.remove('hidden');

    if (currentGameLoop) cancelAnimationFrame(currentGameLoop);
    container.innerHTML = '';

    const apps = {
        1: { title: "Robotics", icon: "bot", desc: "Neuromorphic systems allow robots to process sensory information in real-time with dramatically lower power consumption. This enables autonomous systems to navigate, react to dynamic environments, and learn new motor skills through continuous spiking neural feedback loops." },
        2: { title: "Neuroprosthetics", icon: "activity", desc: "By using spiking neural networks that fundamentally speak the same 'language' as biological neurons, we can create closed-loop prosthetic devices. These devices can interface seamlessly with the nervous system, translating thoughts to movement and sensory feedback back to the brain with minimal latency." },
        3: { title: "Edge AI", icon: "smartphone", desc: "Traditional AI requires pushing data to the cloud for processing due to high hardware requirements. Neuromorphic chips embedded in edge devices (IoT, smartphones, wearables) can process visual and auditory data locally at the source, ensuring privacy, zero latency, and micro-watt power consumption." },
        4: { title: "Smart Sensors", icon: "eye", desc: "Event-based vision sensors (Dynamic Vision Sensors) only record pixel changes instead of full frames. Combined with neuromorphic processors, they provide microsecond temporal resolution, perfect for ultra-fast tracking, drone navigation, and autonomous driving scenarios without motion blur." },
        5: { title: "Autonomous UI", icon: "car", desc: "Next-generation user interfaces in vehicles and smart homes will adapt to user states (fatigue, stress, attention) continuously. Brain-inspired computing enables always-on, localized inference that dynamically remaps UI layouts and predictive assistance without draining battery life." },
        6: { title: "Healthcare", icon: "heart-pulse", desc: "Continuous, non-invasive vital sign monitoring requires analyzing massive amounts of time-series data (ECG, EEG). Neuromorphic hardware excels at identifying anomalies in streaming physiological data directly on the wearable device, alerting users to atrial fibrillation or seizures before they become critical." }
    };

    const app = apps[appId];

    container.innerHTML = `
        <div class="game-ui" style="display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; height: 100%; padding: 2rem;">
            <div style="width: 80px; height: 80px; background: rgba(56, 189, 248, 0.1); border-radius: 20px; display: flex; align-items: center; justify-content: center; margin-bottom: 2rem; border: 1px solid rgba(56, 189, 248, 0.3);">
                <i data-lucide="${app.icon}" style="width: 40px; height: 40px; color: var(--c-neon-cyan);"></i>
            </div>
            <h2 style="font-size: 2.5rem; margin-bottom: 1.5rem; background: linear-gradient(135deg, #38bdf8, #a855f7); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${app.title}</h2>
            <p style="font-size: 1.2rem; line-height: 1.8; color: var(--c-text-main); max-width: 600px;">${app.desc}</p>
        </div>
    `;
    lucide.createIcons();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
} else {
    initAll();
}

