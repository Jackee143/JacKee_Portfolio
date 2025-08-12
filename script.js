'use strict';



// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }



// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });



// testimonials variables
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

// modal variable
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

// modal toggle function
const testimonialsModalFunc = function () {
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
}

// add click event to all modal items
for (let i = 0; i < testimonialsItem.length; i++) {

  testimonialsItem[i].addEventListener("click", function () {

    modalImg.src = this.querySelector("[data-testimonials-avatar]").src;
    modalImg.alt = this.querySelector("[data-testimonials-avatar]").alt;
    modalTitle.innerHTML = this.querySelector("[data-testimonials-title]").innerHTML;
    modalText.innerHTML = this.querySelector("[data-testimonials-text]").innerHTML;

    testimonialsModalFunc();

  });

}

// add click event to modal close button
modalCloseBtn.addEventListener("click", testimonialsModalFunc);
overlay.addEventListener("click", testimonialsModalFunc);



// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () { elementToggleFunc(this); });

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    elementToggleFunc(select);
    filterFunc(selectedValue);

  });
}

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {

  for (let i = 0; i < filterItems.length; i++) {

    if (selectedValue === "all") {
      filterItems[i].classList.add("active");
    } else if (selectedValue === filterItems[i].dataset.category) {
      filterItems[i].classList.add("active");
    } else {
      filterItems[i].classList.remove("active");
    }

  }

}

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {

  filterBtn[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    filterFunc(selectedValue);

    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;

  });

}


// === Expand Buttons for Services ===
const expandData = {
  "3d-generalist": {
    title: "3D Generalist",
    text: "I create detailed 3D models, animations, and realistic renderings, blending creativity with technical expertise."
  },
  "video-editor": {
    title: "Video Editor",
    text: "Transforming raw footage into impactful visual narratives with smooth transitions, sound design, and color grading."
  },
  "poster-designer": {
    title: "Poster Designer",
    text: "Designing striking visuals that communicate ideas clearly and capture attention instantly."
  },
  "content-creator": {
    title: "Content Creator",
    text: "Crafting engaging content for digital platforms that resonates with audiences and boosts brand presence."
  }
};

const expandModal = document.getElementById("expand-modal");
const expandTitle = document.getElementById("expand-title");
const expandText = document.getElementById("expand-text");
const expandClose = document.getElementById("expand-close");

document.querySelectorAll(".expand-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const data = expandData[btn.dataset.expand];
    expandTitle.textContent = data.title;
    expandText.textContent = data.text;
    expandModal.classList.add("active");
  });
});

expandClose.addEventListener("click", () => {
  expandModal.classList.remove("active");
});

expandModal.addEventListener("click", (e) => {
  if (e.target === expandModal) {
    expandModal.classList.remove("active");
  }
});

// contact form variables
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

// add event to all form input field
for (let i = 0; i < formInputs.length; i++) {
  formInputs[i].addEventListener("input", function () {

    // check form validation
    if (form.checkValidity()) {
      formBtn.removeAttribute("disabled");
    } else {
      formBtn.setAttribute("disabled", "");
    }

  });
}



// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// add event to all nav link
for (let i = 0; i < navigationLinks.length; i++) {
  navigationLinks[i].addEventListener("click", function () {

    for (let i = 0; i < pages.length; i++) {
      if (this.innerHTML.toLowerCase() === pages[i].dataset.page) {
        pages[i].classList.add("active");
        navigationLinks[i].classList.add("active");
        window.scrollTo(0, 0);
      } else {
        pages[i].classList.remove("active");
        navigationLinks[i].classList.remove("active");
      }
    }

  });
}
// === PRELOADER REMOVE ===
window.addEventListener("load", () => {
  document.body.classList.add("loaded");
});
// === SCRAP Desktop Interactions ===
function makeDraggable(el) {
  let offsetX, offsetY, isDown = false;

  el.addEventListener('mousedown', e => {
    isDown = true;
    offsetX = e.clientX - el.offsetLeft;
    offsetY = e.clientY - el.offsetTop;
    el.style.zIndex = 1000;
  });

  document.addEventListener('mouseup', () => isDown = false);
  document.addEventListener('mousemove', e => {
    if (isDown) {
      el.style.left = (e.clientX - offsetX) + 'px';
      el.style.top = (e.clientY - offsetY) + 'px';
    }
  });
}

document.querySelectorAll('.scrap-folder, .scrap-note').forEach(el => makeDraggable(el));

document.getElementById('scrap-time').textContent = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

document.querySelectorAll('.scrap-folder').forEach(folder => {
  folder.addEventListener('dblclick', () => {
    const win = document.createElement('div');
    win.className = 'scrap-window';
    win.innerHTML = `
      <div class="scrap-window-top">
        <span>${folder.textContent}</span>
        <button class="scrap-close">×</button>
      </div>
      <div class="scrap-window-body">Content for ${folder.textContent}</div>
    `;
    document.getElementById('scrap-windows').appendChild(win);
    win.querySelector('.scrap-close').onclick = () => win.remove();
  });
});
// === PRELOADER REMOVE ===
window.addEventListener("load", () => {
  document.body.classList.add("loaded");
});
