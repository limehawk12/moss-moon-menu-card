(function () {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  var TABS = ["menu", "about", "photos", "contact"];

  var tabButtons = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = {};
  TABS.forEach(function (id) {
    panels[id] = document.getElementById("panel-" + id);
  });

  function tabIdFromHash() {
    var hash = (location.hash || "").replace(/^#/, "").toLowerCase();
    if (TABS.indexOf(hash) !== -1) return hash;
    return "menu";
  }

  function activate(id, opts) {
    opts = opts || {};
    if (TABS.indexOf(id) === -1) id = "menu";

    tabButtons.forEach(function (btn) {
      var on = btn.getAttribute("aria-controls") === "panel-" + id;
      btn.setAttribute("aria-selected", on ? "true" : "false");
      btn.tabIndex = on ? 0 : -1;
    });

    TABS.forEach(function (pid) {
      var panel = panels[pid];
      if (!panel) return;
      if (pid === id) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });

    if (opts.updateHash) {
      var next = "#" + id;
      if (location.hash !== next) {
        history.replaceState(null, "", next);
      }
    }
    // Keep the card header in view; the hash is only a tab deep-link.
    window.scrollTo(0, 0);

    if (opts.focusTab) {
      var active = tabButtons.filter(function (btn) {
        return btn.getAttribute("aria-controls") === "panel-" + id;
      })[0];
      if (active) active.focus();
    }
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activate(btn.getAttribute("aria-controls").replace(/^panel-/, ""), { updateHash: true });
    });
  });

  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    tablist.addEventListener("keydown", function (e) {
      var current = tabButtons.indexOf(document.activeElement);
      if (current < 0) return;
      var next = current;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (current + 1) % tabButtons.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (current - 1 + tabButtons.length) % tabButtons.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabButtons.length - 1;
      else return;
      e.preventDefault();
      var id = tabButtons[next].getAttribute("aria-controls").replace(/^panel-/, "");
      activate(id, { updateHash: true, focusTab: true });
    });
  }

  window.addEventListener("hashchange", function () {
    activate(tabIdFromHash(), { updateHash: false });
  });

  activate(tabIdFromHash(), { updateHash: false });

  /* Photos carousel */
  var slides = document.querySelector(".slides");
  var prev = document.querySelector(".car-prev");
  var next = document.querySelector(".car-next");
  var dots = Array.prototype.slice.call(document.querySelectorAll(".dot"));

  function slideNodes() {
    return slides ? Array.prototype.slice.call(slides.querySelectorAll(".slide")) : [];
  }

  /* Scroll position that lines this slide up in the track.
     Uses offsetLeft so the 0.7rem gap between slides is included. */
  function slideScrollLeft(slide) {
    var pad = 0;
    var cs = getComputedStyle(slides);
    var raw = cs.scrollPaddingLeft;
    if (raw && raw !== "auto") pad = parseFloat(raw) || 0;
    var left = slide.offsetLeft - slides.offsetLeft - pad;
    /* If snap is centered and the slide is narrower than the track, shift to center. */
    if (cs.scrollSnapType && slide.offsetWidth < slides.clientWidth - 1) {
      left -= (slides.clientWidth - slide.offsetWidth) / 2;
    }
    return left;
  }

  function currentIndex() {
    var nodes = slideNodes();
    if (!nodes.length) return 0;
    var x = slides.scrollLeft;
    var best = 0;
    var bestDist = Infinity;
    for (var i = 0; i < nodes.length; i++) {
      var dist = Math.abs(slideScrollLeft(nodes[i]) - x);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    return best;
  }

  function goTo(i) {
    var nodes = slideNodes();
    var count = nodes.length || dots.length || 17;
    if (i < 0) i = 0;
    if (i > count - 1) i = count - 1;
    if (!nodes[i]) return;
    slides.scrollTo({ left: slideScrollLeft(nodes[i]), behavior: "smooth" });
    syncDots(i);
  }

  function syncDots(i) {
    dots.forEach(function (dot, idx) {
      if (idx === i) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  if (slides) {
    if (prev) prev.addEventListener("click", function () { goTo(currentIndex() - 1); });
    if (next) next.addEventListener("click", function () { goTo(currentIndex() + 1); });
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        goTo(Number(dot.getAttribute("data-index") || 0));
      });
    });
    var ticking = false;
    function syncFromScroll() {
      syncDots(currentIndex());
    }
    slides.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        syncFromScroll();
        ticking = false;
      });
    }, { passive: true });
    slides.addEventListener("scrollend", syncFromScroll);
    syncDots(0);
  }
})();
