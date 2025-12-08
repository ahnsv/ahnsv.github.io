import { journeyData } from '../journey-data.js';
import { koreaMapData, usaMapData } from './MapData.js';

export class JourneyMap {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return; // Guard clause

        this.svgNS = "http://www.w3.org/2000/svg";
        this.currentIndex = 0;
        this.isPlaying = false;
        this.progress = 0; // Current visual progress (0 to 1)
        this.targetProgress = 0; // Target progress for tweening
        this.animationId = null;
        this.speed = 0.0005; // Base speed for autoplay
        this.dwellTime = 3000; // 3 seconds dwell
        this.isDwelling = false;
        this.lastDwellIndex = -1;

        // Metadata for path segments
        this.segmentLengths = [];
        this.stopProgressMap = []; // Cumulative progress [0, 0.2, 0.45, ...]
        this.totalPathLength = 0;

        this.init();
    }

    init() {
        this.renderLayout();
        this.renderMapPaths();
        this.drawPath(); // This now also calculates segment metrics
        this.drawDots(); // This relies on metrics
        this.updateCard(0);
        this.setupEventListeners();

        // Start animation loop for smooth tweening
        this.animationLoop();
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
        koreaGroup.setAttribute('transform', 'translate(10, 20) scale(0.015)');

        koreaMapData.forEach(path => {
            const pathEl = document.createElementNS(this.svgNS, 'path');
            pathEl.setAttribute('d', path.d);
            pathEl.setAttribute('stroke', 'none');
            pathEl.setAttribute('fill', 'currentColor');
            koreaGroup.appendChild(pathEl);
        });

        // Render USA
        const usaGroup = this.container.querySelector('#map-usa');
        usaGroup.setAttribute('transform', 'translate(60, 10) scale(0.035)');

        usaMapData.forEach(path => {
            const pathEl = document.createElementNS(this.svgNS, 'path');
            pathEl.setAttribute('d', path.d);
            pathEl.setAttribute('stroke', 'none');
            pathEl.setAttribute('fill', 'currentColor');
            usaGroup.appendChild(pathEl);
        });
    }

    drawPath() {
        let fullD = `M ${journeyData[0].coordinates.x} ${journeyData[0].coordinates.y}`;

        // We will build the path segment by segment to calculate lengths
        const tempPath = document.createElementNS(this.svgNS, 'path');
        this.segmentLengths = [];
        this.stopProgressMap = [0];
        let runningLength = 0;

        for (let i = 1; i < journeyData.length; i++) {
            const prev = journeyData[i - 1].coordinates;
            const curr = journeyData[i].coordinates;

            const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);

            // Calculate Control Point
            const midX = (prev.x + curr.x) / 2;

            // Adjust Arc Height
            // Cap the arch height to prevent going off screen
            const arcFactor = Math.min(dist * 0.5, 15);
            // Standard arc is "above" the line, so minus Y
            const arcY = Math.min(prev.y, curr.y) - arcFactor;

            // Ensure arc doesn't go too high (viewBox 0 is top)
            const safeArcY = Math.max(arcY, 2);

            // Append to Full Path String
            const segmentCmd = ` Q ${midX} ${safeArcY} ${curr.x} ${curr.y}`;
            fullD += segmentCmd;

            // Measure Segment Length
            // To do this accurately, we create a temporary path M(prev)...Q...
            tempPath.setAttribute('d', `M ${prev.x} ${prev.y} ${segmentCmd}`);
            const segLen = tempPath.getTotalLength();
            this.segmentLengths.push(segLen);

            runningLength += segLen;
            this.stopProgressMap.push(runningLength);
        }

        // Store total length
        this.totalPathLength = runningLength;

        // Normalize stopProgressMap to 0-1
        this.stopProgressMap = this.stopProgressMap.map(l => l / this.totalPathLength);

        // Apply path data
        this.pathElement.setAttribute('d', fullD);
        this.activePathElement.setAttribute('d', fullD);

        // Style adjustments
        this.pathElement.setAttribute('stroke-dasharray', '2 2');
        this.activePathElement.style.strokeDasharray = this.totalPathLength;
        this.activePathElement.style.strokeDashoffset = this.totalPathLength; // Start hidden
    }

    drawDots() {
        const group = this.container.querySelector('#locations');
        group.innerHTML = ''; // Clear existing

        journeyData.forEach((stop, index) => {
            const dot = document.createElementNS(this.svgNS, 'circle');
            dot.setAttribute('cx', stop.coordinates.x);
            dot.setAttribute('cy', stop.coordinates.y);
            dot.setAttribute('r', '1.5');
            dot.setAttribute('class', 'location-dot cursor-pointer transition-all duration-300 hover:r-2');
            dot.setAttribute('fill', index === 0 ? '#61afef' : '#5c6370');
            dot.setAttribute('data-index', index);

            dot.addEventListener('click', () => {
                this.jumpTo(index);
            });

            group.appendChild(dot);
        });
    }

    setupEventListeners() {
        this.ui.btnPlay.addEventListener('click', () => this.togglePlay());
        this.container.querySelector('#btn-prev').addEventListener('click', () => this.step(-1));
        this.container.querySelector('#btn-next').addEventListener('click', () => this.step(1));

        document.addEventListener('keydown', (e) => {
            const rect = this.container.getBoundingClientRect();
            const isInView = (rect.top >= 0 && rect.bottom <= window.innerHeight);

            if (isInView) {
                if (e.key === 'ArrowLeft') this.step(-1);
                if (e.key === 'ArrowRight') this.step(1);
            }
        });
    }

    animationLoop() {
        // Main render loop
        const animate = () => {
            // Smooth Tweening logic
            if (!this.isPlaying) {
                // If not playing, we smoothly interpolate 'progress' to 'targetProgress'
                const diff = this.targetProgress - this.progress;
                if (Math.abs(diff) > 0.0001) {
                    this.progress += diff * 0.1; // Ease factor
                    this.renderProgress();
                } else {
                    this.progress = this.targetProgress;
                    this.renderProgress();
                }
            } else {
                // Playing logic
                if (!this.isDwelling) {
                    this.progress += this.speed;
                    this.targetProgress = this.progress; // Sync target

                    if (this.progress >= 1) {
                        this.progress = 1;
                        this.targetProgress = 1;
                        this.pause(true); // Finished
                    }

                    this.renderProgress();

                    // Check for stops
                    // Find if we just crossed a stop threshold
                    for (let i = 1; i < this.stopProgressMap.length; i++) {
                        const stopP = this.stopProgressMap[i];
                        // If we are very close to a stop (within speed) AND we haven't dwelled there yet
                        // We use a small range logic
                        if (this.progress >= stopP && this.lastDwellIndex < i) {
                            // Snap to stop
                            this.progress = stopP;
                            this.targetProgress = stopP;
                            this.renderProgress();

                            this.currentIndex = i;
                            this.updateCard(i);
                            this.lastDwellIndex = i;

                            this.isDwelling = true;
                            setTimeout(() => {
                                this.isDwelling = false;
                                // If we are still playing, we continue (the loop will pick it up next frame)
                                // If user paused during dwell, we stay.
                            }, this.dwellTime);
                            break; // Handled one stop per frame
                        }
                    }
                }
            }

            requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }

    renderProgress() {
        // Safe clamp
        const safeProgress = Math.min(Math.max(this.progress, 0), 1);

        const drawLength = this.totalPathLength * safeProgress;
        this.activePathElement.style.strokeDashoffset = this.totalPathLength - drawLength;

        // Move token
        if (drawLength > 0 && drawLength < this.totalPathLength) {
            const point = this.pathElement.getPointAtLength(drawLength);
            this.playerToken.setAttribute('transform', `translate(${point.x}, ${point.y})`);
            this.playerToken.style.display = 'block';
        } else if (drawLength <= 0) {
            // Start point
            const start = journeyData[0].coordinates;
            this.playerToken.setAttribute('transform', `translate(${start.x}, ${start.y})`);
            this.playerToken.style.display = 'block';
        } else {
            // End point
            const end = journeyData[journeyData.length - 1].coordinates;
            this.playerToken.setAttribute('transform', `translate(${end.x}, ${end.y})`);
            this.playerToken.style.display = 'block';
        }
    }

    updateCard(index) {
        const data = journeyData[index];
        // Don't update if already correct (optional optimization)

        // Fade out
        this.card.classList.add('opacity-0', 'translate-y-4');

        setTimeout(() => {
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
            if (this.progress >= 0.999) {
                this.progress = 0;
                this.targetProgress = 0;
                this.currentIndex = 0;
                this.updateCard(0);
                this.lastDwellIndex = 0; // Don't dwell on start immediately if we want
            }
            this.play();
        }
    }

    play() {
        this.isPlaying = true;
        this.ui.iconPlay.classList.add('hidden');
        this.ui.iconReplay.classList.add('hidden');
        this.ui.iconPause.classList.remove('hidden');

        // Ensure starting dwell doesn't block immediately if we are at 0
        if (this.progress === 0) {
            this.lastDwellIndex = 0;
        }
    }

    pause(finished = false) {
        this.isPlaying = false;

        this.ui.iconPause.classList.add('hidden');
        if (finished) {
            this.ui.iconPlay.classList.add('hidden');
            this.ui.iconReplay.classList.remove('hidden');
        } else {
            this.ui.iconPlay.classList.remove('hidden');
            this.ui.iconReplay.classList.add('hidden');
        }
    }

    step(dir) {
        // Pause if playing
        if (this.isPlaying) this.pause();

        const nextIndex = Math.min(Math.max(this.currentIndex + dir, 0), journeyData.length - 1);

        if (nextIndex !== this.currentIndex) {
            this.jumpTo(nextIndex);
        }
    }

    jumpTo(index) {
        this.currentIndex = index;
        this.updateCard(index);

        // This is where we tween to
        // If we are jumping, we update targetProgress.
        // The animation loop handles the smoothing.
        this.targetProgress = this.stopProgressMap[index];

        // If we jump backwards, we might want to reset visited states?
        // The dot coloring in updateCard handles visited states.
    }
}
