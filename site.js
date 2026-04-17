(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  const header = document.querySelector(".site-header")

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max)
  }

  function lerp(start, end, amount) {
    return start + (end - start) * amount
  }

  function getElementPoint(element) {
    const bounds = element.getBoundingClientRect()

    return {
      x: bounds.left + bounds.width / 2,
      y: bounds.top + bounds.height / 2
    }
  }

  function updateHeaderOffset() {
    const offset = header ? header.offsetHeight : 0
    document.documentElement.style.setProperty("--header-offset", offset + "px")
    return offset
  }

  function createMascotController() {
    const pageName = window.location.pathname.split("/").pop() || "accueil.html"
    const pageLaneMap = {
      "accueil.html": 0.22,
      "galerie-projets.html": 0.74,
      "a-propos.html": 0.52,
      "projet-01.html": 0.22,
      "projet-02.html": 0.5,
      "projet-03.html": 0.78
    }

    const root = document.createElement("div")
    root.className = "site-mascot"
    root.dataset.state = "idle"
    root.setAttribute("aria-hidden", "true")
    root.innerHTML = [
      '<div class="mascot-stage">',
      '<div class="mascot-bubble">salut</div>',
      '<div class="mascot-shadow"></div>',
      '<div class="mascot-accent"></div>',
      '<div class="mascot-figure">',
      '<span class="mascot-head"><span class="mascot-eye mascot-eye-left"></span><span class="mascot-eye mascot-eye-right"></span></span>',
      '<span class="mascot-scarf"></span>',
      '<span class="mascot-arm mascot-arm-left"></span>',
      '<span class="mascot-arm mascot-arm-right"></span>',
      '<span class="mascot-bat"></span>',
      '<span class="mascot-body"></span>',
      '<span class="mascot-bag"></span>',
      '<span class="mascot-leg mascot-leg-left"></span>',
      '<span class="mascot-leg mascot-leg-right"></span>',
      "</div>",
      "</div>"
    ].join("")
    document.body.appendChild(root)

    const bubble = root.querySelector(".mascot-bubble")
    const state = {
      headerOffset: updateHeaderOffset(),
      pageLane: pageLaneMap[pageName] || 0.5,
      menuOpen: false,
      verticalUntil: 0,
      verticalDirection: 1,
      horizontalUntil: 0,
      horizontalDirection: 1,
      horizontalProgress: 0,
      clickUntil: 0,
      clickState: "click",
      clickPoint: null,
      lastVerticalBubbleAt: 0,
      lastHorizontalBubbleAt: 0,
      lastWanderAt: 0,
      wanderPhase: Math.random() * Math.PI * 2,
      bubbleTimeout: null
    }

    const current = {
      x: window.innerWidth * state.pageLane,
      y: state.headerOffset + 110,
      tilt: 0,
      scale: 1
    }

    const overlay = document.createElement("div")
    overlay.className = "mascot-info-overlay"
    overlay.setAttribute("aria-hidden", "true")
    overlay.innerHTML = [
      '<div class="mascot-info-panel" role="dialog" aria-modal="true" aria-label="À propos du personnage">',
      '<button class="mascot-info-close" type="button" aria-label="Fermer">×</button>',
      '<div class="mascot-info-content">',
      '<h2>Je suis ton guide</h2>',
      '<p>Je traverse le site comme sur une map 2D. Si tu m’attrapes, je te raconte qui je suis, mes compétences et comment me contacter.</p>',
      '<ul class="mascot-info-list">',
      '<li><strong>Identité :</strong> portfolio interactif, design visuel et expériences narratives.</li>',
      '<li><strong>Compétences :</strong> direction artistique, typographie, illustration, interface et prototype.</li>',
      '<li><strong>Contact :</strong> bonjour@portfolio.fr</li>',
      '</ul>',
      '<a class="mascot-info-link" href="a-propos.html">Voir la page À propos complète</a>',
      '</div>',
      '</div>'
    ].join("")
    document.body.appendChild(overlay)

    const overlayClose = overlay.querySelector(".mascot-info-close")
    overlayClose.addEventListener("click", hideOverlay)
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) {
        hideOverlay()
      }
    })

    function showOverlay() {
      overlay.setAttribute("aria-hidden", "false")
      overlay.classList.add("is-open")
      document.body.classList.add("mascot-overlay-open")
      showBubble("Attrapé !", 900)
    }

    function hideOverlay() {
      overlay.setAttribute("aria-hidden", "true")
      overlay.classList.remove("is-open")
      document.body.classList.remove("mascot-overlay-open")
    }

    function showBubble(message, duration) {
      window.clearTimeout(state.bubbleTimeout)
      bubble.textContent = message
      root.dataset.bubble = "true"

      state.bubbleTimeout = window.setTimeout(function () {
        root.dataset.bubble = "false"
      }, duration)
    }

    function setHeaderOffset(offset) {
      state.headerOffset = offset
    }

    function onVerticalScroll(direction) {
      const now = performance.now()
      state.verticalUntil = now + 220
      state.verticalDirection = direction

      if (now - state.lastVerticalBubbleAt > 1800) {
        showBubble(direction > 0 ? "bas" : "haut", 700)
        state.lastVerticalBubbleAt = now
      }
    }

    function onHorizontalScroll(progress, direction) {
      const now = performance.now()
      state.horizontalUntil = now + 260
      state.horizontalProgress = progress
      state.horizontalDirection = direction

      if (now - state.lastHorizontalBubbleAt > 1600) {
        showBubble("glisse", 750)
        state.lastHorizontalBubbleAt = now
      }
    }

    function onMenuToggle(isOpen) {
      state.menuOpen = isOpen

      if (isOpen) {
        showBubble("salut", 900)
      }
    }

    function onInteractiveClick(element, point) {
      state.clickUntil = performance.now() + 520
      state.clickState = element.tagName === "BUTTON" ? "button" : "click"
      state.clickPoint = point

      if (element.matches("[data-menu-button], [data-menu-close]")) {
        showBubble("menu", 700)
        return
      }

      showBubble(element.tagName === "BUTTON" ? "hop" : "oui", 700)
    }

    function maybeShowEasterEgg() {
      if (Math.random() < 0.1) {
        showBubble("Pause police : suspicion de possession illégale de substance interdite.", 1600)
        window.setTimeout(function () {
          window.location.assign("prison.html")
        }, 1000)
        return true
      }

      return false
    }

    root.addEventListener("click", function (event) {
      event.stopPropagation()
      if (maybeShowEasterEgg()) {
        return
      }
      showOverlay()
    })

    function animate(now) {
      const doc = document.documentElement
      const wanderAmplitude = Math.min(148, window.innerWidth * 0.18)
      const wanderVertical = Math.min(16, window.innerHeight * 0.05)

      if (now - state.lastWanderAt > 7000) {
        state.lastWanderAt = now
        state.wanderPhase = Math.random() * Math.PI * 2
      }
      const maxVerticalScroll = Math.max(doc.scrollHeight - window.innerHeight, 1)
      const verticalProgress = clamp(window.scrollY / maxVerticalScroll, 0, 1)
      const lowerLimit = window.innerHeight - 76
      const upperLimit = state.headerOffset + 92
      const availableHeight = Math.max(lowerLimit - upperLimit, 120)

      let targetX = clamp(window.innerWidth * state.pageLane, 76, window.innerWidth - 76)
      let targetY = clamp(upperLimit + verticalProgress * availableHeight, upperLimit, lowerLimit)

      targetX += Math.cos(now / 920 + state.wanderPhase) * Math.min(38, wanderAmplitude * 0.5)
      targetY += Math.sin(now / 220) * 4

      if (state.menuOpen) {
        targetX = window.innerWidth - 96
        targetY = state.headerOffset + 128
      } else if (state.clickUntil > now && state.clickPoint) {
        targetX = clamp(state.clickPoint.x, 84, window.innerWidth - 84)
        targetY = clamp(state.clickPoint.y - 44, upperLimit, lowerLimit)
      } else if (state.horizontalUntil > now) {
        targetX = clamp(84 + state.horizontalProgress * (window.innerWidth - 168), 84, window.innerWidth - 84)
        targetY = clamp(state.headerOffset + 156 + Math.sin(now / 280) * 6, upperLimit, lowerLimit)
      }

      let targetTilt = Math.sin(now / 1200 + state.pageLane) * 2

      if (state.menuOpen) {
        targetTilt = -8
      } else if (state.clickUntil > now) {
        targetTilt = 10
      } else if (state.horizontalUntil > now) {
        targetTilt = state.horizontalDirection * 9
      } else if (state.verticalUntil > now) {
        targetTilt = state.verticalDirection * 6
      }

      const targetScale = state.clickUntil > now ? 1.05 : state.menuOpen ? 1.02 : 1
      const positionEase = reduceMotion.matches ? 1 : 0.14
      const transformEase = reduceMotion.matches ? 1 : 0.2
      const nextState = state.menuOpen
        ? "menu"
        : state.clickUntil > now
          ? state.clickState
          : state.horizontalUntil > now
            ? "scroll-x"
            : state.verticalUntil > now
              ? "scroll-y"
              : "idle"

      current.x = lerp(current.x, targetX, positionEase)
      current.y = lerp(current.y, targetY, positionEase)
      current.tilt = lerp(current.tilt, targetTilt, transformEase)
      current.scale = lerp(current.scale, targetScale, transformEase)

      root.style.setProperty("--mascot-x", current.x + "px")
      root.style.setProperty("--mascot-y", current.y + "px")
      root.style.setProperty("--mascot-tilt", current.tilt + "deg")
      root.style.setProperty("--mascot-scale", current.scale)
      root.dataset.state = nextState

      window.requestAnimationFrame(animate)
    }

    window.requestAnimationFrame(animate)

    return {
      onHorizontalScroll: onHorizontalScroll,
      onInteractiveClick: onInteractiveClick,
      onMenuToggle: onMenuToggle,
      onVerticalScroll: onVerticalScroll,
      setHeaderOffset: setHeaderOffset
    }
  }

  function cloneCarouselItem(item) {
    const clone = item.cloneNode(true)

    clone.dataset.carouselClone = "true"
    clone.setAttribute("aria-hidden", "true")

    clone.querySelectorAll("a, button").forEach(function (element) {
      element.setAttribute("tabindex", "-1")
    })

    return clone
  }

  function setupCarousels(mascot) {
    document.querySelectorAll("[data-carousel]").forEach(function (carousel) {
      const track = carousel.querySelector("[data-carousel-track]")
      const previousButton = carousel.querySelector("[data-carousel-prev]")
      const nextButton = carousel.querySelector("[data-carousel-next]")

      if (!track || !previousButton || !nextButton || track.dataset.carouselReady === "true") {
        return
      }

      const originalItems = Array.from(track.children)

      if (originalItems.length < 2) {
        return
      }

      const clonesBefore = document.createDocumentFragment()
      const clonesAfter = document.createDocumentFragment()

      originalItems.forEach(function (item) {
        clonesBefore.appendChild(cloneCarouselItem(item))
        clonesAfter.appendChild(cloneCarouselItem(item))
      })

      track.insertBefore(clonesBefore, track.firstChild)
      track.appendChild(clonesAfter)
      track.dataset.carouselReady = "true"

      const firstOriginal = originalItems[0]
      const lastOriginal = originalItems[originalItems.length - 1]
      let originalStart = 0
      let originalSpan = 0
      let lastKnownScrollLeft = 0
      let activePointerId = null
      let dragStartX = 0
      let dragStartScroll = 0
      let dragged = false
      let suppressClick = false

      function getElementStart(element) {
        const trackBounds = track.getBoundingClientRect()
        const elementBounds = element.getBoundingClientRect()
        return elementBounds.left - trackBounds.left + track.scrollLeft
      }

      function recalculate(resetPosition) {
        originalStart = getElementStart(firstOriginal)
        originalSpan = getElementStart(lastOriginal) + lastOriginal.getBoundingClientRect().width - originalStart

        if (resetPosition || lastKnownScrollLeft === 0) {
          track.scrollLeft = originalStart
          lastKnownScrollLeft = track.scrollLeft
        }
      }

      function normalizeLoop() {
        if (!originalSpan) {
          return
        }

        if (track.scrollLeft < originalStart - 2) {
          track.scrollLeft += originalSpan
        } else if (track.scrollLeft > originalStart + originalSpan - 2) {
          track.scrollLeft -= originalSpan
        }
      }

      function updateMascotFromCarousel() {
        if (!originalSpan) {
          return
        }

        const relativeProgress = ((track.scrollLeft - originalStart) % originalSpan + originalSpan) % originalSpan
        const direction = track.scrollLeft >= lastKnownScrollLeft ? 1 : -1

        mascot.onHorizontalScroll(relativeProgress / originalSpan, direction)
        lastKnownScrollLeft = track.scrollLeft
      }

      function getScrollStep() {
        const gapValue = parseFloat(window.getComputedStyle(track).gap) || 0
        return firstOriginal.getBoundingClientRect().width + gapValue
      }

      function scrollByStep(direction) {
        const step = getScrollStep() * direction
        const target = track.scrollLeft + step

        track.scrollTo({
          left: target,
          behavior: reduceMotion.matches ? "auto" : "smooth"
        })
      }

      function releaseDrag(pointerId) {
        if (activePointerId !== pointerId) {
          return
        }

        track.classList.remove("is-dragging")
        suppressClick = dragged
        activePointerId = null

        window.setTimeout(function () {
          suppressClick = false
        }, 0)
      }

      previousButton.addEventListener("click", function () {
        scrollByStep(-1)
      })

      nextButton.addEventListener("click", function () {
        scrollByStep(1)
      })

      track.addEventListener("scroll", function () {
        normalizeLoop()
        updateMascotFromCarousel()
      }, { passive: true })

      track.addEventListener("pointerdown", function (event) {
        if (event.button !== 0 || event.target.closest("a, button")) {
          return
        }

        activePointerId = event.pointerId
        dragStartX = event.clientX
        dragStartScroll = track.scrollLeft
        dragged = false

        track.classList.add("is-dragging")
        track.setPointerCapture(event.pointerId)
      })

      track.addEventListener("pointermove", function (event) {
        if (activePointerId !== event.pointerId) {
          return
        }

        const delta = event.clientX - dragStartX
        dragged = dragged || Math.abs(delta) > 8
        track.scrollLeft = dragStartScroll - delta
      })

      track.addEventListener("pointerup", function (event) {
        releaseDrag(event.pointerId)
      })

      track.addEventListener("pointercancel", function (event) {
        releaseDrag(event.pointerId)
      })

      track.addEventListener("lostpointercapture", function (event) {
        releaseDrag(event.pointerId)
      })

      track.addEventListener("click", function (event) {
        if (!suppressClick) {
          return
        }

        event.preventDefault()
        event.stopPropagation()
      }, true)

      window.requestAnimationFrame(function () {
        recalculate(true)
      })

      window.addEventListener("resize", function () {
        window.requestAnimationFrame(function () {
          recalculate(true)
        })
      })
    })
  }

  const mascot = createMascotController()

  mascot.setHeaderOffset(updateHeaderOffset())
  setupCarousels(mascot)

  let lastScrollY = window.scrollY

  window.addEventListener("resize", function () {
    mascot.setHeaderOffset(updateHeaderOffset())
  })

  window.addEventListener("scroll", function () {
    const nextScrollY = window.scrollY
    const delta = nextScrollY - lastScrollY

    if (Math.abs(delta) > 1) {
      mascot.onVerticalScroll(delta > 0 ? 1 : -1)
    }

    lastScrollY = nextScrollY
  }, { passive: true })

  window.addEventListener("portfolio:menu-open", function () {
    mascot.onMenuToggle(true)
  })

  window.addEventListener("portfolio:menu-close", function () {
    mascot.onMenuToggle(false)
  })

  document.addEventListener("click", function (event) {
    const interactiveElement = event.target.closest("a, button")

    if (!interactiveElement) {
      return
    }

    const point = typeof event.clientX === "number" && typeof event.clientY === "number"
      ? { x: event.clientX, y: event.clientY }
      : getElementPoint(interactiveElement)

    mascot.onInteractiveClick(interactiveElement, point)
  })
})()
