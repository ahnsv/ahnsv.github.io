import { experiences, rootFiles } from '../data/projects.js';

export class ProjectIDE {
    constructor(containerId) {
        this.container = document.getElementById(containerId);

        // Initial state
        this.state = {
            activeFileId: 'readme', // Default to README
            activeWrapperId: 'root', // 'root' or experience ID
            expandedFolders: new Set(experiences.map(e => e.id)), // Expand all by default for visibility
            searchQuery: ''
        };

        this.init();
    }

    init() {
        this.render();
        this.attachEventListeners();
        this.setupKeyboardNavigation();
    }

    // --- Helpers ---

    getAllFiles() {
        // Combine root files and all project files
        const files = [];

        // Add root files
        rootFiles.forEach(f => {
            files.push({ ...f, wrapperId: 'root', isRoot: true });
        });

        // Add experience files
        experiences.forEach(exp => {
            exp.projects.forEach(proj => {
                files.push({ ...proj, wrapperId: exp.id, isRoot: false, experienceName: exp.name });
            });
        });

        return files;
    }

    getFilteredFiles() {
        const query = this.state.searchQuery.toLowerCase();
        if (!query) return this.getAllFiles();

        // Fuzzy-ish search
        return this.getAllFiles().filter(file => {
            const str = (file.name + file.title + (file.tags || []).join(' ')).toLowerCase();
            return str.includes(query);
        });
    }

    getActiveFile() {
        const all = this.getAllFiles();
        return all.find(f => f.id === this.state.activeFileId) || all[0];
    }

    // --- Rendering ---

    render() {
        this.container.innerHTML = `
            <div class="flex flex-col md:flex-row h-[700px] w-full border border-atom-gray/20 rounded-xl overflow-hidden glass shadow-2xl bg-atom-darker/90 backdrop-blur-xl">
                <!-- Sidebar components -->
                <div class="w-full md:w-72 bg-atom-bg/50 border-r border-atom-gray/20 flex flex-col flex-shrink-0">
                    <!-- Sidebar Header & Search -->
                    <div class="p-4 border-b border-atom-gray/10 space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-bold text-atom-fg/60 uppercase tracking-widest">Explorer</span>
                            <div class="flex space-x-2">
                                <div class="w-2.5 h-2.5 rounded-full bg-atom-red/50"></div>
                                <div class="w-2.5 h-2.5 rounded-full bg-atom-yellow/50"></div>
                                <div class="w-2.5 h-2.5 rounded-full bg-atom-green/50"></div>
                            </div>
                        </div>
                        <!-- Search Bar -->
                        <div class="relative">
                            <input type="text" 
                                id="ide-search-input"
                                placeholder="Search files (e.g., 'Kafka')" 
                                class="w-full bg-atom-darker border border-atom-gray/20 rounded px-8 py-1.5 text-xs text-atom-fg focus:border-atom-blue focus:outline-none transition-colors"
                                value="${this.state.searchQuery}"
                            >
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-atom-fg/40 absolute left-2.5 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="11" cy="11" r="8"></circle>
                                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                            </svg>
                        </div>
                    </div>
                    
                    <!-- File Tree -->
                    <div class="flex-1 overflow-y-auto p-2 space-y-0.5 font-mono text-sm scrollbar-thin">
                        ${this.renderFileTree()}
                    </div>
                </div>

                <!-- Main Content (Editor/Viewer) -->
                <div class="flex-1 flex flex-col min-w-0 bg-atom-darker/50 relative">
                    <!-- Tab Bar -->
                    <div class="h-10 flex items-center bg-atom-bg/30 border-b border-atom-gray/20 overflow-x-auto no-scrollbar">
                        ${this.renderTabs()}
                    </div>

                    <!-- Content Area -->
                    <div class="flex-1 overflow-y-auto p-8 relative group scrollbar-thin" id="ide-content-area">
                        ${this.renderContent()}
                    </div>
                </div>
            </div>
        `;

        // Post-render: animate content and focus issues
        const content = this.container.querySelector('.star-content, .markdown-content');
        if (content) {
            content.classList.add('animate-fade-in');
        }

        // Re-focus input if it was focused (simple hack, better via specific implementation but works for re-render)
        const input = this.container.querySelector('#ide-search-input');
        if (this.state.focusSearch) {
            input.focus();
            // move cursor to end
            const val = input.value;
            input.value = '';
            input.value = val;
        }
    }

    renderFileTree() {
        const query = this.state.searchQuery.toLowerCase();

        // If searching, show flat list
        if (query) {
            const files = this.getFilteredFiles();
            if (files.length === 0) {
                return `<div class="p-4 text-xs text-atom-fg/40 text-center italic">No files found</div>`;
            }
            return files.map(file => this.renderFileItem(file, true)).join('');
        }

        // Standard Tree View
        let html = '';

        // 1. Root Files
        rootFiles.forEach(file => {
            html += this.renderFileItem({ ...file, wrapperId: 'root' }, false);
        });

        // 2. Experiences Data
        experiences.forEach(exp => {
            const isExpanded = this.state.expandedFolders.has(exp.id);
            const isOpenIcon = isExpanded ? '▼' : '▶';

            html += `
                <div class="select-none mt-1">
                    <!-- Folder Item -->
                    <div class="folder-item cursor-pointer px-2 py-1 hover:bg-atom-fg/5 rounded flex items-center gap-1.5 text-atom-fg/80 hover:text-white transition-colors group" 
                         data-exp-id="${exp.id}" role="button">
                        <span class="text-[10px] opacity-70 w-3 text-center group-hover:text-atom-blue">${isOpenIcon}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-atom-blue group-hover:text-atom-cyan transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                        <span class="truncate font-medium">${exp.name}</span>
                    </div>

                    <!-- Children (Files) -->
                    <div class="${isExpanded ? 'block' : 'hidden'} ml-3 border-l-2 border-atom-gray/10 pl-1 mt-0.5 space-y-0.5">
                        ${exp.projects.map(proj => this.renderFileItem({ ...proj, wrapperId: exp.id }, false)).join('')}
                    </div>
                </div>
            `;
        });

        return html;
    }

    renderFileItem(file, showPath) {
        const isActive = file.id === this.state.activeFileId;
        // Icon selection based on extension/type
        let iconColor = 'text-atom-gray';
        let icon = '<path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline>';

        if (file.name.endsWith('.js') || file.name.endsWith('.ts')) iconColor = 'text-atom-yellow';
        else if (file.name.endsWith('.py')) iconColor = 'text-atom-blue';
        else if (file.name.endsWith('.md')) iconColor = 'text-white';
        else if (file.name.endsWith('.tf') || file.name.endsWith('.yaml')) iconColor = 'text-atom-purple';

        return `
            <div class="project-item cursor-pointer px-2 py-1.5 rounded flex items-center gap-2 transition-all duration-200
                        ${isActive ? 'bg-atom-blue/20 text-white' : 'text-atom-fg/70 hover:bg-atom-fg/5 hover:text-atom-fg'}"
                 data-file-id="${file.id}"
                 data-wrapper-id="${file.wrapperId}">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 flex-shrink-0 ${iconColor}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${icon}
                </svg>
                <div class="flex flex-col min-w-0">
                    <span class="truncate leading-none">${file.name}</span>
                    ${showPath && file.experienceName ? `<span class="text-[9px] text-atom-fg/40 leading-none mt-0.5">untracked/${file.experienceName}</span>` : ''}
                </div>
            </div>
        `;
    }

    renderTabs() {
        const activeFile = this.getActiveFile();
        return `
            <div class="px-4 h-full flex items-center border-r border-atom-gray/20 bg-atom-darker border-t-2 border-t-atom-blue text-sm text-white gap-2 min-w-fit">
                <span class="text-atom-fg/60 text-xs uppercase opacity-50">TAB</span>
                <span>${activeFile.name}</span>
                <span class="ml-2 text-atom-fg/50 hover:text-white cursor-pointer hover:bg-white/10 rounded-full w-4 h-4 flex items-center justify-center text-xs">×</span>
            </div>
        `;
    }

    renderContent() {
        const file = this.getActiveFile();

        // 1. Markdown / README View
        if (file.type === 'markdown' || file.name.endsWith('.md')) {
            // Simple markdown-ish rendering
            const htmlContent = file.content
                .replace(/^# (.*$)/gim, '<h1 class="text-4xl font-bold text-white mb-6 border-b border-atom-gray/20 pb-4">$1</h1>')
                .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold text-white mt-8 mb-4 flex items-center gap-2"><span class="text-atom-blue">#</span> $1</h2>')
                .replace(/\*\*(.*)\*\*/gim, '<strong class="text-white">$1</strong>')
                .replace(/`([^`]+)`/gim, '<code class="bg-atom-bg px-1.5 py-0.5 rounded text-atom-red font-mono text-sm">$1</code>')
                .replace(/^- (.*$)/gim, '<li class="ml-4 list-disc marker:text-atom-blue text-atom-fg mb-1">$1</li>')
                .replace(/\n/gim, '<br />');

            return `
                <div class="markdown-content max-w-3xl mx-auto text-atom-fg leading-relaxed">
                    ${htmlContent}
                </div>
            `;
        }

        // 2. STAR / Project View
        const details = file.details;
        if (!details) return '';

        const experience = experiences.find(e => e.id === file.wrapperId) || {};

        return `
            <div class="star-content max-w-4xl mx-auto space-y-8 pb-12">
                <!-- Header -->
                <div class="space-y-4 border-b border-atom-gray/20 pb-8">
                    <div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div>
                            <h2 class="text-3xl font-bold text-white mb-2 tracking-tight">${file.title}</h2>
                            <div class="flex flex-wrap items-center gap-3 text-sm">
                                <span class="text-atom-blue font-mono font-bold">@${experience.name || 'Personal'}</span>
                                <span class="text-atom-fg/30">•</span>
                                <span class="text-atom-fg/80">${experience.role || 'Data Engineer'}</span>
                                <span class="text-atom-fg/30">•</span>
                                <span class="text-atom-green text-xs bg-atom-green/10 px-2 py-0.5 rounded-full">${experience.dates || 'Present'}</span>
                            </div>
                        </div>
                        <div class="flex flex-wrap gap-2">
                             ${file.tags.map(tag => `
                                <span class="px-2.5 py-1 rounded text-xs border border-atom-gray/30 bg-atom-bg/50 text-atom-cyan font-mono hover:border-atom-cyan/50 transition-colors cursor-default">
                                    ${tag}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- Main Layout: Sidebar & Content -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                    
                    <!-- Left: STAR Content -->
                    <div class="md:col-span-2 space-y-8">
                        ${this.renderStarSection('Situation', details.star.situation, 'text-atom-red', '🎯')}
                        ${this.renderStarSection('Task', details.star.task, 'text-atom-yellow', '📋')}
                        ${this.renderStarSection('Action', details.star.action, 'text-atom-blue', '⚡')}
                        ${this.renderStarSection('Result', details.star.result, 'text-atom-green', '🏆')}
                    </div>

                    <!-- Right: Assets & Quick Info -->
                    <div class="space-y-6">
                        <!-- Assets Gallery -->
                        ${details.assets && details.assets.length > 0 ? `
                            <div class="space-y-3">
                                <h3 class="text-xs font-bold uppercase tracking-widest text-atom-fg/60">Preview</h3>
                                ${details.assets.map(asset => `
                                    <div class="group relative rounded-lg overflow-hidden border border-atom-gray/20 bg-atom-bg">
                                        <img src="${asset.url}" alt="${asset.caption}" class="w-full h-auto object-cover opacity-80 group-hover:opacity-100 transition-opacity" loading="lazy">
                                        <div class="absolute bottom-0 w-full bg-black/60 backdrop-blur px-2 py-1 text-[10px] text-white">
                                            ${asset.caption}
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        ` : ''}

                        <!-- Links -->
                         ${details.links && details.links.length > 0 ? `
                            <div class="space-y-3">
                                <h3 class="text-xs font-bold uppercase tracking-widest text-atom-fg/60">Links</h3>
                                <div class="flex flex-col gap-2">
                                    ${details.links.map(link => `
                                        <a href="${link.url}" target="_blank" rel="noopener noreferrer" 
                                           class="flex items-center gap-2 px-3 py-2 rounded bg-atom-bg border border-atom-gray/20 hover:border-atom-blue/50 hover:text-white text-atom-fg text-sm transition-all group">
                                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 group-hover:text-atom-blue" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"></path>
                                                <polyline points="15 3 21 3 21 9"></polyline>
                                                <line x1="10" y1="14" x2="21" y2="3"></line>
                                            </svg>
                                            <span>${link.label}</span>
                                        </a>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}
                        
                         <!-- Generic "See More" -->
                         <div class="p-4 rounded-lg bg-atom-blue/5 border border-atom-blue/10">
                            <p class="text-xs text-atom-fg/80 leading-relaxed">
                                Want to see more code? Check out my 
                                <a href="https://github.com/ahnsv" class="text-atom-blue hover:underline">GitHub</a>.
                            </p>
                         </div>
                    </div>

                </div>
            </div>
        `;
    }

    renderStarSection(label, content, colorClass, icon) {
        return `
            <div class="group relative pl-6 border-l-2 border-atom-gray/10 hover:border-atom-gray/30 transition-colors">
                <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-atom-darker border-2 border-atom-gray/20 group-hover:border-white/50 transition-colors flex items-center justify-center">
                    <div class="w-1.5 h-1.5 rounded-full ${colorClass.replace('text-', 'bg-')}"></div>
                </div>
                
                <h3 class="text-sm font-bold uppercase tracking-widest ${colorClass} mb-2 flex items-center gap-2">
                    ${label}
                </h3>
                <p class="text-atom-fg leading-relaxed group-hover:text-white transition-colors duration-300">
                    ${content}
                </p>
            </div>
        `;
    }

    // --- Interaction ---

    attachEventListeners() {
        // Search Input
        const searchInput = this.container.querySelector('#ide-search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.state.searchQuery = e.target.value;
                this.state.focusSearch = true; // Maintain focus flag
                this.render();
                this.attachEventListeners();
            });
            searchInput.addEventListener('blur', () => {
                this.state.focusSearch = false;
            });
        }

        // Folder toggles
        this.container.querySelectorAll('.folder-item').forEach(el => {
            el.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.expId;
                if (this.state.expandedFolders.has(id)) {
                    this.state.expandedFolders.delete(id);
                } else {
                    this.state.expandedFolders.add(id);
                }
                this.render();
                this.attachEventListeners();
            });
        });

        // File selection (Root files + Project files)
        this.container.querySelectorAll('.project-item').forEach(el => {
            el.addEventListener('click', (e) => {
                const fileId = e.currentTarget.dataset.fileId;
                const wrapperId = e.currentTarget.dataset.wrapperId;

                if (this.state.activeFileId !== fileId) {
                    this.state.activeFileId = fileId;
                    this.state.activeWrapperId = wrapperId;
                    this.render();
                    this.attachEventListeners();
                }
            });
        });
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Avoid if focusing search
            if (e.target.id === 'ide-search-input') return;

            // Only hijack Arrow keys if we are likely looking at this section?
            // For now, keep global logic simple as it's the requested feature.

            const files = this.getFilteredFiles(); // Use current filtered list for nav
            const currentIndex = files.findIndex(f => f.id === this.state.activeFileId);

            if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                // Let's implement Up/Down for file list navigation roughly
                // e.preventDefault();
                // Not requested explicitly, skipping to avoid complexity with folder structure mapping
            }

            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                if (currentIndex === -1) return;

                let nextIndex;
                if (e.key === 'ArrowRight') {
                    nextIndex = (currentIndex + 1) % files.length;
                } else {
                    nextIndex = (currentIndex - 1 + files.length) % files.length;
                }

                const file = files[nextIndex];
                this.state.activeFileId = file.id;
                this.state.activeWrapperId = file.wrapperId;

                // Ensure parent folder is expanded if not root
                if (!file.isRoot) {
                    this.state.expandedFolders.add(file.wrapperId);
                }

                this.render();
                this.attachEventListeners();
            }
        });
    }
}
