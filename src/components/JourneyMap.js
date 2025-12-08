import { journeyData } from '../journey-data.js';
import { koreaMapData, usaMapData } from './MapData.js';

export class JourneyMap {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return; // Guard clause

        this.svgNS = "http://www.w3.org/2000/svg";
        this.currentIndex = 0;
        this.isPlaying = false;
        this.progress = 0;
        this.animationId = null;
        this.speed = 0.001; // Slower speed
        this.dwellTime = 5000; // 5 seconds
        this.isDwelling = false;
        this.lastDwellIndex = -1;

        this.init();
    }

    init() {
        this.renderLayout();
        this.renderMapPaths();
        this.drawPath();
        this.drawDots();
        this.updateCard(0);
        this.setupEventListeners();
    }

    renderLayout() {
        this.container.innerHTML = `
      <div class="relative w-full aspect-video md:aspect-[2/1] bg-atom-darker/50 rounded-3xl border border-white/5 overflow-hidden backdrop-blur-sm shadow-2xl">
        <!-- SVG Map Layer -->
        <svg id="journey-svg" class="absolute inset-0 w-full h-full" viewBox="0 0 100 50" preserveAspectRatio="xMidYMid slice">
          
          <!-- Globe Grid -->
          <g class="map-grid text-atom-fg/5" fill="none" stroke="currentColor" stroke-width="0.2">
             <path d="M0,10 Q50 15 100,10" /> 
             <path d="M0,25 Q50 30 100,25" />
             <path d="M0,40 Q50 45 100,40" />
             <path d="M20,0 Q15 25 20,50" />
             <path d="M40,0 Q35 25 40,50" />
             <path d="M60,0 Q65 25 60,50" />
             <path d="M80,0 Q85 25 80,50" />
          </g>

          <!-- Landmasses -->
          <g id="map-korea" class="text-atom-fg/20 hover:text-atom-fg/30 transition-colors duration-500"></g>
          <g id="map-usa" class="text-atom-fg/20 hover:text-atom-fg/30 transition-colors duration-500"></g>
          
          <!-- Connecting Path -->
          <path id="path-line" fill="none" stroke="#5c6370" stroke-width="0.5" class="opacity-20"/>
          <path id="path-active" fill="none" stroke="#61afef" stroke-width="0.8" stroke-linecap="round"/>
          
          <!-- Locations Group -->
          <g id="locations"></g>
          
          <!-- Player Token -->
          <g id="player-token" style="display: none">
             <circle r="1" fill="#61afef" class="animate-pulse shadow-[0_0_10px_#61afef]"/>
             <circle r="3" fill="#61afef" opacity="0.3"/>
          </g>
        </svg>

        <!-- UI Overlay -->
        <div class="absolute bottom-6 left-6 right-6 flex flex-col md:flex-row items-end justify-between gap-4 pointer-events-none">
          
          <!-- Info Card -->
          <div id="journey-card" class="pointer-events-auto bg-atom-darker/90 backdrop-blur-md p-6 rounded-2xl border border-white/10 max-w-md w-full shadow-xl transform transition-all duration-500 translate-y-4 opacity-0">
             <div class="flex justify-between items-start mb-2">
                <div>
                   <span id="card-year" class="text-xs font-mono text-atom-blue bg-atom-blue/10 px-2 py-1 rounded"></span>
                   <h3 id="card-title" class="text-xl font-bold text-white mt-2"></h3>
                   <div class="text-sm text-atom-cyan flex items-center gap-2 mt-1">
                      <span id="card-company"></span>
                      <span class="w-1 h-1 rounded-full bg-atom-gray"></span>
                      <span id="card-role" class="text-atom-fg"></span>
                   </div>
                </div>
             </div>
             <p id="card-desc" class="text-sm text-atom-fg/80 leading-relaxed mt-3"></p>
          </div>

          <!-- Controls -->
          <div class="pointer-events-auto flex items-center gap-3 bg-atom-darker/80 backdrop-blur rounded-full p-2 border border-white/10">
             <button id="btn-prev" class="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 19l-7-7 7-7" /></svg>
             </button>
             
             <button id="btn-play" class="p-3 bg-atom-blue hover:bg-atom-blue/80 rounded-full text-white shadow-lg shadow-atom-blue/20 transition-all active:scale-95">
                <svg id="icon-play" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                <svg id="icon-pause" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 hidden" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
                <svg id="icon-replay" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
             </button>

             <button id="btn-next" class="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7" /></svg>
             </button>
          </div>
        </div>
        
        <!-- Decoration: Pacific Ocean Label removed -->
      </div>
    `;

        // Cache Elements
        this.pathElement = this.container.querySelector('#path-line');
        this.activePathElement = this.container.querySelector('#path-active');
        this.playerToken = this.container.querySelector('#player-token');
        this.card = this.container.querySelector('#journey-card');

        // UI Elements
        this.ui = {
            year: this.container.querySelector('#card-year'),
            title: this.container.querySelector('#card-title'),
            company: this.container.querySelector('#card-company'),
            role: this.container.querySelector('#card-role'),
            desc: this.container.querySelector('#card-desc'),
            btnPlay: this.container.querySelector('#btn-play'),
            iconPlay: this.container.querySelector('#icon-play'),
            iconPause: this.container.querySelector('#icon-pause'),
            iconReplay: this.container.querySelector('#icon-replay'),
        };
    }

    renderMapPaths() {
        // Render Korea
        const koreaGroup = this.container.querySelector('#map-korea');
        // Korea SVG is 1000x1000.  We want it around x=10-30, y=20-40.
        // Let's scale by 0.015 => 15x15 units.
        // Translate to (15, 20).
        koreaGroup.setAttribute('transform', 'translate(10, 20) scale(0.015)');

        koreaMapData.forEach(path => {
            const pathEl = document.createElementNS(this.svgNS, 'path');
            pathEl.setAttribute('d', path.d);
            pathEl.setAttribute('stroke', 'none');
            // Use theme colors
            pathEl.setAttribute('fill', 'currentColor');
            // pathEl.setAttribute('vector-effect', 'non-scaling-stroke');
            if (path.name) pathEl.setAttribute('title', path.name);
            koreaGroup.appendChild(pathEl);
        });

        // Render USA
        const usaGroup = this.container.querySelector('#map-usa');
        // USA SVG is 1000x589. We want it around x=60-90, y=5-45.
        // Scale by 0.035 => 35 units wide.
        // Translate to (60, 10).
        usaGroup.setAttribute('transform', 'translate(60, 10) scale(0.035)');

        usaMapData.forEach(path => {
            const pathEl = document.createElementNS(this.svgNS, 'path');
            pathEl.setAttribute('d', path.d);
            pathEl.setAttribute('stroke', 'none');
            pathEl.setAttribute('fill', 'currentColor');
            if (path.name) pathEl.setAttribute('title', path.name);
            usaGroup.appendChild(pathEl);
        });
    }

    drawPath() {
        // Generate curved path string from coordinates
        let d = `M ${journeyData[0].coordinates.x} ${journeyData[0].coordinates.y}`;

        for (let i = 1; i < journeyData.length; i++) {
            const prev = journeyData[i - 1].coordinates;
            const curr = journeyData[i].coordinates;

            // Calculate control point for curve (simple quadratic curve logic to make it "arc" over the ocean)
            // Calculate control point for curve (Geodesic style - higher arc)

            const midX = (prev.x + curr.x) / 2;
            const midY = (prev.y + curr.y) / 2;

            // Arc factor - significantly higher for "Flight Path" look
            const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);
            // Inverse arc based on distance (longer distance = higher arc)
            // Controls point Y should be above the line.
            const arcY = Math.min(prev.y, curr.y) - (dist * 0.5);

            d += ` Q ${midX} ${arcY} ${curr.coordinates ? curr.coordinates.x : curr.x} ${curr.coordinates ? curr.coordinates.y : curr.y}`;
        }

        this.pathElement.setAttribute('d', d);
        this.activePathElement.setAttribute('d', d);

        // Style adjustments for flight path
        this.pathElement.setAttribute('stroke-dasharray', '2 2');
        this.pathElement.setAttribute('class', 'opacity-20');
        this.pathLength = this.pathElement.getTotalLength();
        this.activePathElement.style.strokeDasharray = this.pathLength;
        this.activePathElement.style.strokeDashoffset = this.pathLength;
    }

    drawDots() {
        const group = this.container.querySelector('#locations');

        journeyData.forEach((stop, index) => {
            const dot = document.createElementNS(this.svgNS, 'circle');
            dot.setAttribute('cx', stop.coordinates.x);
            dot.setAttribute('cy', stop.coordinates.y);
            dot.setAttribute('r', '1.5');
            dot.setAttribute('class', 'location-dot cursor-pointer transition-all duration-300 hover:r-2');
            dot.setAttribute('fill', index === 0 ? '#61afef' : '#5c6370'); // Active color for start
            dot.setAttribute('data-index', index);

            // Add click handler to jump
            dot.addEventListener('click', () => {
                this.jumpTo(index);
            });

            group.appendChild(dot);

            // Optional: Add label for major cities? Staying minimal for now as per "not too wordy"
        });
    }

    setupEventListeners() {
        this.ui.btnPlay.addEventListener('click', () => this.togglePlay());
        this.container.querySelector('#btn-prev').addEventListener('click', () => this.step(-1));
        this.container.querySelector('#btn-next').addEventListener('click', () => this.step(1));

        // Keyboard nav
        document.addEventListener('keydown', (e) => {
            // Only if element is in view to prevent hijacking global scroll too aggressively
            const rect = this.container.getBoundingClientRect();
            const isInView = (rect.top >= 0 && rect.bottom <= window.innerHeight);

            if (isInView) {
                if (e.key === 'ArrowLeft') this.step(-1);
                if (e.key === 'ArrowRight') this.step(1);
            }
        });
    }

    updateCard(index) {
        const data = journeyData[index];

        // Fade out
        this.card.classList.add('opacity-0', 'translate-y-4');

        setTimeout(() => {
            // Update content
            this.ui.year.textContent = data.year;
            this.ui.title.textContent = data.title;
            this.ui.company.textContent = data.company;
            this.ui.role.textContent = data.role;
            this.ui.desc.textContent = data.description;

            // Fade in
            this.card.classList.remove('opacity-0', 'translate-y-4');
        }, 300);

        // Update Dots visual state
        const dots = this.container.querySelectorAll('.location-dot');
        dots.forEach((dot, i) => {
            if (i <= index) {
                dot.setAttribute('fill', '#61afef');
                if (i === index) dot.setAttribute('r', '3');
                else dot.setAttribute('r', '1.5');
            } else {
                dot.setAttribute('fill', '#5c6370');
                dot.setAttribute('r', '1.5');
            }
        });
    }

    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            // If finished, reset
            if (this.progress >= 1) {
                this.progress = 0;
                this.currentIndex = 0;
                this.updateCard(0);
                this.lastDwellIndex = -1; // Reset dwell index
            }
            this.play();
        }
    }

    play() {
        this.isPlaying = true;
        this.ui.iconPlay.classList.add('hidden');
        this.ui.iconReplay.classList.add('hidden');
        this.ui.iconPause.classList.remove('hidden');

        this.playerToken.style.display = 'block';

        const animate = () => {
            if (!this.isPlaying) return;

            if (this.isDwelling) {
                this.animationId = requestAnimationFrame(animate);
                return;
            }

            this.progress += this.speed;

            if (this.progress >= 1) {
                this.progress = 1;
                this.pause(true); // Finished
                return;
            }

            this.renderProgress();

            // Check alignment with stops
            const totalSegments = journeyData.length - 1;
            const segmentProgress = 1 / totalSegments;
            // Check if we are "close enough" to a stop to snap/dwell
            // We want to stop exactly AT the dot.
            // Current index should match floor(progress * segments)

            // Exact dwell logic:
            // Calculate current "step" index
            // If we just crossed a threshold for a NEW index, trigger dwell.

            const currentStep = Math.floor(this.progress / segmentProgress + 0.05); // slightly generous floor

            if (currentStep !== this.lastDwellIndex && currentStep < journeyData.length) {
                // We entered a new zone.
                // Check if we are actually close to the center of the dot? 
                // Simplified: Just trigger when index changes and dwell.

                // To be precise: pause exactly at the "start" of the segment? 
                // The logic: milestones are at 0, 0.2, 0.4... (if equal dist).
                // Let's just pause when we update the card.

                this.currentIndex = currentStep;
                this.updateCard(this.currentIndex);
                this.lastDwellIndex = currentStep;

                // Trigger Dwell
                this.isDwelling = true;
                setTimeout(() => {
                    this.isDwelling = false;
                }, this.dwellTime);
            }

            this.animationId = requestAnimationFrame(animate);
        };

        this.animationId = requestAnimationFrame(animate);
    }

    pause(finished = false) {
        this.isPlaying = false;
        cancelAnimationFrame(this.animationId);

        this.ui.iconPause.classList.add('hidden');
        if (finished) {
            this.ui.iconPlay.classList.add('hidden');
            this.ui.iconReplay.classList.remove('hidden');
        } else {
            this.ui.iconPlay.classList.remove('hidden');
            this.ui.iconReplay.classList.add('hidden');
        }
    }

    renderProgress() {
        // Draw active path stroke
        const drawLength = this.pathLength * this.progress;
        this.activePathElement.style.strokeDashoffset = this.pathLength - drawLength;

        // Move token
        const point = this.pathElement.getPointAtLength(drawLength);
        this.playerToken.setAttribute('transform', `translate(${point.x}, ${point.y})`);
    }

    step(dir) {
        // Stop autoplay if stepping manually
        if (this.isPlaying) this.pause();

        const nextIndex = Math.min(Math.max(this.currentIndex + dir, 0), journeyData.length - 1);
        if (nextIndex !== this.currentIndex) {
            this.jumpTo(nextIndex);
        }
    }

    jumpTo(index) {
        this.currentIndex = index;
        this.updateCard(index);

        // Calculate progress for this index
        // Approximate based on segment index
        this.progress = index / (journeyData.length - 1);

        // Snap visuals
        this.renderProgress();
        this.playerToken.style.display = 'block';
    }
}
