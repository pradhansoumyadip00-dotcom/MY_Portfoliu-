/**
 * Soumyadip Pradhan - Professional Personal Portfolio
 * 10-Theme Color Switcher, 3D Tilt, Typewriter, Counters, Skills Filter, ScrollSpy, Spotlight, & AI Chatbot
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();
  initNavigation();
  initTypewriter();
  initCounters();
  initSkillsFilter();
  initScrollSpy();
  initTiltEffect();
  initSpotlightEffect();
  initAboutTabs();
  initContactForm();
  initBackToTop();
  initScrollReveal();
  initAIChatbot();
});

/* --------------------------------------------------------------------------
   1. 10 Curated Color Themes Switcher
   -------------------------------------------------------------------------- */
const THEMES = [
  { id: 'ink-wash', name: 'Ink wash', desc: 'Gray monochromatic, clean & focused' },
  { id: 'neutral-elegance', name: 'Neutral elegance', desc: 'Serene luxury beige, gray & brown' },
  { id: 'jade-pebble', name: 'Jade pebble morning', desc: 'Cool tranquil green & nature' },
  { id: 'woodland', name: 'Woodland', desc: 'Calming brown with chartreuse pop' },
  { id: 'driftwood-pearl', name: 'Driftwood pearl morning', desc: 'Warm rose gold, brown & soft pink' },
  { id: 'graphite', name: 'Graphite', desc: 'Cool gray, blue & gentle contrast' },
  { id: 'urban-slate', name: 'Urban slate', desc: 'Foggy cityscape, serene slate gray' },
  { id: 'pearl', name: 'Pearl', desc: 'Warm pearl, chocolate & purple accent' },
  { id: 'vichy', name: 'Vichy', desc: 'Crisp soft gray with vibrant teal' },
  { id: 'sorbet', name: 'Sorbet', desc: 'Cozy muted browns & soft pastel sage' },
];

function initThemeSwitcher() {
  const modal = document.getElementById('palette-modal');
  const openButtons = document.querySelectorAll('.open-palette-btn');
  const closeButton = document.getElementById('close-palette-btn');
  const backdrop = document.getElementById('palette-backdrop');
  const currentThemeLabels = document.querySelectorAll('.current-theme-label');
  const swatchButtons = document.querySelectorAll('.theme-swatch-btn');

  const savedTheme = localStorage.getItem('portfolio-color-theme') || 'pearl';
  applyTheme(savedTheme);

  function applyTheme(themeId) {
    const validTheme = THEMES.some(t => t.id === themeId) ? themeId : 'pearl';
    document.documentElement.setAttribute('data-theme', validTheme);
    localStorage.setItem('portfolio-color-theme', validTheme);

    const themeObj = THEMES.find(t => t.id === validTheme) || THEMES[7];

    currentThemeLabels.forEach(label => {
      label.textContent = themeObj.name;
    });

    swatchButtons.forEach(btn => {
      const btnTheme = btn.getAttribute('data-theme-id');
      const checkIcon = btn.querySelector('.theme-check-icon');
      if (btnTheme === validTheme) {
        btn.classList.add('active-theme');
        if (checkIcon) checkIcon.classList.remove('hidden');
      } else {
        btn.classList.remove('active-theme');
        if (checkIcon) checkIcon.classList.add('hidden');
      }
    });
  }

  swatchButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const themeId = btn.getAttribute('data-theme-id');
      applyTheme(themeId);
    });
  });

  function openModal() {
    if (!modal) return;
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
      modal.classList.remove('opacity-0', 'pointer-events-none');
    });
    document.body.classList.add('overflow-hidden');
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => {
      modal.classList.add('hidden');
    }, 200);
    document.body.classList.remove('overflow-hidden');
  }

  openButtons.forEach(btn => btn.addEventListener('click', openModal));
  if (closeButton) closeButton.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   2. Dynamic Typewriter Effect in Hero
   -------------------------------------------------------------------------- */
function initTypewriter() {
  const target = document.getElementById('hero-typewriter');
  if (!target) return;

  const roles = [
    "Aspiring AI Engineer & Developer",
    "B.Tech CSE (AI & ML) Student",
    "Passionate Problem Solver",
    "Data-Driven Solution Builder"
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  const typeSpeed = 75;
  const deleteSpeed = 35;
  const pauseTime = 1800;

  function type() {
    const currentRole = roles[roleIdx];

    if (!isDeleting) {
      target.textContent = currentRole.substring(0, charIdx + 1);
      charIdx++;
      if (charIdx === currentRole.length) {
        isDeleting = true;
        setTimeout(type, pauseTime);
        return;
      }
    } else {
      target.textContent = currentRole.substring(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
      }
    }

    setTimeout(type, isDeleting ? deleteSpeed : typeSpeed);
  }

  type();
}

/* --------------------------------------------------------------------------
   3. Animated Stat Counters in About Me
   -------------------------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll('.stat-counter');
  if (counters.length === 0) return;

  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(el => {
          const target = parseFloat(el.getAttribute('data-target'));
          const isDecimal = target % 1 !== 0;
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 1600;
          const startTime = performance.now();

          function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentVal = easeOut * target;

            el.textContent = (isDecimal ? currentVal.toFixed(2) : Math.floor(currentVal)) + suffix;

            if (progress < 1) {
              requestAnimationFrame(updateCounter);
            } else {
              el.textContent = (isDecimal ? target.toFixed(2) : target) + suffix;
            }
          }

          requestAnimationFrame(updateCounter);
        });
      }
    });
  }, { threshold: 0.25 });

  const aboutSection = document.getElementById('about');
  if (aboutSection) observer.observe(aboutSection);
}

/* --------------------------------------------------------------------------
   4. Interactive About Me Tab Switcher
   -------------------------------------------------------------------------- */
function initAboutTabs() {
  const tabBtns = document.querySelectorAll('.about-tab-btn');
  const tabPanes = document.querySelectorAll('.about-tab-pane');

  if (tabBtns.length === 0 || tabPanes.length === 0) return;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.style.backgroundColor = 'transparent';
        b.style.color = 'var(--text-secondary)';
        b.style.fontWeight = '500';
      });

      btn.classList.add('active');
      btn.style.backgroundColor = 'var(--accent-tint)';
      btn.style.color = 'var(--accent-text)';
      btn.style.fontWeight = '600';

      tabPanes.forEach(pane => {
        if (pane.getAttribute('id') === `tab-${targetTab}`) {
          pane.classList.remove('hidden');
          requestAnimationFrame(() => {
            pane.style.opacity = '1';
            pane.style.transform = 'translateY(0)';
          });
        } else {
          pane.style.opacity = '0';
          pane.style.transform = 'translateY(8px)';
          setTimeout(() => {
            pane.classList.add('hidden');
          }, 150);
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   5. Interactive Spotlight Card Glow
   -------------------------------------------------------------------------- */
function initSpotlightEffect() {
  const spotlightCards = document.querySelectorAll('.spotlight-card');
  if (spotlightCards.length === 0) return;

  spotlightCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* --------------------------------------------------------------------------
   6. Interactive Skills Category Filter
   -------------------------------------------------------------------------- */
function initSkillsFilter() {
  const filterBtns = document.querySelectorAll('.skill-filter-btn');
  const skillCards = document.querySelectorAll('.skill-category-card');

  if (filterBtns.length === 0 || skillCards.length === 0) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.style.backgroundColor = 'var(--bg-card)';
        b.style.color = 'var(--text-secondary)';
        b.style.borderColor = 'var(--border-subtle)';
      });

      btn.style.backgroundColor = 'var(--accent-primary)';
      btn.style.color = 'var(--btn-text)';
      btn.style.borderColor = 'var(--accent-primary)';

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'block';
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0) scale(1)';
          });
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px) scale(0.98)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   7. Interactive 3D Card Tilt Effect
   -------------------------------------------------------------------------- */
function initTiltEffect() {
  const tiltCards = document.querySelectorAll('.tilt-card');
  if (tiltCards.length === 0) return;

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}

/* --------------------------------------------------------------------------
   8. Navigation & Mobile Drawer
   -------------------------------------------------------------------------- */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIcon = document.getElementById('menu-icon');
  const closeIcon = document.getElementById('close-icon');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('shadow-md');
    } else {
      navbar.classList.remove('shadow-md');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (menuBtn && mobileMenu) {
    let isOpen = false;

    const toggleMenu = (openState) => {
      isOpen = typeof openState === 'boolean' ? openState : !isOpen;
      menuBtn.setAttribute('aria-expanded', isOpen.toString());

      if (isOpen) {
        mobileMenu.classList.remove('hidden');
        requestAnimationFrame(() => {
          mobileMenu.classList.remove('opacity-0', '-translate-y-2');
          mobileMenu.classList.add('opacity-100', 'translate-y-0');
        });
        menuIcon.classList.add('hidden');
        closeIcon.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
      } else {
        mobileMenu.classList.remove('opacity-100', 'translate-y-0');
        mobileMenu.classList.add('opacity-0', '-translate-y-2');
        setTimeout(() => {
          if (!isOpen) mobileMenu.classList.add('hidden');
        }, 200);
        menuIcon.classList.remove('hidden');
        closeIcon.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
      }
    };

    menuBtn.addEventListener('click', () => toggleMenu());

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (isOpen) toggleMenu(false);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        toggleMenu(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768 && isOpen) {
        toggleMenu(false);
      }
    }, { passive: true });
  }
}

/* --------------------------------------------------------------------------
   9. ScrollSpy - Active Navigation Link Tracking
   -------------------------------------------------------------------------- */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const desktopNavLinks = document.querySelectorAll('.desktop-nav-link');

  if (sections.length === 0 || desktopNavLinks.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const activeId = entry.target.getAttribute('id');
        desktopNavLinks.forEach((link) => {
          const href = link.getAttribute('href');
          if (href === `#${activeId}`) {
            link.style.color = 'var(--accent-text)';
            link.style.backgroundColor = 'var(--accent-tint)';
            link.style.fontWeight = '600';
            link.setAttribute('aria-current', 'page');
          } else {
            link.style.color = 'var(--text-secondary)';
            link.style.backgroundColor = 'transparent';
            link.style.fontWeight = '500';
            link.removeAttribute('aria-current');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
   10. Contact Form Validation & Email Copy Toast
   -------------------------------------------------------------------------- */
const USER_EMAIL = 'pradhansoumyadip00@gmail.com';

function initContactForm() {
  const form = document.getElementById('contact-form');
  const copyButtons = document.querySelectorAll('.copy-email-trigger');

  copyButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(USER_EMAIL).then(() => {
        showToast(`Email copied to clipboard: ${USER_EMAIL}`, 'success');
      }).catch(() => {
        showToast(`Email: ${USER_EMAIL}`, 'info');
      });
    });
  });

  if (form) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const subjectInput = document.getElementById('subject');
      const messageInput = document.getElementById('message');
      const submitBtn = form.querySelector('button[type="submit"]');

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const subject = subjectInput.value.trim();
      const message = messageInput.value.trim();

      if (!name || !email || !subject || !message) {
        showToast('Please fill out all required fields.', 'error');
        return;
      }

      if (!emailRegex.test(email)) {
        showToast('Please provide a valid email address.', 'error');
        emailInput.focus();
        return;
      }

      const originalBtnContent = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        Sending...
      `;

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnContent;
        form.reset();
        showToast(`Thank you, ${name}! Your message is prepared for ${USER_EMAIL}.`, 'success');
      }, 800);
    });
  }
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

/* --------------------------------------------------------------------------
   11. Back to Top Button & Circular Scroll Progress
   -------------------------------------------------------------------------- */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  const progressCircle = document.getElementById('scroll-progress-circle');

  if (!backToTopBtn) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = Math.min(scrollY / (docHeight || 1), 1);

    if (scrollY > 300) {
      backToTopBtn.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-6');
      backToTopBtn.classList.add('opacity-100', 'translate-y-0');
    } else {
      backToTopBtn.classList.add('opacity-0', 'pointer-events-none', 'translate-y-6');
      backToTopBtn.classList.remove('opacity-100', 'translate-y-0');
    }

    if (progressCircle) {
      const circumference = 2 * Math.PI * 18;
      const offset = circumference - progress * circumference;
      progressCircle.style.strokeDashoffset = offset;
    }
  }, { passive: true });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* --------------------------------------------------------------------------
   12. Scroll Reveal
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealElements = document.querySelectorAll('.reveal');

  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add('active'));
    return;
  }

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -30px 0px'
  });

  revealElements.forEach((el) => revealObserver.observe(el));
}

/* --------------------------------------------------------------------------
   13. Interactive AI Chatbot ("Ask Soumyadip's AI")
   -------------------------------------------------------------------------- */
function initAIChatbot() {
  const chatLauncher = document.getElementById('chatbot-launcher');
  const chatWindow = document.getElementById('chatbot-window');
  const closeChatBtn = document.getElementById('close-chatbot-btn');
  const clearChatBtn = document.getElementById('clear-chatbot-btn');
  const chatForm = document.getElementById('chatbot-form');
  const chatInput = document.getElementById('chatbot-input');
  const chatMessages = document.getElementById('chatbot-messages');
  const promptChips = document.querySelectorAll('.chat-prompt-chip');

  if (!chatLauncher || !chatWindow || !chatForm || !chatInput || !chatMessages) return;

  let isOpen = false;

  function toggleChat(open) {
    isOpen = typeof open === 'boolean' ? open : !isOpen;
    if (isOpen) {
      chatWindow.classList.remove('hidden', 'pointer-events-none');
      requestAnimationFrame(() => {
        chatWindow.classList.remove('opacity-0', 'scale-95', 'translate-y-4');
        chatWindow.classList.add('opacity-100', 'scale-100', 'translate-y-0');
        chatInput.focus();
      });
    } else {
      chatWindow.classList.add('opacity-0', 'scale-95', 'translate-y-4');
      chatWindow.classList.remove('opacity-100', 'scale-100', 'translate-y-0');
      setTimeout(() => {
        if (!isOpen) chatWindow.classList.add('hidden', 'pointer-events-none');
      }, 250);
    }
  }

  chatLauncher.addEventListener('click', () => toggleChat());
  if (closeChatBtn) closeChatBtn.addEventListener('click', () => toggleChat(false));

  if (clearChatBtn) {
    clearChatBtn.addEventListener('click', () => {
      chatMessages.innerHTML = `
        <div class="chat-bubble-bot p-3.5 text-xs sm:text-sm leading-relaxed max-w-[88%] shadow-sm">
          👋 Hi there! I'm <strong>Soumyadip's AI Assistant</strong>. Ask me anything about Soumyadip's projects, education, skills, career goals, or contact details!
        </div>
      `;
    });
  }

  // Quick Prompt Chips
  promptChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const prompt = chip.getAttribute('data-prompt');
      if (prompt) {
        handleUserMessage(prompt);
      }
    });
  });

  // Handle Form Submit
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = '';
    handleUserMessage(text);
  });

  function appendUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'flex justify-end';
    msgDiv.innerHTML = `
      <div class="chat-bubble-user px-4 py-2.5 text-xs sm:text-sm leading-relaxed max-w-[85%] shadow-md">
        ${escapeHtml(text)}
      </div>
    `;
    chatMessages.appendChild(msgDiv);
    scrollChatBottom();
  }

  function appendBotTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.id = 'bot-typing-indicator';
    typingDiv.className = 'flex justify-start';
    typingDiv.innerHTML = `
      <div class="chat-bubble-bot px-4 py-2.5 text-xs flex items-center gap-1.5 shadow-sm">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    `;
    chatMessages.appendChild(typingDiv);
    scrollChatBottom();
  }

  function removeBotTypingIndicator() {
    const indicator = document.getElementById('bot-typing-indicator');
    if (indicator) indicator.remove();
  }

  function appendBotMessage(html) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'flex justify-start';
    msgDiv.innerHTML = `
      <div class="chat-bubble-bot p-3.5 text-xs sm:text-sm leading-relaxed max-w-[88%] shadow-sm">
        ${html}
      </div>
    `;
    chatMessages.appendChild(msgDiv);
    scrollChatBottom();
  }

  function scrollChatBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function handleUserMessage(query) {
    appendUserMessage(query);
    appendBotTypingIndicator();

    setTimeout(() => {
      removeBotTypingIndicator();
      const botReply = generateSmartReply(query);
      appendBotMessage(botReply);
    }, 600);
  }

  function generateSmartReply(input) {
    const q = input.toLowerCase().trim();

    // 1. Projects Query
    if (/(project|memora|private cloud|cloud|web app|work|বানিয়েছ|প্রজেক্ট|অ্যাপ|কাজ)/i.test(q)) {
      return `🚀 <strong>Soumyadip's Live Projects:</strong><br><br>
      1. ☁️ <strong>Memora — Private Cloud Vault:</strong><br>
      Secure cloud storage with master gatekeeper, 4K cutouts gallery, 14-track music player, and 3D memory albums.<br>
      👉 <a href="https://private-cloud-z7ih.onrender.com/" target="_blank" class="underline font-bold" style="color: var(--accent-primary);">Launch Memora Cloud ↗</a><br><br>
      2. 🌐 <strong>Soumya Digital World:</strong><br>
      Interactive web platform with dynamic skill bars, typed effects, and multi-disciplinary services (AI/ML, Dev, Security).<br>
      👉 <a href="https://soumya-five.vercel.app/" target="_blank" class="underline font-bold" style="color: var(--accent-primary);">Explore Digital World ↗</a>`;
    }

    // 2. Bengali / English Greetings
    if (/^(hi|hello|hey|hola|namaste|kemon|halo|হাই|হ্যালো|নমস্কার|কেমন)/i.test(q)) {
      return `Hello! 👋 I'm Soumyadip's AI Assistant. How can I help you today? You can ask about his <strong>projects</strong>, <strong>skills</strong>, <strong>education</strong>, or <strong>contact info</strong>!`;
    }

    // 3. Education & Degree
    if (/(education|degree|b\.?tech|college|university|lpu|school|পড়াশোনা|কলেজ|ডিগ্রি|ইউনিভার্সিটি)/i.test(q)) {
      return `🎓 <strong>Academic Background:</strong><br>
      • <strong>Current:</strong> Pursuing B.Tech in Computer Science and Engineering (Specialization in AI & ML) at <strong>Lovely Professional University (LPU)</strong>.<br>
      • <strong>Higher Secondary (Class 12 - 2025):</strong> Sonachura K.C.A. Milan Vidyamandir (WBCHSE) — <strong>435/500 (87%)</strong>, Grade A+ (Percentile: 97.23%).<br>
      • <strong>Secondary (Class 10 - 2023):</strong> Sonachura K.C.A. Milan Vidyamandir (WBBSE) — <strong>610/700 (87.14%)</strong>, Grade A+.`;
    }

    // 4. Results & Scores
    if (/(result|score|marks|percentage|percentile|87|97|নম্বর|রেজাল্ট|গ্রেড)/i.test(q)) {
      return `📊 <strong>Academic Results Breakdown:</strong><br>
      • <strong>Higher Secondary (Class 12 - 2025):</strong> 435 / 500 (<strong>87%</strong>) | Grade: <strong>A+</strong> | Percentile: 97.23%<br>
      • <strong>Madhyamik (Class 10 - 2023):</strong> 610 / 700 (<strong>87.14%</strong>) | Grade: <strong>A+</strong>`;
    }

    // 5. Skills & Programming Languages
    if (/(skill|language|python|java|c\+\+|coding|tech|প্রোগ্রামিং|স্কিল|ভাষা)/i.test(q)) {
      return `💻 <strong>Soumyadip's Technical Arsenal:</strong><br>
      • <strong>Core / AI:</strong> Artificial Intelligence, Machine Learning basics, Data Structures & Algorithms.<br>
      • <strong>Languages:</strong> Python, C, C++, Java.<br>
      • <strong>Web & Tools:</strong> HTML5, CSS3, JavaScript, Git, GitHub.`;
    }

    // 6. Contact & Email
    if (/(contact|email|reach|hire|message|linkedin|github|ইমেইল|যোগাযোগ|মেসেজ)/i.test(q)) {
      return `📬 <strong>Get in Touch:</strong><br>
      • <strong>Email:</strong> <a href="mailto:${USER_EMAIL}" class="underline font-semibold" style="color: var(--accent-primary);">${USER_EMAIL}</a> (Click to email or use the Copy button in the portfolio).<br>
      • <strong>LinkedIn:</strong> <a href="https://www.linkedin.com/in/soumyadip-pradhan-12005b384/" target="_blank" class="underline font-semibold" style="color: var(--accent-primary);">Soumyadip Pradhan on LinkedIn</a><br>
      • <strong>GitHub:</strong> <a href="https://github.com/pradhansoumyadip00-dotcom" target="_blank" class="underline font-semibold" style="color: var(--accent-primary);">@pradhansoumyadip00-dotcom</a>`;
    }

    // 7. Who is Soumyadip / About
    if (/(who|about|soumyadip|profile|পরিচয়|সম্পর্কে|কে)/i.test(q)) {
      return `✨ <strong>Soumyadip Pradhan</strong> is a B.Tech CSE (AI & ML) student at Lovely Professional University, aspiring to become an AI Engineer & Developer. He has built live applications like <strong>Memora Private Cloud</strong> and <strong>Soumya Digital World</strong>!`;
    }

    // 8. Bengali Language polite greetings
    if (/(ভালো|ধন্যবাদ|থ্যাঙ্কস|থ্যাংক ইউ|thanks|thank you)/i.test(q)) {
      return `You're very welcome! 😊 Feel free to check out the Projects section or reach out via the Contact section.`;
    }

    // Default Fallback
    return `🤖 Thanks for your question! Soumyadip has built projects like <strong>Memora Cloud Vault</strong> and <strong>Soumya Digital World</strong>. You can ask me about his <strong>projects</strong>, <strong>education</strong>, <strong>scores (87% in HS)</strong>, or <strong>skills</strong>!`;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
