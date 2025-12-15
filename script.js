    // ------------------------------------
    // 1. Fade-in animazioni on scroll
    // ------------------------------------
    const revealEls = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    // ------------------------------------
    // 2. Hero parallax leggero
    // ------------------------------------
    const heroOverlay = document.querySelector(".hero-parallax");
    window.addEventListener("scroll", () => {
      const offset = window.scrollY || window.pageYOffset;
      const factor = Math.min(offset / 600, 1);
      if (heroOverlay) {
        heroOverlay.style.transform = `translateY(${factor * 16}px)`;
      }
    });

    // ------------------------------------
    // 3. Carosello "Stories" tipo Instagram
    //    con swipe mobile + drag desktop
    // ------------------------------------
    (function initStoriesCarousel() {
      const storyDuration = 10000; // 10 secondi per storia
      const track = document.querySelector(".story-track");
      const cards = Array.from(document.querySelectorAll(".story-card"));
      const progressBars = Array.from(
        document.querySelectorAll(".story-progress-fill")
      );
      const playButtons = document.querySelectorAll(".story-play-btn");
      const carousel = document.getElementById("storyCarousel");

      if (!track || cards.length === 0) return;

      let currentIndex = 0;
      let startTime = null;
      let progressFrame = null;
      let autoAdvanceTimeout = null;

      // Imposta lo stato iniziale delle barre di progresso
      function resetProgressBars() {
        progressBars.forEach((bar, i) => {
          if (i < currentIndex) {
            bar.style.transition = "none";
            bar.style.width = "100%";
          } else {
            bar.style.transition = "none";
            bar.style.width = "0%";
          }
          // Forza reflow per permettere una nuova animazione
          void bar.offsetWidth;
        });
      }

      // Attiva la storia alla posizione index
      function goToStory(index) {
        if (index < 0) index = cards.length - 1;
        if (index >= cards.length) index = 0;

        currentIndex = index;

        // Cambia la slide attiva
        cards.forEach((card, i) => {
          card.classList.toggle("active", i === currentIndex);
        });

        // Muove il track
        const offsetX = -currentIndex * 100;
        track.style.transform = `translateX(${offsetX}%)`;

        // Reset barra di progresso per la storia corrente
        resetProgressBars();
        startProgressAnimation();
      }

      // Anima la barra di progresso della storia corrente
      function startProgressAnimation() {
        cancelAnimationFrame(progressFrame);
        clearTimeout(autoAdvanceTimeout);
        startTime = performance.now();

        const currentBar = progressBars[currentIndex];
        if (!currentBar) return;

        currentBar.style.transition = "none";
        currentBar.style.width = "0%";
        void currentBar.offsetWidth; // reflow
        currentBar.style.transition = `width ${storyDuration}ms linear`;

        function step(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / storyDuration, 1);
          currentBar.style.width = `${progress * 100}%`;

          if (elapsed < storyDuration) {
            progressFrame = requestAnimationFrame(step);
          }
        }

        progressFrame = requestAnimationFrame(step);

        // Imposta l'autoplay della storia successiva
        autoAdvanceTimeout = setTimeout(() => {
          goToStory(currentIndex + 1);
        }, storyDuration + 50);
      }

      // Gestione click sui pulsanti "Play"
      playButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = parseInt(btn.getAttribute("data-story"), 10);
          if (!Number.isNaN(target)) {
            goToStory(target);
          }
        });
      });

      // -------------------------------
      // Swipe su mobile
      // -------------------------------
      let touchStartX = 0;
      let touchStartY = 0;
      let isSwipingTouch = false;

      carousel.addEventListener("touchstart", (e) => {
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        isSwipingTouch = true;
      });

      carousel.addEventListener("touchmove", (e) => {
        if (!isSwipingTouch) return;
        const touch = e.touches[0];
        const diffX = touch.clientX - touchStartX;
        const diffY = touch.clientY - touchStartY;

        // Se si muove quasi solo in verticale, non consideriamo swipe
        if (Math.abs(diffY) > Math.abs(diffX)) {
          isSwipingTouch = false;
          return;
        }
      });

      carousel.addEventListener("touchend", (e) => {
        if (!isSwipingTouch) return;
        const touch = e.changedTouches[0];
        const diffX = touch.clientX - touchStartX;

        const threshold = 60; // px
        if (diffX > threshold) {
          // Swipe a destra -> storia precedente
          goToStory(currentIndex - 1);
        } else if (diffX < -threshold) {
          // Swipe a sinistra -> storia successiva
          goToStory(currentIndex + 1);
        }
        isSwipingTouch = false;
      });

      // -------------------------------
      // Drag con mouse (desktop)
      // -------------------------------
      let isDragging = false;
      let dragStartX = 0;
      let dragCurrentX = 0;

      carousel.addEventListener("mousedown", (e) => {
        isDragging = true;
        carousel.classList.add("dragging");
        dragStartX = e.clientX;
        dragCurrentX = e.clientX;
      });

      window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        dragCurrentX = e.clientX;
      });

      window.addEventListener("mouseup", () => {
        if (!isDragging) return;
        const diffX = dragCurrentX - dragStartX;
        const threshold = 60; // px

        if (diffX > threshold) {
          // Drag a destra
          goToStory(currentIndex - 1);
        } else if (diffX < -threshold) {
          // Drag a sinistra
          goToStory(currentIndex + 1);
        }

        isDragging = false;
        carousel.classList.remove("dragging");
      });

      // Avvio iniziale
      goToStory(0);
    })();
