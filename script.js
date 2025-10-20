// -----------------------------
// Core UI interactions
// -----------------------------
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
menuToggle && menuToggle.addEventListener("click", () => sidebar.classList.toggle("active"));

// Dark mode: persistent with localStorage
const darkModeSwitch = document.getElementById("darkModeSwitch");
const body = document.body;
const DARK_KEY = "portfolio-dark-mode";

function applyDarkMode(isDark){
  body.classList.toggle("dark-mode", isDark);
  if (darkModeSwitch) darkModeSwitch.checked = isDark;
}
const saved = localStorage.getItem(DARK_KEY);
applyDarkMode(saved === "true");

// listen for toggle changes
if (darkModeSwitch) {
  darkModeSwitch.addEventListener("change", (e) => {
    const isDark = !!e.target.checked;
    applyDarkMode(isDark);
    localStorage.setItem(DARK_KEY, isDark);
  });
}

// -----------------------------
// About Me toggle
// -----------------------------
const aboutBtn = document.getElementById("btn-aboutme");
const infoDiv = document.getElementById("info");
if (aboutBtn) {
  aboutBtn.addEventListener("click", () => {
    infoDiv.classList.toggle("hide");
    aboutBtn.textContent = infoDiv.classList.contains("hide") ? "About Me" : "Show Less";
  });
}

// -----------------------------
// Modal logic (reusable)
// -----------------------------
const modals = document.querySelectorAll(".modal");
const viewBtnsExisting = document.querySelectorAll(".view-btn");
const closeBtns = document.querySelectorAll(".close");

// helper to open modal by id (used by existing modals)
function openModal(id){
  const m = document.getElementById(id);
  if (!m) return;
  m.style.display = "block";
  m.classList.add("show");
  m.setAttribute("aria-hidden","false");
  // trap focus (simple)
  const focusable = m.querySelectorAll("button, a, input, textarea");
  if (focusable && focusable[0]) focusable[0].focus();
}
function closeModal(el){
  el.style.display = "none";
  el.classList.remove("show");
  el.setAttribute("aria-hidden","true");
}

// wire existing view buttons (for old modals)
viewBtnsExisting.forEach(btn => {
  btn.addEventListener("click", (e) => {
    const parent = btn.closest(".project");
    const targetId = btn.getAttribute("aria-controls") || (parent && parent.dataset.modal);
    if (targetId) openModal(targetId);
  });
});

// close buttons for all modals (existing ones)
closeBtns.forEach(btn => {
  btn.addEventListener("click", (e) => {
    const modal = btn.closest(".modal");
    if (modal) {
      // reset any activity modal content if we close via these close buttons
      if (modal.id === "activityModal") {
        // handled below in activity close logic
      }
      closeModal(modal);
    }
  });
});

// click outside to close
window.addEventListener("click", (e) => {
  modals.forEach(m => {
    if (e.target === m) closeModal(m);
  });
});

// ESC key to close modals
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    modals.forEach(m => { if (m.style.display === "block") closeModal(m); });
  }
});

// -----------------------------
// Grocery List App (original – kept but we will not rely on it for Activities)
// -----------------------------
const addItemBtn = document.getElementById("addItemBtn");
const itemInput = document.getElementById("itemInput");
const groceryList = document.getElementById("groceryList");
const clearAllBtn = document.getElementById("clearAllBtn");
const searchInput = document.getElementById("searchInput");

function saveItems(){
  const items = [];
  if (!groceryList) return;
  groceryList.querySelectorAll("li").forEach(li => {
    const text = li.querySelector(".item-text")?.textContent || "";
    const done = li.classList.contains("completed");
    items.push({ text, done });
  });
  localStorage.setItem("groceryItems", JSON.stringify(items));
}

function createItem(text, done = false){
  if (!groceryList) return;
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = text;
  span.classList.add("item-text");
  if (done) li.classList.add("completed");
  span.addEventListener("click", () => { li.classList.toggle("completed"); saveItems(); });
  const removeBtn = document.createElement("button");
  removeBtn.textContent = "✖";
  removeBtn.className = "remove-btn";
  removeBtn.addEventListener("click", () => { li.remove(); saveItems(); });
  li.append(span, removeBtn);
  groceryList.append(li);
}

function loadItems(){
  const items = JSON.parse(localStorage.getItem("groceryItems")) || [];
  items.forEach(i => createItem(i.text, i.done));
}

if (addItemBtn && itemInput && groceryList) {
  addItemBtn.addEventListener("click", () => {
    const v = itemInput.value.trim();
    if (!v) return;
    createItem(v);
    saveItems();
    itemInput.value = "";
    itemInput.focus();
  });
  itemInput.addEventListener("keypress", (e) => { if (e.key === "Enter") addItemBtn.click(); });
  clearAllBtn && clearAllBtn.addEventListener("click", () => { groceryList.innerHTML = ""; localStorage.removeItem("groceryItems"); });
  searchInput && searchInput.addEventListener("input", () => {
    const val = searchInput.value.toLowerCase();
    groceryList.querySelectorAll("li").forEach(li => { li.style.display = li.textContent.toLowerCase().includes(val) ? "flex" : "none"; });
  });
  loadItems();
}

// -----------------------------
// Contact form (EmailJS) - replace placeholders with your keys
// -----------------------------
(function(){
  try {
    emailjs.init("YOUR_PUBLIC_KEY"); // replace with your EmailJS public key
  } catch (err) {
    // emailjs not available — ignore quietly
    // console.warn("EmailJS not initialized", err);
  }
})();

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!formStatus) return;
    formStatus.textContent = "Sending...";
    const payload = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      message: document.getElementById("message").value
    };

    // Attempt to send via EmailJS if configured
    if (window.emailjs && emailjs.send) {
      emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", payload)
        .then(() => {
          formStatus.textContent = "✅ Message sent successfully!";
          contactForm.reset();
        }, (error) => {
          formStatus.textContent = "❌ Failed to send message. Try again later.";
          console.error("EmailJS Error:", error);
        });
    } else {
      // fallback: show preview (useful during development)
      formStatus.textContent = "⚠️ EmailJS not configured. Message preview shown in console.";
      console.log("Contact submit (preview):", payload);
      contactForm.reset();
    }
  });
}

// -----------------------------
// Small accessibility improvements: focus outlines for keyboard users
// -----------------------------
window.addEventListener('keydown', function(e) {
  if (e.key === 'Tab') document.documentElement.classList.add('user-is-tabbing');
});
// -----------------------------
// HOME PAGE SLIDER (kept if present)
// -----------------------------
const slides = document.querySelectorAll('.slide');
const nextBtn = document.querySelector('.next');
const prevBtn = document.querySelector('.prev');
const dotsContainer = document.querySelector('.slider-dots');

let currentSlide = 0;
let slideInterval;
const autoPlayDelay = 5000; // 5 seconds

// create dots dynamically
if (slides.length && dotsContainer) {
  slides.forEach((_, idx) => {
    const dot = document.createElement('span');
    dot.classList.add('dot');
    if (idx === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(idx));
    dotsContainer.appendChild(dot);
  });
}
const dots = document.querySelectorAll('.dot');

function showSlide(index) {
  slides.forEach((s, i) => {
    s.classList.toggle('active', i === index);
    if (dots[i]) dots[i].classList.toggle('active', i === index);
  });
  currentSlide = index;
}

function nextSlide() {
  const nextIndex = (currentSlide + 1) % slides.length;
  showSlide(nextIndex);
}

function prevSlide() {
  const prevIndex = (currentSlide - 1 + slides.length) % slides.length;
  showSlide(prevIndex);
}

function goToSlide(index) {
  showSlide(index);
  resetAutoPlay();
}

function startAutoPlay() {
  slideInterval = setInterval(nextSlide, autoPlayDelay);
}

function resetAutoPlay() {
  clearInterval(slideInterval);
  startAutoPlay();
}

// event listeners
nextBtn && nextBtn.addEventListener('click', nextSlide);
prevBtn && prevBtn.addEventListener('click', prevSlide);

// pause auto-play on hover
const slider = document.querySelector('.hero-slider');
if (slider) {
  slider.addEventListener('mouseenter', () => clearInterval(slideInterval));
  slider.addEventListener('mouseleave', startAutoPlay);
}
startAutoPlay();

// ==============================
// Activities: single modal handler and Grocery List (modal) logic
// ==============================
(function() {
  // Elements
  const activityBtns = document.querySelectorAll('.projects-section .project .view-btn, #activities .project .view-btn, .project .view-btn');
  // Fallback: select all view-btns inside activities section reliably:
  const activityButtons = document.querySelectorAll('#activities .view-btn');

  const activityModal = document.getElementById('activityModal');
  const activityFrame = document.getElementById('activityModalFrame');
  const activityTitle = document.getElementById('activityModalTitle');
  const activityGrocery = document.getElementById('activityGrocery');

  const act_addItemBtn = document.getElementById('act_addItemBtn');
  const act_itemInput = document.getElementById('act_itemInput');
  const act_qtyInput = document.getElementById('act_qtyInput');
  const act_groceryList = document.getElementById('act_groceryList');
  const act_clearAllBtn = document.getElementById('act_clearAllBtn');

  const activityCloseBtns = document.querySelectorAll('.activity-close');

  // Utility: show modal
  function openActivityModal() {
    if (!activityModal) return;
    activityModal.style.display = 'block';
    activityModal.classList.add('show');
    activityModal.setAttribute('aria-hidden', 'false');
  }
  function closeActivityModal() {
    if (!activityModal) return;
    activityModal.style.display = 'none';
    activityModal.classList.remove('show');
    activityModal.setAttribute('aria-hidden', 'true');
    // cleanup
    if (activityFrame) activityFrame.src = '';
    if (activityGrocery) {
      resetActGrocery();
      activityGrocery.classList.add('hidden');
      activityFrame.style.display = 'block';
    }
  }

  // Attach click on all activity view buttons in activities section
  activityButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-src');
      const title = btn.getAttribute('data-title') || 'Activity';
      activityTitle.textContent = title;

      if (src === 'grocery') {
        // show grocery UI in modal (glass look)
        if (activityFrame) activityFrame.style.display = 'none';
        activityGrocery.classList.remove('hidden');
        // ensure grocery reset on open
        resetActGrocery();
      } else {
        // load iframe
        activityGrocery.classList.add('hidden');
        if (activityFrame) {
          activityFrame.style.display = 'block';
          activityFrame.src = src;
        }
      }
      openActivityModal();
    });
  });

  // Click handlers to close (activity modal)
  activityCloseBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      closeActivityModal();
    });
  });

  // Close when clicking outside modal content
  window.addEventListener('click', (e) => {
    if (e.target === activityModal) {
      closeActivityModal();
    }
  });

  // ESC key closes
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activityModal && activityModal.style.display === 'block') closeActivityModal();
    }
  });

  // --- Grocery app (modal) logic that resets on close ---
  function createActItem(name, qty) {
    const li = document.createElement('li');
    li.innerHTML = `<span>${name} (x${qty})</span><button class="remove-btn" title="Delete">✖</button>`;
    // toggle active highlight when clicking li (except when clicking remove)
    li.addEventListener('click', (ev) => {
      if (ev.target && ev.target.classList.contains('remove-btn')) return;
      li.classList.toggle('active');
    });
    // remove handler
    li.querySelector('.remove-btn').addEventListener('click', (ev) => {
      ev.stopPropagation();
      li.remove();
    });
    act_groceryList.appendChild(li);
  }

  function resetActGrocery() {
    if (act_groceryList) act_groceryList.innerHTML = '';
    if (act_itemInput) act_itemInput.value = '';
    if (act_qtyInput) act_qtyInput.value = '1';
  }

  if (act_addItemBtn) {
    act_addItemBtn.addEventListener('click', () => {
      const name = act_itemInput.value.trim();
      const qty = parseInt(act_qtyInput.value) || 1;
      if (!name) return;
      createActItem(name, qty);
      act_itemInput.value = '';
      act_qtyInput.value = '1';
      act_itemInput.focus();
    });
    // add on Enter
    if (act_itemInput) {
      act_itemInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') act_addItemBtn.click();
      });
    }
    if (act_qtyInput) {
      act_qtyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') act_addItemBtn.click();
      });
    }
  }

  if (act_clearAllBtn) {
    act_clearAllBtn.addEventListener('click', () => {
      if (confirm('Clear all items?')) resetActGrocery();
    });
  }



})();