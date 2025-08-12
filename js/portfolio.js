document.addEventListener('DOMContentLoaded', () => {
    const portfolioSection = document.getElementById('portfolio-section');
    if (!portfolioSection) return; // Only run if the portfolio section exists

    // --- Preloader Logic ---
    const preloader = document.getElementById('preloader');
    const preloaderText = document.querySelector('.preloader-text');
    const preloaderContent = "Jagan Coumar";
    let i = 0;
    if (preloader && preloaderText) {
        (function typeWriter() {
            if (i < preloaderContent.length) {
                preloaderText.innerHTML += preloaderContent.charAt(i++);
                setTimeout(typeWriter, 80);
            }
        })();
        setTimeout(() => preloader.classList.add('hidden'), 1200);
    }

    // --- Dynamic Role Text Logic ---
    const roleTextElement = document.querySelector('.role-text');
    if (roleTextElement) {
        const roles = ["3D Generalist", "Video Editor", "Poster Designer", "Content Creator", "Graphic Designer"];
        let roleIndex = 0;
        setInterval(() => {
            roleTextElement.classList.add('fade-out');
            setTimeout(() => {
                roleIndex = (roleIndex + 1) % roles.length;
                roleTextElement.textContent = roles[roleIndex];
                roleTextElement.classList.remove('fade-out');
                roleTextElement.classList.add('fade-in');
                setTimeout(() => roleTextElement.classList.remove('fade-in'), 500);
            }, 500);
        }, 2000);
    }

    // --- Modal and Gallery Logic ---
    const modalContainer = document.getElementById('modal-container');
    const modalBody = document.getElementById('modal-body');

    function openModal() {
        if (!modalContainer) return;
        modalContainer.classList.add('show');
        modalContainer.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        if (!modalContainer) return;
        modalContainer.classList.remove('show');
        modalContainer.setAttribute('aria-hidden', 'true');
        modalBody.innerHTML = '';
    }

    if (modalContainer) {
        document.getElementById('modal-close').addEventListener('click', closeModal);
        document.getElementById('modal-overlay').addEventListener('click', closeModal);
        document.addEventListener('keydown', e => e.key === 'Escape' && closeModal());
    }

    // --- Initialize Portfolio Components on Data Load ---
    document.addEventListener('dataLoaded', () => {
        const portfolioData = window.portfolioData;
        if (!portfolioData) return;
        initWhatImDoingModals(portfolioData);
        initResumeModal();
        renderGallery(portfolioData.portfolio_gallery);
        initGalleryFilter(portfolioData);
        initGalleryModals(portfolioData);
    });

    document.addEventListener('dataError', () => {
        const galleryGrid = document.querySelector('.gallery-grid');
        if (galleryGrid) galleryGrid.innerHTML = '<p style="color: var(--color-gold);">Failed to load portfolio projects.</p>';
    });

    function initWhatImDoingModals(portfolioData) {
        document.querySelectorAll('#what-im-doing .plus-icon').forEach((button, index) => {
            button.addEventListener('click', () => {
                const cardData = portfolioData.what_im_doing[index];
                if (!cardData || !cardData.images.length) return;
                let currentImageIndex = 0;
                const updateSlider = () => {
                    modalBody.innerHTML = `
                        <div class="modal-slider">
                            <img src="${cardData.images[currentImageIndex]}" alt="${cardData.title} example ${currentImageIndex + 1}">
                            ${cardData.images.length > 1 ? `<button class="slider-nav prev">&lt;</button><button class="slider-nav next">&gt;</button>` : ''}
                        </div>`;
                    if (cardData.images.length > 1) {
                        modalBody.querySelector('.prev').addEventListener('click', () => { currentImageIndex = (currentImageIndex - 1 + cardData.images.length) % cardData.images.length; updateSlider(); });
                        modalBody.querySelector('.next').addEventListener('click', () => { currentImageIndex = (currentImageIndex + 1) % cardData.images.length; updateSlider(); });
                    }
                };
                updateSlider();
                openModal();
            });
        });
    }

    function initResumeModal() {
        document.getElementById('view-resume').addEventListener('click', () => {
            modalBody.innerHTML = `<div class="modal-pdf-viewer"><iframe src="assets/Jagan_Coumar_Resume.pdf" title="Jagan Coumar's Resume"></iframe></div>`;
            openModal();
        });
    }

    const galleryGrid = document.querySelector('.gallery-grid');
    function renderGallery(items) {
        if (!galleryGrid) return;
        galleryGrid.innerHTML = items.map(item => `
            <div class="gallery-item" data-id="${item.id}">
                <img src="${item.thumbnail}" alt="${item.title}">
                <div class="gallery-item-overlay"><h4>${item.title}</h4><p>${item.category}</p></div>
            </div>`).join('');
        imagesLoaded(galleryGrid, applyMasonryLayout);
    }

    function applyMasonryLayout() {
        if (!galleryGrid || galleryGrid.children.length === 0) return;
        const items = Array.from(galleryGrid.children);
        const gridWidth = galleryGrid.offsetWidth;
        const itemWidth = items[0].offsetWidth;
        const gap = 24;
        const columns = Math.max(1, Math.floor(gridWidth / (itemWidth + gap)));
        const colHeights = Array(columns).fill(0);
        items.forEach(item => {
            const minHeight = Math.min(...colHeights);
            const colIndex = colHeights.indexOf(minHeight);
            item.style.left = `${colIndex * (itemWidth + gap)}px`;
            item.style.top = `${minHeight}px`;
            colHeights[colIndex] += item.offsetHeight + gap;
        });
        galleryGrid.style.height = `${Math.max(...colHeights)}px`;
    }

    function initGalleryFilter(portfolioData) {
        document.querySelectorAll('.filter-btn').forEach(button => {
            button.addEventListener('click', () => {
                document.querySelector('.filter-btn.active').classList.remove('active');
                button.classList.add('active');
                const filter = button.dataset.filter;
                const filteredItems = filter === 'all' ? portfolioData.portfolio_gallery : portfolioData.portfolio_gallery.filter(item => item.category === filter);
                renderGallery(filteredItems);
            });
        });
    }

    function initGalleryModals(portfolioData) {
        galleryGrid.addEventListener('click', (e) => {
            const itemElement = e.target.closest('.gallery-item');
            if (!itemElement) return;
            const itemData = portfolioData.portfolio_gallery.find(p => p.id === parseInt(itemElement.dataset.id));
            if (!itemData) return;
            let currentImageIndex = 0;
            const updateSlider = () => {
                modalBody.innerHTML = `
                    <div class="modal-gallery-details">
                        <div class="modal-slider">
                            <img src="${itemData.images[currentImageIndex]}" alt="${itemData.title} image ${currentImageIndex + 1}">
                            ${itemData.images.length > 1 ? `<button class="slider-nav prev">&lt;</button><button class="slider-nav next">&gt;</button>` : ''}
                        </div>
                        <h3>${itemData.title}</h3><p>${itemData.description}</p>
                    </div>`;
                if (itemData.images.length > 1) {
                    modalBody.querySelector('.prev').addEventListener('click', (ev) => { ev.stopPropagation(); currentImageIndex = (currentImageIndex - 1 + itemData.images.length) % itemData.images.length; updateSlider(); });
                    modalBody.querySelector('.next').addEventListener('click', (ev) => { ev.stopPropagation(); currentImageIndex = (currentImageIndex + 1) % itemData.images.length; updateSlider(); });
                }
            };
            updateSlider();
            openModal();
        });
    }

    function imagesLoaded(container, callback) {
        const images = [...container.querySelectorAll('img')];
        if (!images.length) { callback(); return; }
        let loadedCount = 0;
        images.forEach(img => {
            const onComplete = () => {
                loadedCount++;
                if (loadedCount === images.length) callback();
            };
            if (img.complete) onComplete();
            else {
                img.onload = onComplete;
                img.onerror = onComplete;
            }
        });
    }

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(applyMasonryLayout, 200);
    });
});
