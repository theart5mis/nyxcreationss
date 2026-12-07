document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. 3-SECOND CINEMATIC NOIR SHUTTER PRELOADER
     ========================================================= */
  const preloader = document.getElementById('preloader');
  const preFill = document.getElementById('preFill');
  const preTC = document.getElementById('preTimecode');
  const preRec = document.querySelector('.pre-rec');

  const toTC = (frames) => {
    const f = frames % 24;
    const totalSec = Math.floor(frames / 24);
    const s = totalSec % 60;
    const m = Math.floor(totalSec / 60) % 60;
    return `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
  };

  if (preloader) {
    document.body.classList.add('is-loading');
    const DURATION = 3000; // 3 full seconds
    const startTime = performance.now();

    const stepLoader = (now) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / DURATION, 1);
      const pct = ratio * 100;
      const frame = Math.floor(ratio * 72); // 3 seconds @ 24fps

      if (preFill) preFill.style.width = `${pct.toFixed(1)}%`;

      if (preRec) {
        if (ratio < 0.34) {
          preRec.innerHTML = '<span class="rec-dot"></span> ENTERING THE DARKROOM';
        } else if (ratio < 0.68) {
          preRec.innerHTML = '<span class="rec-dot"></span> LOADING CINEMA SEQUENCES';
        } else if (ratio < 1) {
          preRec.innerHTML = '<span class="rec-dot"></span> RENDERING 4K MASTER';
        } else {
          preRec.innerHTML = '<span class="rec-dot"></span> SEQUENCE READY';
        }
      }

      if (preTC) {
        preTC.textContent = ratio < 1 ? toTC(frame) : '00:00:03:00 // READY';
      }

      if (ratio < 1) {
        requestAnimationFrame(stepLoader);
      } else {
        setTimeout(() => {
          preloader.classList.add('done');
          document.body.classList.remove('is-loading');
        }, 180);
      }
    };

    requestAnimationFrame(stepLoader);
  }

  /* Live Hero Timecode */
  const heroTC = document.getElementById('heroTimecode');
  let camFrames = 840;
  setInterval(() => {
    camFrames++;
    if (heroTC) heroTC.textContent = toTC(camFrames);
  }, 42);

  /* =========================================================
     2. CONTINUOUS VIDEO MANAGER (AUTOPLAY + SMART AUDIO)
     ========================================================= */
  const allVideos = Array.from(document.querySelectorAll('.showcase-video'));
  const audioButtons = document.querySelectorAll('.audio-toggle');

  const kickStartVideos = () => {
    allVideos.forEach((vid) => {
      vid.muted = true;
      const playPromise = vid.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    });
  };
  kickStartVideos();
  window.addEventListener('pointerdown', kickStartVideos, { once: true });

  audioButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetVid = document.getElementById(btn.dataset.video);
      if (!targetVid) return;

      const willUnmute = targetVid.muted;

      allVideos.forEach((v) => { v.muted = true; });
      audioButtons.forEach((b) => {
        b.classList.remove('unmuted');
        const isCompact = b.classList.contains('compact');
        b.innerHTML = `<i class="fa-solid fa-volume-xmark"></i><span>${isCompact ? 'Sound' : 'Unmute Audio'}</span>`;
      });

      if (willUnmute) {
        targetVid.muted = false;
        targetVid.play().catch(() => {});
        btn.classList.add('unmuted');
        const isCompact = btn.classList.contains('compact');
        btn.innerHTML = `<i class="fa-solid fa-volume-high"></i><span>${isCompact ? 'Mute' : 'Mute Audio'}</span>`;
      }
    });
  });

  /* =========================================================
     3. DARK MYSTERY MOOD SWITCHER
     ========================================================= */
  const moodDots = document.querySelectorAll('.mood-dot');
  const moodNames = {
    crimson: 'Obsidian Crimson',
    phantom: 'Phantom Violet',
    abyss: 'Shadow Emerald'
  };

  moodDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const mood = dot.dataset.moodSet;
      document.documentElement.setAttribute('data-mood', mood);
      moodDots.forEach((d) => d.classList.remove('active'));
      dot.classList.add('active');
      showToast(`Mystery Mood: ${moodNames[mood]}`);
    });
  });

  /* =========================================================
     4. AMBIENT NOIR EMBERS + CLICK RIPPLE PARTICLES
     ========================================================= */
  const canvas = document.getElementById('noirCanvas');
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  if (canvas) {
    const ctx = canvas.getContext('2d');
    let embers = [];
    let bursts = [];

    const getAccent = () => {
      const st = getComputedStyle(document.documentElement);
      return [
        st.getPropertyValue('--m1').trim() || '#d9264c',
        st.getPropertyValue('--m3').trim() || '#c7cdd8'
      ];
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = isTouch ? 16 : Math.min(46, Math.floor((canvas.width * canvas.height) / 30000));
      embers = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -Math.random() * 0.36 - 0.08,
        r: Math.random() * 1.6 + 0.6,
        c: Math.random() > 0.35 ? 0 : 1
      }));
    };

    window.addEventListener('click', (e) => {
      const cols = getAccent();
      const n = isTouch ? 7 : 14;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.3;
        const spd = Math.random() * 3.2 + 1.2;
        bursts.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 1,
          r: Math.random() * 2 + 1,
          col: cols[i % cols.length]
        });
      }
    });

    const loopCanvas = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cols = getAccent();

      for (const e of embers) {
        e.x += e.vx;
        e.y += e.vy;
        if (e.y < -8) { e.y = canvas.height + 8; e.x = Math.random() * canvas.width; }
        if (e.x < 0 || e.x > canvas.width) e.vx *= -1;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = cols[e.c];
        ctx.globalAlpha = 0.34;
        ctx.fill();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.93;
        b.vy *= 0.93;
        b.life -= 0.036;
        if (b.life <= 0) { bursts.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
        ctx.fillStyle = b.col;
        ctx.globalAlpha = b.life * 0.72;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(loopCanvas);
    };

    window.addEventListener('resize', resize);
    resize();
    loopCanvas();
  }

  /* =========================================================
     5. CUSTOM LABELLED CURSOR + MAGNETIC BUTTONS (DESKTOP)
     ========================================================= */
  const curDot = document.getElementById('curDot');
  const curRing = document.getElementById('curRing');
  const curLabel = document.getElementById('curLabel');

  if (!isTouch && curDot && curRing) {
    let mx = 0, my = 0, rx = 0, ry = 0;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      curDot.style.opacity = '1';
      curRing.style.opacity = '1';
      curDot.style.left = `${mx}px`;
      curDot.style.top = `${my}px`;
    });

    const moveRing = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      curRing.style.left = `${rx}px`;
      curRing.style.top = `${ry}px`;
      requestAnimationFrame(moveRing);
    };
    moveRing();

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        curLabel.textContent = el.dataset.cursor;
        curRing.classList.add('labeled');
        curDot.style.opacity = '0';
      });
      el.addEventListener('mouseleave', () => {
        curLabel.textContent = '';
        curRing.classList.remove('labeled');
        curDot.style.opacity = '1';
      });
    });

    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* =========================================================
     6. SCRAMBLE ROLE CYCLER
     ========================================================= */
  const scrambleEl = document.getElementById('scrambleRole');
  const titles = [
    'NAITIK RAJPUT — VISUAL STORYTELLER',
    'SHORT-FORM REELS & MOTION DESIGNER',
    'TALKING-HEAD & B2B CONTENT CREATOR',
    'PREMIERE PRO · CAPCUT · AI WORKFLOWS'
  ];
  const glyphs = '!<>-_\\/[]{}—=+*^?#01';
  let tIdx = 0;

  const scrambleTo = (target) => {
    if (!scrambleEl) return;
    let f = 0;
    const maxF = 22;
    const int = setInterval(() => {
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (target[i] === ' ') out += ' ';
        else if (i < (f / maxF) * target.length) out += target[i];
        else out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      scrambleEl.textContent = out;
      f++;
      if (f > maxF) {
        scrambleEl.textContent = target;
        clearInterval(int);
      }
    }, 32);
  };

  setInterval(() => {
    tIdx = (tIdx + 1) % titles.length;
    scrambleTo(titles[tIdx]);
  }, 3500);

  /* =========================================================
     7. 3D TILT (DESKTOP) + SPOTLIGHT GLOW
     ========================================================= */
  const heroTilt = document.getElementById('heroTilt');
  const heroGlare = document.getElementById('heroGlare');

  if (heroTilt && !isTouch) {
    heroTilt.addEventListener('mousemove', (e) => {
      const r = heroTilt.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      heroTilt.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 14}deg) rotateY(${(px - 0.5) * 14}deg)`;
      if (heroGlare) {
        heroGlare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.28), transparent 55%)`;
      }
    });
    heroTilt.addEventListener('mouseleave', () => { heroTilt.style.transform = ''; });
  }

  document.querySelectorAll('.tilt-3d').forEach((el) => {
    if (isTouch) return;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  if (!isTouch) {
    document.querySelectorAll('.noir-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* =========================================================
     8. RESPONSIVE INTERACTIVE NLE TIMELINE BREAKDOWN
     ========================================================= */
  const nleClips = [
    {
      badge: 'PHASE 01 · 0.0s – 3.0s',
      title: 'Pattern-Interrupt Opening Hook',
      desc: 'High-contrast highlighted captions and crisp pacing lock the viewer in from the very first spoken word.',
      tools: ['Premiere Pro', 'Highlight Captions', 'SFX Punch'],
      pct: 12,
      tc: '00:00:01:14'
    },
    {
      badge: 'PHASE 02 · 3.0s – 20.0s',
      title: 'Emotional B-Roll Storytelling',
      desc: 'Strategic mood-matched B-roll cutaways visually reinforce the speaker’s message so viewers feel the story instead of just hearing it.',
      tools: ['B-Roll Mapping', 'Rhythm Cuts', 'Color Grade'],
      pct: 38,
      tc: '00:00:11:06'
    },
    {
      badge: 'PHASE 03 · 20.0s – 42.0s',
      title: 'Motion Callouts & Micro-Zooms',
      desc: 'Subtle punch-ins, kinetic emphasis words, and audio swells reset attention every 3–4 seconds to protect watch-time.',
      tools: ['Motion Graphics', 'CapCut Pro', 'AI Polish'],
      pct: 66,
      tc: '00:00:29:18'
    },
    {
      badge: 'PHASE 04 · 42.0s – END',
      title: 'Clean Narrative Payoff & CTA',
      desc: 'Tight audio resolve and brand-ready closing beat built to convert viewers into followers, inquiries, and loyal fans.',
      tools: ['Sound Design', 'Retention CTA', '9:16 Master'],
      pct: 90,
      tc: '00:00:54:08'
    }
  ];

  const nlePlayBtn = document.getElementById('nlePlayBtn');
  const nleHead = document.getElementById('nleHead');
  const nleTC = document.getElementById('nleTimecode');
  const eqWave = document.getElementById('eqWave');
  const clipBadge = document.getElementById('clipBadge');
  const clipTitle = document.getElementById('clipTitle');
  const clipDesc = document.getElementById('clipDesc');
  const clipTools = document.getElementById('clipTools');
  const tClips = document.querySelectorAll('.t-clip');
  const trClipsBox = document.querySelector('.tr-clips');
  const nleTracks = document.getElementById('nleTracks');

  let curClip = 0;
  let playing = false;
  let playLoop;
  let headPct = 12;

  const positionPlayhead = (pct) => {
    if (!nleHead || !trClipsBox || !nleTracks) return;
    const trackRect = nleTracks.getBoundingClientRect();
    const laneRect = trClipsBox.getBoundingClientRect();
    const startX = laneRect.left - trackRect.left;
    const laneW = Math.max(laneRect.width, 60);
    nleHead.style.left = `${startX + (laneW * pct) / 100}px`;
  };

  const updateClip = (idx, jump = true) => {
    curClip = idx;
    const c = nleClips[idx];
    clipBadge.textContent = c.badge;
    clipTitle.textContent = c.title;
    clipDesc.textContent = c.desc;
    clipTools.innerHTML = c.tools.map((t) => `<span>${t}</span>`).join('');
    nleTC.textContent = c.tc;
    tClips.forEach((b) => b.classList.toggle('active', Number(b.dataset.clip) === idx));

    if (jump) {
      headPct = c.pct;
      positionPlayhead(headPct);
    }
  };

  tClips.forEach((b) => b.addEventListener('click', () => updateClip(Number(b.dataset.clip), true)));
  window.addEventListener('resize', () => positionPlayhead(headPct));

  if (nlePlayBtn) {
    nlePlayBtn.addEventListener('click', () => {
      playing = !playing;
      eqWave.classList.toggle('playing', playing);
      nlePlayBtn.innerHTML = playing
        ? '<i class="fa-solid fa-pause"></i> <span>Pause</span>'
        : '<i class="fa-solid fa-play"></i> <span>Play Breakdown</span>';

      if (playing) {
        playLoop = setInterval(() => {
          headPct += 1.5;
          if (headPct >= 100) headPct = 0;
          positionPlayhead(headPct);

          const sec = Math.floor((headPct / 100) * 57);
          const frm = Math.floor((headPct * 3) % 24);
          nleTC.textContent = `00:00:${String(sec).padStart(2, '0')}:${String(frm).padStart(2, '0')}`;

          const next = headPct < 25 ? 0 : headPct < 52 ? 1 : headPct < 78 ? 2 : 3;
          if (next !== curClip) updateClip(next, false);
        }, 70);
      } else {
        clearInterval(playLoop);
      }
    });
  }
  updateClip(0, true);

  /* =========================================================
     9. SKILL FILTERING & WHY-WORK-WITH-ME SWITCHER
     ========================================================= */
  const sfBtns = document.querySelectorAll('#skillFilters .sf-btn');
  const skChips = document.querySelectorAll('#skillGrid .sk-chip');

  sfBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sfBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.sf;
      skChips.forEach((chip) => {
        chip.classList.toggle('dimmed', f !== 'all' && chip.dataset.cat !== f);
      });
    });
  });

  const whyMap = {
    b2b: {
      badge: 'COMPOSITE & EVENT STORYTELLING',
      title: 'Turning Technical B2B Events Into Scroll-Stoppers',
      desc: 'Look at the Plast Pack 2026 Indore exhibition reel playing right here—rotoscoped presenters, glowing outlines, animated venue backdrops, and crisp typography make industry announcements impossible to ignore.',
      points: ['Rotoscoping & background compositing', 'Clear visual storytelling for B2B buyers']
    },
    talking: {
      badge: 'INTERNATIONAL CLIENT STANDARD',
      title: 'High-Retention Talking-Head & Motion Edits',
      desc: 'From fitness coaches to founders, I layer bold highlight captions, mood-matched B-roll, and tight audio pacing so viewers stay hooked through long-form and short-form hooks alike.',
      points: ['International client experience @ Influx Media', 'Dynamic captions & rhythmic B-roll']
    },
    product: {
      badge: 'E-COMMERCE & D2C GROWTH',
      title: 'Aesthetic Product Reels That Build Brand Desire',
      desc: 'Backed by 13 months scaling VivaGifts (~30K audience) plus freelance edits for Wishova and CladoFlora—I craft product reels, stories, and influencer campaigns that sell without feeling pushy.',
      points: ['~30K audience built @ VivaGifts', 'Wishova, CladoFlora & influencer campaigns']
    },
    speed: {
      badge: 'AI-POWERED CREATOR WORKFLOW',
      title: 'Cinema Polish Without Agency Bottlenecks',
      desc: 'Pairing Adobe Premiere Pro, CapCut, and Canva with AI-assisted editing and visual workflows lets me deliver richer scenes, cleaner compositing, and faster turnarounds.',
      points: ['Premiere Pro · CapCut · Canva · AI', 'Fast revisions & dependable deadlines']
    }
  };

  const whyTabs = document.querySelectorAll('#whyTabs .w-tab');
  const whyReadout = document.getElementById('whyReadout');
  const wrBadge = document.getElementById('wrBadge');
  const wrTitle = document.getElementById('wrTitle');
  const wrDesc = document.getElementById('wrDesc');
  const wrPoints = document.getElementById('wrPoints');

  whyTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      whyTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const d = whyMap[tab.dataset.why];

      whyReadout.classList.add('fade');
      setTimeout(() => {
        wrBadge.textContent = d.badge;
        wrTitle.textContent = d.title;
        wrDesc.textContent = d.desc;
        wrPoints.innerHTML = d.points.map((pt) => `<span><i class="fa-solid fa-check"></i> ${pt}</span>`).join('');
        whyReadout.classList.remove('fade');
      }, 190);
    });
  });

  /* =========================================================
     10. SCROLL PROGRESS, TIMELINE BEAM, NAV & REVEAL
     ========================================================= */
  const scrollLine = document.getElementById('scrollLine');
  const navbar = document.getElementById('navbar');
  const expTimeline = document.getElementById('expTimeline');
  const expBeam = document.getElementById('expBeam');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  const onScroll = () => {
    const sy = window.scrollY;
    const maxS = document.documentElement.scrollHeight - window.innerHeight;
    scrollLine.style.width = `${maxS > 0 ? (sy / maxS) * 100 : 0}%`;
    navbar.classList.toggle('scrolled', sy > 35);

    sections.forEach((sec) => {
      const top = sec.offsetTop - 150;
      const id = sec.getAttribute('id');
      if (sy >= top && sy < top + sec.offsetHeight) {
        navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
      }
    });

    if (expTimeline && expBeam) {
      const r = expTimeline.getBoundingClientRect();
      const pct = Math.min(Math.max((window.innerHeight * 0.65 - r.top) / r.height, 0), 1);
      expBeam.style.height = `${pct * 100}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = document.getElementById('burger');
  const navMenu = document.getElementById('navLinks');
  burger.addEventListener('click', () => {
    navMenu.classList.toggle('open');
    burger.classList.toggle('active');
  });
  navLinks.forEach((l) => {
    l.addEventListener('click', () => {
      navMenu.classList.remove('open');
      burger.classList.remove('active');
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* =========================================================
     11. COPY BUTTONS, WHATSAPP BRIEF FORM & TOAST
     ========================================================= */
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      const lbl = btn.dataset.label || 'Info';
      try {
        await navigator.clipboard.writeText(val);
        showToast(`${lbl} copied: ${val}`);
      } catch {
        showToast(`${lbl}: ${val}`);
      }
    });
  });

  const waForm = document.getElementById('waForm');
  if (waForm) {
    waForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('fName').value.trim();
      const need = document.getElementById('fNeed').value;
      const msg = document.getElementById('fMsg').value.trim();

      const encoded = encodeURIComponent(
        `Hi Naitik! I saw your portfolio.\n\n*Name/Brand:* ${name}\n*Edit Style:* ${need}\n*Details:* ${msg}`
      );
      showToast('Opening WhatsApp with your project brief...');
      waForm.reset();

      setTimeout(() => {
        window.open(`https://wa.me/917987301274?text=${encoded}`, '_blank', 'noopener,noreferrer');
      }, 450);
    });
  }

  const yrEl = document.getElementById('yrNow');
  if (yrEl) yrEl.textContent = new Date().getFullYear();
});