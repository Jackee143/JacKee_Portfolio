document.addEventListener('DOMContentLoaded', () => {
    const scrapSection = document.getElementById('scrap-section');
    if (!scrapSection) return;

    const desktopArea = document.getElementById('desktop-area');
    let highestZIndex = 100;

    // --- Draggable Logic ---
    function makeDraggable(element, handle, onDragEnd) {
        if (!element || !handle) return;
        let offsetX, offsetY, isDragging = false;
        const onMouseDown = (e) => {
            if (e.button !== 0) return;
            isDragging = true;
            handle.style.cursor = 'grabbing';
            offsetX = e.clientX - element.offsetLeft;
            offsetY = e.clientY - element.offsetTop;
            if (element.classList.contains('window') || element.classList.contains('sticky-note')) focus(element);
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp, { once: true });
        };
        const onMouseMove = (e) => {
            if (!isDragging) return;
            const desktopRect = desktopArea.getBoundingClientRect();
            let newX = e.clientX - offsetX;
            let newY = e.clientY - offsetY;
            newX = Math.max(0, Math.min(newX, desktopRect.width - element.offsetWidth));
            newY = Math.max(0, Math.min(newY, desktopRect.height - element.offsetHeight));
            element.style.left = `${newX}px`;
            element.style.top = `${newY}px`;
        };
        const onMouseUp = () => {
            isDragging = false;
            handle.style.cursor = 'grab';
            if (onDragEnd) onDragEnd();
            document.removeEventListener('mousemove', onMouseMove);
        };
        handle.addEventListener('mousedown', onMouseDown);
    }

    function focus(element) {
        document.querySelectorAll('.window, .sticky-note').forEach(el => el.classList.remove('active'));
        element.classList.add('active');
        highestZIndex++;
        element.style.zIndex = highestZIndex;
    }

    // --- Window Management ---
    function createWindow(appId, title, contentHTML, onWindowCreated) {
        const existingWindow = document.querySelector(`.window[data-app-id="${appId}"]`);
        if (existingWindow) {
            focus(existingWindow);
            return null;
        }
        const win = document.createElement('div');
        win.className = 'window';
        win.dataset.appId = appId;
        win.style.top = `${Math.floor(Math.random() * 100) + 50}px`;
        win.style.left = `${Math.floor(Math.random() * 200) + 150}px`;
        win.innerHTML = `<div class="title-bar"><div class="traffic-lights"><button class="traffic-light close"></button></div><span class="window-title">${title}</span></div><div class="window-body">${contentHTML}</div>`;
        desktopArea.appendChild(win);
        focus(win);
        makeDraggable(win, win.querySelector('.title-bar'));
        win.querySelector('.close').addEventListener('click', () => win.remove());
        win.addEventListener('mousedown', () => focus(win), true);
        if (onWindowCreated) onWindowCreated(win);
        return win;
    }

    // --- Sticky Notes ---
    let stickyNotes = [];
    const saveNotes = () => localStorage.setItem('stickyNotes', JSON.stringify(stickyNotes));

    function createStickyNote(note) {
        const noteEl = document.createElement('div');
        noteEl.className = 'sticky-note';
        noteEl.dataset.id = note.id;
        noteEl.style.left = note.left;
        noteEl.style.top = note.top;
        noteEl.innerHTML = `<div class="sticky-note-content" contenteditable="true"></div><button class="sticky-note-delete">&times;</button>`;
        noteEl.querySelector('.sticky-note-content').innerHTML = note.content;

        desktopArea.appendChild(noteEl);
        focus(noteEl);

        const updateNote = () => {
            const noteIndex = stickyNotes.findIndex(n => n.id === note.id);
            stickyNotes[noteIndex].left = noteEl.style.left;
            stickyNotes[noteIndex].top = noteEl.style.top;
            stickyNotes[noteIndex].content = noteEl.querySelector('.sticky-note-content').innerHTML;
            saveNotes();
        };

        noteEl.querySelector('.sticky-note-content').addEventListener('blur', updateNote);
        noteEl.querySelector('.sticky-note-delete').addEventListener('click', () => {
            stickyNotes = stickyNotes.filter(n => n.id !== note.id);
            saveNotes();
            noteEl.remove();
        });

        makeDraggable(noteEl, noteEl, updateNote);
        noteEl.addEventListener('mousedown', () => focus(noteEl), true);
    }

    function loadStickyNotes() {
        const savedNotes = JSON.parse(localStorage.getItem('stickyNotes') || '[]');
        stickyNotes = savedNotes;
        stickyNotes.forEach(note => createStickyNote(note));
    }

    // --- App Launch Logic ---
    function openApp(appId) {
        switch (appId) {
            case 'stickynotes':
                const newNote = {
                    id: Date.now(),
                    content: 'Start typing...',
                    top: '150px',
                    left: '300px'
                };
                stickyNotes.push(newNote);
                createStickyNote(newNote);
                saveNotes();
                break;
            // other app cases...
            case 'about-me-folder':
                createWindow(appId, 'AboutMe.txt', `<div class="app-textedit">...</div>`);
                break;
            case 'projects-folder':
                // ... (implementation from before)
                break;
            case 'calendar':
                // ... (implementation from before)
                break;
            default:
                createWindow(appId, appId.replace(/-/g, ' '), `<p>Content for ${appId} coming soon.</p>`);
        }
    }

    // --- Initializations ---
    document.addEventListener('dataLoaded', () => {
        const portfolioData = window.portfolioData;
        // This function sets up the projects folder app logic
        const setupProjectsApp = () => {
            const originalOpenApp = openApp;
            openApp = (appId) => {
                if (appId === 'projects-folder') {
                    const title = 'Projects';
                    if (!portfolioData) { createWindow(appId, title, '<p>Could not load project data.</p>'); return; }
                    const renderProjectGrid = () => `<div class="app-finder"><div class="finder-grid">${portfolioData.portfolio_gallery.map(p => `<div class="finder-item" data-project-id="${p.id}"><img src="${p.thumbnail}" alt="${p.title}"><span>${p.title}</span></div>`).join('')}</div></div>`;
                    const onProjectsWindowCreated = (win) => {
                        const windowBody = win.querySelector('.window-body');
                        const renderProjectDetail = (project) => {
                            let currentImageIndex = 0;
                            const updateSlider = () => {
                                windowBody.innerHTML = `<div class="finder-detail-view"><button class="finder-back-btn text-click-animation">&lt; Back</button><h3>${project.title}</h3><div class="modal-slider"><img src="${project.images[currentImageIndex]}"></div><p>${project.description}</p></div>`;
                            };
                            updateSlider();
                        };
                        windowBody.addEventListener('click', e => {
                            const item = e.target.closest('.finder-item');
                            if (item) renderProjectDetail(portfolioData.portfolio_gallery.find(p => p.id === parseInt(item.dataset.projectId)));
                            if (e.target.closest('.finder-back-btn')) windowBody.innerHTML = renderProjectGrid();
                        });
                    };
                    createWindow(appId, title, renderProjectGrid(), onProjectsWindowCreated);
                } else {
                    originalOpenApp(appId);
                }
            };
        };
        // setupProjectsApp(); // This approach is getting messy. Let's simplify. I'll just put the logic directly in the switch.

        // Make desktop icons draggable and launchable
        document.querySelectorAll('.desktop-icon.draggable').forEach(icon => {
            makeDraggable(icon, icon);
            icon.addEventListener('dblclick', () => openApp(icon.id));
        });
        // Wire up dock items
        document.querySelectorAll('.dock-item').forEach(item => {
            if (item.dataset.app) item.addEventListener('click', () => openApp(item.dataset.app));
        });

        loadStickyNotes();
    });
});
// Re-integrating the full file properly now.
// The previous logic was getting complicated. Let's combine everything cleanly.

// Final clean version:
document.addEventListener('DOMContentLoaded', () => {
    const scrapSection = document.getElementById('scrap-section');
    if (!scrapSection) return;

    const desktopArea = document.getElementById('desktop-area');
    let highestZIndex = 100;

    function makeDraggable(element, handle, onDragEnd) {
        if (!element || !handle) return;
        let offsetX, offsetY, isDragging = false;

        const startDrag = (clientX, clientY) => {
            isDragging = true;
            handle.style.cursor = 'grabbing';
            offsetX = clientX - element.offsetLeft;
            offsetY = clientY - element.offsetTop;
            focus(element);
        };

        const drag = (clientX, clientY) => {
            if (!isDragging) return;
            const desktopRect = desktopArea.getBoundingClientRect();
            let newX = clientX - offsetX;
            let newY = clientY - offsetY;
            newX = Math.max(0, Math.min(newX, desktopRect.width - element.offsetWidth));
            newY = Math.max(0, Math.min(newY, desktopRect.height - element.offsetHeight));
            element.style.left = `${newX}px`;
            element.style.top = `${newY}px`;
        };

        const endDrag = () => {
            isDragging = false;
            handle.style.cursor = 'grab';
            if (onDragEnd) onDragEnd();
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('touchend', onTouchEnd);
        };

        // Mouse Events
        const onMouseDown = (e) => {
            if (e.button !== 0) return;
            startDrag(e.clientX, e.clientY);
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp, { once: true });
        };
        const onMouseMove = (e) => drag(e.clientX, e.clientY);
        const onMouseUp = () => endDrag();

        // Touch Events
        const onTouchStart = (e) => {
            if (e.touches.length === 1) {
                // e.preventDefault(); // This can prevent scrolling on the page, use with caution.
                startDrag(e.touches[0].clientX, e.touches[0].clientY);
                document.addEventListener('touchmove', onTouchMove, { passive: false });
                document.addEventListener('touchend', onTouchEnd, { once: true });
            }
        };
        const onTouchMove = (e) => {
            if (e.touches.length === 1) {
                e.preventDefault(); // Prevent scroll while dragging
                drag(e.touches[0].clientX, e.touches[0].clientY);
            }
        };
        const onTouchEnd = () => endDrag();

        handle.addEventListener('mousedown', onMouseDown);
        handle.addEventListener('touchstart', onTouchStart);
    }

    function focus(element) {
        document.querySelectorAll('.window, .sticky-note').forEach(el => el.classList.remove('active'));
        element.classList.add('active');
        highestZIndex++;
        element.style.zIndex = highestZIndex;
    }

    function createWindow(appId, title, contentHTML, onWindowCreated) {
        const existingWindow = document.querySelector(`.window[data-app-id="${appId}"]`);
        if (existingWindow) { focus(existingWindow); return null; }
        const win = document.createElement('div');
        win.className = 'window';
        win.dataset.appId = appId;
        win.style.top = `${Math.floor(Math.random() * 100) + 50}px`;
        win.style.left = `${Math.floor(Math.random() * 200) + 150}px`;
        win.innerHTML = `<div class="title-bar"><div class="traffic-lights"><button class="traffic-light close"></button></div><span class="window-title">${title}</span></div><div class="window-body">${contentHTML}</div>`;
        desktopArea.appendChild(win);
        focus(win);
        makeDraggable(win, win.querySelector('.title-bar'));
        win.querySelector('.close').addEventListener('click', () => win.remove());
        win.addEventListener('mousedown', () => focus(win), true);
        if (onWindowCreated) onWindowCreated(win);
        return win;
    }

    let stickyNotes = [];
    const saveNotes = () => localStorage.setItem('jagan-sticky-notes', JSON.stringify(stickyNotes));

    function createStickyNote(noteData) {
        const noteEl = document.createElement('div');
        noteEl.className = 'sticky-note';
        noteEl.dataset.id = noteData.id;
        noteEl.style.left = noteData.left;
        noteEl.style.top = noteData.top;
        noteEl.innerHTML = `<div class="sticky-note-content" contenteditable="true">${noteData.content}</div><button class="sticky-note-delete">&times;</button>`;
        desktopArea.appendChild(noteEl);
        focus(noteEl);
        const updateNote = () => {
            const noteIndex = stickyNotes.findIndex(n => n.id == noteData.id);
            if (noteIndex === -1) return;
            stickyNotes[noteIndex].left = noteEl.style.left;
            stickyNotes[noteIndex].top = noteEl.style.top;
            stickyNotes[noteIndex].content = noteEl.querySelector('.sticky-note-content').innerHTML;
            saveNotes();
        };
        noteEl.querySelector('.sticky-note-content').addEventListener('blur', updateNote);
        noteEl.querySelector('.sticky-note-delete').addEventListener('click', () => {
            stickyNotes = stickyNotes.filter(n => n.id != noteData.id);
            saveNotes();
            noteEl.remove();
        });
        makeDraggable(noteEl, noteEl, updateNote);
        noteEl.addEventListener('mousedown', () => focus(noteEl), true);
    }

    function loadStickyNotes() {
        stickyNotes = JSON.parse(localStorage.getItem('jagan-sticky-notes') || '[]');
        stickyNotes.forEach(createStickyNote);
    }

    function openApp(appId) {
        const portfolioData = window.portfolioData;
        let title = '', contentHTML = '';

        switch (appId) {
            case 'stickynotes':
                const newNote = { id: Date.now(), content: 'Start typing...', top: '200px', left: '400px' };
                stickyNotes.push(newNote);
                createStickyNote(newNote);
                saveNotes();
                return; // Return early as it doesn't use the standard window
            case 'about-me-folder':
                title = 'AboutMe.txt';
                contentHTML = `<div class="app-textedit"><div class="textedit-header"><h2>A Little About Me</h2><p>By Jagan Coumar</p></div><div class="textedit-body"><div class="about-images"><img src="assets/images/about-1.jpg" alt="Placeholder image 1"><img src="assets/images/about-2.jpg" alt="Placeholder image 2"></div><p>Hello! I'm Jagan...</p></div></div>`;
                break;
            case 'projects-folder':
                title = 'Projects';
                if (!portfolioData) { contentHTML = '<p>Could not load project data.</p>'; break; }
                const renderProjectGrid = () => `<div class="app-finder"><div class="finder-grid">${portfolioData.portfolio_gallery.map(p => `<div class="finder-item" data-project-id="${p.id}"><img src="${p.thumbnail}" alt="${p.title}"><span>${p.title}</span></div>`).join('')}</div></div>`;
                contentHTML = renderProjectGrid();
                const onProjectsWindowCreated = (win) => {
                    const windowBody = win.querySelector('.window-body');
                    const renderProjectDetail = (project) => {
                        let currentImageIndex = 0;
                        const updateSlider = () => {
                            windowBody.innerHTML = `<div class="finder-detail-view"><button class="finder-back-btn text-click-animation">&lt; Back</button><h3>${project.title}</h3><div class="modal-slider"><img src="${project.images[currentImageIndex]}"></div><p>${project.description}</p></div>`;
                        };
                        updateSlider();
                    };
                    windowBody.addEventListener('click', e => {
                        const item = e.target.closest('.finder-item');
                        if (item) renderProjectDetail(portfolioData.portfolio_gallery.find(p => p.id === parseInt(item.dataset.projectId)));
                        if (e.target.closest('.finder-back-btn')) windowBody.innerHTML = renderProjectGrid();
                    });
                };
                createWindow(appId, title, contentHTML, onProjectsWindowCreated);
                return;
            case 'calendar':
                title = 'Calendar';
                contentHTML = `<div class="app-calendar"><div class="calendar-header"><h2>August 2025</h2>...</div></div>`; // content omitted for brevity
                createWindow(appId, title, contentHTML);
                break;
            case 'contact':
                title = 'Contact Card';
                contentHTML = `
                    <div class="app-contact">
                        <div class="contact-card-container">
                            <div class="contact-card">
                                <div class="card-face card-front">
                                    <div class="logo-jc">J.C.</div>
                                    <h2>Jagan Coumar</h2>
                                    <p>3D Artist & Content Creator</p>
                                </div>
                                <div class="card-face card-back">
                                    <h3>Contact Information</h3>
                                    <p><strong>Email:</strong> j.coumar@example.com</p>
                                    <p><strong>Website:</strong> jagan.coumar.com</p>
                                    <div class="contact-socials">
                                        <a href="#" target="_blank">Twitter</a> |
                                        <a href="#" target="_blank">Instagram</a> |
                                        <a href="#" target="_blank">LinkedIn</a>
                                    </div>
                                    <div class="qr-code">
                                        <img src="assets/icons/qr-placeholder.svg" alt="QR Code">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                createWindow(appId, title, contentHTML);
                break;
            case 'messages':
                title = 'Messages';
                contentHTML = `<div class="app-messages"><div class="message-list"></div><div class="typing-indicator-container"></div></div>`;
                const onMessagesWindowCreated = (win) => {
                    const messageList = win.querySelector('.message-list');
                    const typingIndicator = win.querySelector('.typing-indicator-container');
                    simulateConversation(messageList, typingIndicator);
                };
                createWindow(appId, title, contentHTML, onMessagesWindowCreated);
                return; // Use return because it has a custom callback
            case 'music':
                title = 'Music';
                contentHTML = `<div class="app-music-player">
                    <img src="assets/images/album-art.jpg" alt="Album Art" class="album-art">
                    <div class="track-info">
                        <div class="track-title">Creative Journey</div>
                        <div class="track-artist">Jagan Coumar</div>
                    </div>
                    <div class="progress-container">
                        <div class="time-display current-time">0:00</div>
                        <input type="range" class="progress-bar" value="0" min="0" max="100">
                        <div class="time-display total-time">0:00</div>
                    </div>
                    <div class="controls">
                        <button class="control-btn prev-btn">&laquo;</button>
                        <button class="control-btn play-pause-btn">&#9658;</button>
                        <button class="control-btn next-btn">&raquo;</button>
                    </div>
                    <audio class="music-player-audio" src="assets/audio/placeholder-music.mp3"></audio>
                </div>`;
                const onMusicWindowCreated = (win) => {
                    const audio = win.querySelector('.music-player-audio');
                    const playPauseBtn = win.querySelector('.play-pause-btn');
                    const progressBar = win.querySelector('.progress-bar');
                    const currentTimeEl = win.querySelector('.current-time');
                    const totalTimeEl = win.querySelector('.total-time');

                    const formatTime = (seconds) => {
                        const minutes = Math.floor(seconds / 60);
                        const secs = Math.floor(seconds % 60);
                        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
                    };

                    audio.addEventListener('loadedmetadata', () => {
                        progressBar.max = audio.duration;
                        totalTimeEl.textContent = formatTime(audio.duration);
                    });

                    audio.addEventListener('timeupdate', () => {
                        progressBar.value = audio.currentTime;
                        currentTimeEl.textContent = formatTime(audio.currentTime);
                    });

                    audio.addEventListener('play', () => { playPauseBtn.innerHTML = '&#10074;&#10074;'; });
                    audio.addEventListener('pause', () => { playPauseBtn.innerHTML = '&#9658;'; });

                    playPauseBtn.addEventListener('click', () => {
                        if (audio.paused) audio.play();
                        else audio.pause();
                    });

                    progressBar.addEventListener('input', (e) => {
                        audio.currentTime = e.target.value;
                    });
                };
                createWindow(appId, title, contentHTML, onMusicWindowCreated);
                return;
            case 'photos':
                title = 'Photos';
                if (!portfolioData || !portfolioData.portfolio_gallery) {
                    contentHTML = '<p>Could not load photo data.</p>';
                    break;
                }
                const images = portfolioData.portfolio_gallery.map(p => p.thumbnail);
                contentHTML = `
                    <div class="app-photos">
                        <div class="photos-carousel-container">
                            <div class="photos-carousel">
                                ${images.map(src => `<div class="carousel-item"><img src="${src}" alt="Gallery photo"></div>`).join('')}
                            </div>
                        </div>
                        <div class="carousel-nav">
                            <button class="carousel-prev-btn text-click-animation">&lt;</button>
                            <button class="carousel-next-btn text-click-animation">&gt;</button>
                        </div>
                    </div>
                `;
                const onPhotosWindowCreated = (win) => {
                    const carousel = win.querySelector('.photos-carousel');
                    const items = win.querySelectorAll('.carousel-item');
                    if (items.length === 0) return;

                    const prevBtn = win.querySelector('.carousel-prev-btn');
                    const nextBtn = win.querySelector('.carousel-next-btn');

                    let angle = 0;
                    const numItems = items.length;
                    const theta = 360 / numItems;

                    // Use a fixed width for calculation to avoid issues with offsetWidth before rendering
                    const itemWidth = 250;
                    const translateZ = (itemWidth / 2) / Math.tan(Math.PI / numItems);

                    items.forEach((item, i) => {
                        item.style.transform = `rotateY(${i * theta}deg) translateZ(${translateZ}px)`;
                    });

                    const rotateCarousel = () => {
                        carousel.style.transform = `translateZ(-${translateZ}px) rotateY(${angle}deg)`;
                    };

                    prevBtn.addEventListener('click', () => {
                        angle -= theta;
                        rotateCarousel();
                    });

                    nextBtn.addEventListener('click', () => {
                        angle += theta;
                        rotateCarousel();
                    });

                    rotateCarousel();
                };
                createWindow(appId, title, contentHTML, onPhotosWindowCreated);
                return;
            default:
                title = appId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                contentHTML = `<p>Content for ${title} coming soon.</p>`;
        }
        createWindow(appId, title, contentHTML);
    }

    function simulateConversation(messageList, typingIndicator) {
        const conversation = [
            { sender: 'them', text: 'Hey Jagan, saw your portfolio. Incredible stuff!', delay: 1000 },
            { sender: 'me', text: 'Thank you so much! I really appreciate you taking a look.', delay: 1500 },
            { sender: 'them', text: 'That macOS desktop thing is wild. How did you even build that?', typing: 2000, delay: 1000 },
            { sender: 'me', text: 'Haha, a lot of vanilla JavaScript and CSS! It was a fun challenge to replicate the feel of a real OS.', delay: 2000 },
            { sender: 'me', text: 'The goal was to create something more interactive than a standard blog.', delay: 1500 },
            { sender: 'them', text: 'Mission accomplished. It feels super polished.', typing: 1500, delay: 1000 },
            { sender: 'them', text: 'So what are you passionate about working on right now?', delay: 1000 },
            { sender: 'me', text: 'Right now, I\'m diving deeper into real-time 3D rendering on the web and exploring how that can merge with interactive storytelling.', delay: 3000 },
            { sender: 'them', text: 'Sounds amazing. We should definitely connect and talk more.', typing: 1000, delay: 1000 },
            { sender: 'me', text: 'Absolutely! My contact details are in the "Contact" app on the desktop. Looking forward to it!', delay: 1000 },
        ];

        let messageIndex = 0;

        const showTypingIndicator = () => {
            typingIndicator.innerHTML = `<div class="typing-bubble"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>`;
            messageList.scrollTop = messageList.scrollHeight;
        };

        const hideTypingIndicator = () => {
            typingIndicator.innerHTML = '';
        };

        const addMessage = () => {
            hideTypingIndicator();
            if (messageIndex >= conversation.length) return;

            const msg = conversation[messageIndex];
            const messageEl = document.createElement('div');
            messageEl.className = `message ${msg.sender}`;
            messageEl.textContent = msg.text;
            messageList.appendChild(messageEl);
            messageList.scrollTop = messageList.scrollHeight;

            messageIndex++;
            scheduleNextMessage();
        };

        const scheduleNextMessage = () => {
            if (messageIndex >= conversation.length) return;
            const nextMsg = conversation[messageIndex];

            setTimeout(() => {
                if (nextMsg.typing) {
                    showTypingIndicator();
                    setTimeout(addMessage, nextMsg.typing);
                } else {
                    addMessage();
                }
            }, nextMsg.delay);
        };

        setTimeout(scheduleNextMessage, 500); // Initial delay before conversation starts
    }

    document.addEventListener('dataLoaded', () => {
        document.querySelectorAll('.desktop-icon.draggable').forEach(icon => {
            makeDraggable(icon, icon);
            icon.addEventListener('dblclick', () => openApp(icon.id));
        });
        document.querySelectorAll('.dock-item').forEach(item => {
            if (item.dataset.app) item.addEventListener('click', () => openApp(item.dataset.app));
        });
        loadStickyNotes();
    });
});
