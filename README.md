# Personal Portfolio Website for Jagan Coumar

This repository contains the complete source code for a sophisticated, production-ready personal portfolio website. It was built by Jules, a senior full-stack web developer AI.

## Project Overview

The website is composed of two main sections:
1.  **Traditional Portfolio**: A professional, black-and-gold themed section to showcase work, including an interactive gallery and resume viewer.
2.  **Interactive "Scrap" Section**: A unique, macOS-style desktop environment that replaces a standard blog, featuring multiple functional applications like a music player, messages simulator, and photo carousel.

## Technical Standards

-   **HTML5**: Semantic and accessible (WCAG 2.1 AA compliant).
-   **CSS3**: Modern, responsive, and animated using custom properties, flexbox, and grid.
-   **JavaScript**: All functionality is implemented in vanilla JavaScript (ES6+).
-   **No Dependencies**: The project is self-contained and requires no external libraries or build tools.

## Setup Instructions

This project is designed for simplicity. No compilation or build step is required.

1.  **Provide Assets**: Populate the `/assets/` directory with your own files according to the `Asset Requirements` list below.
2.  **Update Data**: Modify `data/portfolio-data.json` to include your project details, categories, and image paths.
3.  **Open in Browser**: Open the `index.html` file in any modern web browser.

## Asset Requirements

The following placeholder assets have been used. You will need to replace them with your own files. The paths are relative to the project root.

**Portfolio Section:**
-   `assets/icons/favicon.ico`: Your website's favicon.
-   `assets/images/profile-pic.png`: Your main profile picture (recommended 200x200px or larger).
-   `assets/Jagan_Coumar_Resume.pdf`: Your resume PDF file.

**Portfolio & "What I'm Doing" Images:**
-   All image paths inside `data/portfolio-data.json` need to point to valid image files within the `assets/images/` directory. The current placeholder is `assets/images/placeholder.jpg`. You should create your own images for each project and card.

**"Scrap" Section Apps:**
-   `assets/images/about-1.jpg`, `assets/images/about-2.jpg`: Two personal photos for the "About Me" app.
-   `assets/audio/placeholder-music.mp3`: A music file for the "About Me" and "Music" apps.
-   `assets/images/album-art.jpg`: Album artwork for the "Music" app (recommended 500x500px).
-   The custom folder and application icons in `assets/icons/` can be kept, but you can replace them if you wish.

## Browser Compatibility Checklist

The website has been developed and tested to be compatible with the latest versions of the following browsers:
-   [x] Google Chrome
-   [x] Mozilla Firefox
-   [x] Apple Safari
-   [x] Microsoft Edge
