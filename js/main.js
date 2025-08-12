document.addEventListener('DOMContentLoaded', () => {

    // --- Global Data Fetching ---
    async function fetchPortfolioData() {
        try {
            const response = await fetch('data/portfolio-data.json');
            if (!response.ok) throw new Error('Network response was not ok.');
            window.portfolioData = await response.json();
            // Dispatch a custom event to notify other scripts that data is ready
            document.dispatchEvent(new Event('dataLoaded'));
        } catch (error) {
            console.error('Failed to fetch portfolio data:', error);
            document.dispatchEvent(new Event('dataError'));
        }
    }
    fetchPortfolioData();


    // --- Universal Click Animation ---
    // Using event delegation for dynamically added elements
    document.body.addEventListener('mousedown', (e) => {
        const clickable = e.target.closest('a, button');
        if (clickable) {
            clickable.classList.add('text-click-animation', 'clicked');
        }
    });
     document.body.addEventListener('mouseup', (e) => {
        const clickable = e.target.closest('a, button');
        if (clickable) {
            clickable.classList.remove('clicked');
        }
    });
    document.body.addEventListener('mouseleave', (e) => {
        const clickable = e.target.closest('a, button');
         if (clickable && clickable.classList.contains('clicked')) {
            clickable.classList.remove('clicked');
        }
    }, true);


    // --- Section Navigation ---
    const portfolioSection = document.getElementById('portfolio-section');
    const scrapSection = document.getElementById('scrap-section');
    // Be more specific with selectors to avoid conflicts
    const headerNav = document.querySelector('#portfolio-section header nav');
    if (headerNav) {
        const portfolioLink = headerNav.querySelector('a:first-child');
        const scrapLink = headerNav.querySelector('a:last-child');

        function showPortfolio() {
            portfolioSection.style.display = 'block';
            scrapSection.style.display = 'none';
            portfolioLink.classList.add('active');
            scrapLink.classList.remove('active');
        }

        function showScrap() {
            portfolioSection.style.display = 'none';
            scrapSection.style.display = 'block';
            portfolioLink.classList.remove('active');
            scrapLink.classList.add('active');
        }

        if (portfolioLink && scrapLink && portfolioSection && scrapSection) {
            portfolioLink.addEventListener('click', (e) => {
                e.preventDefault();
                showPortfolio();
            });

            scrapLink.addEventListener('click', (e) => {
                e.preventDefault();
                showScrap();
            });

            portfolioLink.classList.add('active');
        }
    }
});
