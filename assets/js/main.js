// KALVANO: interactions
(function () {
  // nav scroll state
  const nav = document.getElementById('nav');
  const onScrollNav = () => nav.classList.toggle('scrolled', window.scrollY > 40);

  // ---- reveal on scroll (viewport-check based; robust in capture + real browsers) ----
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  function revealInView() {
    const h = window.innerHeight || document.documentElement.clientHeight;
    for (let i = revealEls.length - 1; i >= 0; i--) {
      const el = revealEls[i];
      const top = el.getBoundingClientRect().top;
      if (top < h * 0.92) {
        el.classList.add('visible');
        revealEls.splice(i, 1);
      }
    }
  }

  // primary path: IntersectionObserver fires on any viewport entry,
  // including fragment jumps that never emit scroll events
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  let ticking = false;
  function onScroll() {
    onScrollNav();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => { revealInView(); ticking = false; });
    }
  }

  onScrollNav();

  // Opt into entrance animation ONLY if the document timeline is actually
  // advancing (it is frozen in some capture/preview contexts). When frozen or
  // reduced-motion, .reveal stays visible by default, so content is never stranded.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = document.timeline ? (document.timeline.currentTime || 0) : 0;
  setTimeout(function () {
    const t1 = document.timeline ? (document.timeline.currentTime || 0) : 0;
    const live = t1 > t0;
    // the hero entrance was opted into in <head>; withdraw it if animations cannot run
    if (!live || reduce) document.documentElement.classList.remove('anim');
    if (live && !reduce) {
      document.documentElement.classList.add('motion');
      // mark on-screen items visible in the same tick so they animate in (no flash)
      revealInView();
    }
  }, 60);

  // safety net: never leave content hidden
  window.addEventListener('load', revealInView);
  setTimeout(revealInView, 500);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', revealInView, { passive: true });

  // ---- pointer light: cards carry a soft highlight that follows the cursor ----
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.model-card, .method-steps article').forEach((card) => {
      card.addEventListener('pointermove', (ev) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', (ev.clientX - box.left) + 'px');
        card.style.setProperty('--my', (ev.clientY - box.top) + 'px');
      }, { passive: true });
    });
  }

  // ---- mobile disclosure menu ----
  const navToggle = document.getElementById('nav-toggle');
  if (navToggle) {
    const setMenu = (open) => {
      nav.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    navToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    // a tap on the dimmed page behind the open sheet closes it
    nav.addEventListener('click', (ev) => { if (ev.target === nav && nav.classList.contains('open')) setMenu(false); });
    // a tap on any section link should close the panel behind it
    nav.querySelectorAll('.nav-links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); navToggle.focus(); }
    });
    // the panel only exists below the breakpoint; never leave it stuck open on resize
    window.addEventListener('resize', () => {
      if (window.innerWidth > 920 && nav.classList.contains('open')) setMenu(false);
    }, { passive: true });
  }

  // ---- phone action bar: appears once the hero button has scrolled out of view,
  // and steps aside while the closing section shows the same button ----
  const mBar = document.getElementById('m-bar');
  const heroActions = document.querySelector('.hx-actions');
  const closing = document.getElementById('contact');
  if (mBar && heroActions && 'IntersectionObserver' in window) {
    let pastHero = false;
    let atClosing = false;
    const syncBar = () => {
      const on = pastHero && !atClosing;
      mBar.classList.toggle('is-on', on);
      mBar.inert = !on;
    };
    new IntersectionObserver((entries) => {
      const e = entries[0];
      pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      syncBar();
    }).observe(heroActions);
    if (closing) {
      new IntersectionObserver((entries) => { atClosing = entries[0].isIntersecting; syncBar(); }, { rootMargin: '0px 0px -25% 0px' }).observe(closing);
    }
  }

  // conversion events (Vercel Web Analytics): label each contact click by
  // section and by method, so booking-link and email clicks stay one funnel
  document.querySelectorAll('a[href^="mailto:"], a[href^="https://calendly.com/"]').forEach((a) => {
    a.addEventListener('click', () => {
      if (typeof window.va !== 'function') return;
      const region = a.closest('section[id], header, nav, footer');
      const location = region ? (region.id || region.tagName.toLowerCase()) : 'page';
      const method = a.href.startsWith('mailto:') ? 'email' : 'calendly';
      window.va('event', { name: 'contact_click', data: { location, method } });
    });
  });

  // ---- scroll-spy: highlight the nav link for whichever section is
  // crossing the middle of the viewport, so a visitor mid-scroll on this
  // long a page has a "you are here" cue beyond background-tint changes ----
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    const linkForId = {};
    navLinks.forEach((a) => { linkForId[a.getAttribute('href').slice(1)] = a; });
    const spySections = Object.keys(linkForId).map((id) => document.getElementById(id)).filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = linkForId[entry.target.id];
        if (link) link.classList.toggle('active', entry.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spySections.forEach((el) => spy.observe(el));
  }

  // smooth anchor scroll with offset for fixed nav
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (ev) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      // move focus too, so the next Tab continues from the section, not the link
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  // ---- hero reel: plays only while on screen; reduced motion shows the poster
  // until the visitor chooses to play; the button pauses it at any time ----
  const reel = document.querySelector('.hero-reel-video');
  const reelToggle = document.querySelector('.hero-reel-toggle');
  if (reel && reelToggle) {
    // open on the finished ads (data-start matches the poster frame), then loop
    // round through research and angles
    const start = parseFloat(reel.dataset.start) || 0;
    if (start) {
      const seek = () => { reel.currentTime = start; };
      if (reel.readyState >= 1) seek(); else reel.addEventListener('loadedmetadata', seek, { once: true });
    }
    let held = reduce;            // paused by preference or by the visitor
    let onScreen = !('IntersectionObserver' in window);
    const sync = () => {
      const paused = held || !onScreen;
      if (paused) reel.pause(); else reel.play().catch(() => {});
      reelToggle.classList.toggle('is-paused', held);
      reelToggle.setAttribute('aria-label', held ? 'Play animation' : 'Pause animation');
    };
    reelToggle.addEventListener('click', () => { held = !held; sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; sync(); }).observe(reel);
    }
    sync();
  }

  // Load one YouTube player only after a visitor chooses a video.
  const videoDialog = document.querySelector('.video-dialog');
  if (videoDialog && typeof videoDialog.showModal === 'function') {
    const scripts = {
      iPE7c8uJ1es: 'If your team keeps making new static ads from the same old ideas, you’re not really testing anything new. Kalvano researches what your customers are saying, what competitors are missing, and where fresh angles are hiding. Then they turn those insights into static ads your team can actually test.',
      t7ratD69s4A: 'What stands out about Kalvano is that they don’t start with design. They start with research. They look at what customers are saying, what competitors are doing, and where the gaps are, then turn those insights into fresh static ads brands can actually test.',
      _SQNncZIyI0: 'What stands out to me about Kalvano is that they’re not just producing more ads for the sake of volume. They start by looking at what customers are actually saying, how competitors are positioning themselves, and where there may be gaps others are missing. Then they turn those insights into fresh static ad concepts that brands can actually test. That feels like a much more strategic way to approach creative, because you’re not just guessing what might work. You’re building from real customer insight.'
    };
    const player = videoDialog.querySelector('.video-player');
    let videoTrigger;
    document.querySelectorAll('[data-video]').forEach((link) => {
      link.addEventListener('click', (event) => {
        // counted before any early return, so modifier-clicks out to YouTube still register
        if (typeof window.va === 'function') {
          const placement = link.closest('.proof-videos') ? 'proof_strip' : 'full_section';
          window.va('event', { name: 'video_play', data: { video: link.dataset.videoTitle, placement } });
        }
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const id = link.dataset.video;
        if (!Object.prototype.hasOwnProperty.call(scripts, id)) return;
        event.preventDefault();
        videoTrigger = link;
        videoDialog.querySelector('#video-dialog-title').textContent = link.dataset.videoTitle;
        videoDialog.querySelector('.video-youtube-link').href = link.href;
        videoDialog.querySelector('.video-transcript p').textContent = scripts[id];
        videoDialog.querySelector('.video-transcript').open = false;
        const frame = document.createElement('iframe');
        frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&cc_load_policy=1';
        frame.title = link.dataset.videoTitle;
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        player.replaceChildren(frame);
        videoDialog.showModal();
        document.documentElement.classList.add('video-is-open');
        videoDialog.querySelector('.video-close').focus();
      });
    });
    videoDialog.querySelector('.video-close').addEventListener('click', () => videoDialog.close());
    videoDialog.addEventListener('click', (event) => {
      const box = videoDialog.getBoundingClientRect();
      if (event.target === videoDialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) videoDialog.close();
    });
    videoDialog.addEventListener('close', () => {
      player.replaceChildren();
      document.documentElement.classList.remove('video-is-open');
      videoTrigger?.focus({ preventScroll: true });
    });
  }

  // ---- teardown panels: one open at a time on wider screens (click, or a
  // short hover); on phones CSS stacks all three open, so the buttons step back ----
  const panelSet = document.querySelector('[data-td-panels]');
  if (panelSet) {
    const panels = [...panelSet.querySelectorAll('.td-panel')];
    const stacked = window.matchMedia('(max-width: 720px)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const open = (target) => {
      panels.forEach((panel) => {
        const isOpen = panel === target;
        panel.classList.toggle('is-open', isOpen);
        panel.querySelector('.td-panel-btn').setAttribute('aria-expanded', String(isOpen || stacked.matches));
      });
    };
    const sync = () => {
      panels.forEach((panel) => {
        const button = panel.querySelector('.td-panel-btn');
        if (stacked.matches) button.setAttribute('tabindex', '-1');
        else button.removeAttribute('tabindex');
      });
      open(panels.find((panel) => panel.classList.contains('is-open')) || panels[0]);
    };
    let hoverTimer;
    panels.forEach((panel) => {
      panel.querySelector('.td-panel-btn').addEventListener('click', () => { if (!stacked.matches) open(panel); });
      panel.addEventListener('mouseenter', () => {
        if (stacked.matches || !finePointer.matches || panel.classList.contains('is-open')) return;
        hoverTimer = setTimeout(() => open(panel), 160);
      });
      panel.addEventListener('mouseleave', () => clearTimeout(hoverTimer));
    });
    stacked.addEventListener('change', sync);
    sync();
  }

  // Order fit-check form: opened from every "Starter Pack" button, with the
  // package preselected, and from /#order links on the work pages.
  const orderDialog = document.querySelector('.order-dialog');
  if (orderDialog && typeof orderDialog.showModal === 'function') {
    const orderForm = orderDialog.querySelector('.order-form');
    const orderStatus = orderDialog.querySelector('.read-status');
    const orderSubmit = orderForm.querySelector('[type="submit"]');
    const packageSelect = orderForm.querySelector('select[name="package"]');
    const subject = orderForm.querySelector('input[name="_subject"]');
    let orderTrigger;
    let orderLocation = 'page';
    const packageKey = () => packageSelect.selectedOptions[0]?.dataset.key || 'unsure';
    // Fixed-scope packs pay straight after the fit check. A pack with no link
    // here falls back to the email reply, so a missing link never strands a buyer.
    const checkout = {
      starter: { url: 'https://buy.stripe.com/eVq9AT5Cx3K90nk2ci9R600', price: '$495' },
      test: { url: 'https://buy.stripe.com/8x27sLghbgwV5HE4kq9R601', price: '$995' }
    };
    const checkoutFor = (pkg) => (checkout[pkg] && checkout[pkg].url ? checkout[pkg] : null);
    // Paid landing pages mark their form with data-attribution. There, the ad's UTM
    // codes and the page path go into the fit-check email, and the UTM codes go on
    // to Stripe. Values are cut to what Stripe accepts (letters, digits, - and _,
    // 150 characters), and nothing the visitor types is added to any URL or event.
    const utm = {};
    if (orderForm.hasAttribute('data-attribution')) {
      const params = new URLSearchParams(location.search);
      const addHidden = (name, value) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = value;
        orderForm.append(input);
      };
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((key) => {
        const value = (params.get(key) || '').trim().replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 150);
        if (value) utm[key] = value;
      });
      addHidden('landing_page', location.pathname);
      Object.keys(utm).forEach((key) => addHidden(key, utm[key]));
    }
    // the button says what happens next: checkout for a fixed-scope pack, a reply for the rest
    const syncSubmit = () => { orderSubmit.textContent = checkoutFor(packageKey()) ? 'Continue to payment' : 'Send my details'; };
    packageSelect.addEventListener('change', syncSubmit);
    const openOrder = (pkg, location, trigger) => {
      orderTrigger = trigger;
      orderLocation = location;
      const option = Array.from(packageSelect.options).find((o) => o.dataset.key === pkg);
      if (option) packageSelect.value = option.value;
      syncSubmit();
      if (typeof window.va === 'function') window.va('event', { name: 'order_open', data: { location, package: packageKey() } });
      orderDialog.showModal();
      document.documentElement.classList.add('video-is-open');
    };
    document.querySelectorAll('[data-order-open]').forEach((button) => {
      button.addEventListener('click', () => {
        const region = button.closest('section[id], header, nav');
        const location = button.dataset.orderLocation || (region ? (region.id || region.tagName.toLowerCase()) : 'page');
        openOrder(button.dataset.package || 'starter', location, button);
      });
    });
    // /#order (from the work pages) opens the form on arrival, or on a later hash change.
    // /#fit-check (from the teardown pages) opens the same form without choosing a pack.
    const openFromHash = () => {
      const pkg = { '#order': 'starter', '#fit-check': 'unsure' }[location.hash];
      if (!pkg) return;
      history.replaceState(null, '', location.pathname + location.search);
      if (!orderDialog.open) openOrder(pkg, pkg === 'unsure' ? 'teardown' : 'link', null);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    orderDialog.querySelector('.video-close').addEventListener('click', () => orderDialog.close());
    orderDialog.addEventListener('click', (event) => {
      const box = orderDialog.getBoundingClientRect();
      if (event.target === orderDialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) orderDialog.close();
    });
    orderDialog.addEventListener('close', () => {
      document.documentElement.classList.remove('video-is-open');
      orderTrigger?.focus({ preventScroll: true });
    });
    orderDialog.querySelector('.read-pay').addEventListener('click', () => {
      if (typeof window.va === 'function') window.va('event', { name: 'checkout_click', data: { location: orderLocation, package: packageKey() } });
    });
    orderForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      orderSubmit.disabled = true;
      orderStatus.textContent = '';
      subject.value = (orderForm.dataset.subject || 'Kalvano order fit check') + ': ' + packageSelect.value;
      try {
        const response = await fetch('https://formsubmit.co/ajax/hello@kalvano.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(orderForm)))
        });
        const result = await response.json();
        if (!response.ok || String(result.success) !== 'true') throw new Error('not delivered');
        if (typeof window.va === 'function') window.va('event', { name: 'order_submit', data: { location: orderLocation, package: packageKey() } });
        orderDialog.querySelector('.read-body').hidden = true;
        const done = orderDialog.querySelector('.read-done');
        // Fixed-scope packs (Starter, Creative Test) pay straight away; the Engine and
        // "not sure" are scoped by email first. Anyone not running Meta ads yet is
        // looked at before we take money.
        const noMeta = orderForm.querySelector('select[name="meta_spend"]').selectedOptions[0]?.dataset.fit === 'no';
        const pack = checkoutFor(packageKey());
        const canPay = Boolean(pack) && !noMeta;
        done.querySelector('.read-done-pay').hidden = !canPay;
        done.querySelector('.read-done-reply').hidden = canPay || noMeta;
        done.querySelector('.read-done-nofit').hidden = !noMeta;
        if (canPay) {
          // prefill the email and tag the payment with the brand, so it matches the fit check
          const pay = done.querySelector('.read-pay');
          pay.firstChild.textContent = 'Pay ' + pack.price + ' securely ';
          const data = new FormData(orderForm);
          const url = new URL(pack.url);
          url.searchParams.set('prefilled_email', String(data.get('email') || ''));
          const ref = String(data.get('brand_url') || '').replace(/^https?:\/\//, '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 200);
          if (ref) url.searchParams.set('client_reference_id', ref);
          Object.keys(utm).forEach((key) => url.searchParams.set(key, utm[key]));
          pay.href = url.toString();
          // qualified buyers go straight to checkout; the screen below is only a fallback
          if (typeof window.va === 'function') window.va('event', { name: 'checkout_redirect', data: { location: orderLocation, package: packageKey() } });
          setTimeout(() => { window.location.assign(pay.href); }, 300);
        }
        done.hidden = false;
        done.focus();
      } catch (error) {
        orderStatus.innerHTML = 'That didn’t send. Please email <a href="mailto:hello@kalvano.com?subject=Kalvano%20order">hello@kalvano.com</a> with your brand URL and the package you want.';
      } finally {
        orderSubmit.disabled = false;
      }
    });
  }
})();
