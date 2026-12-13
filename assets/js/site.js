/* 이아 (EIA) — 작가 홈페이지 스크립트
   의존성 없음. 필터 · 라이트박스 · 스크롤 상태만 담당한다. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------- header */
  var header = document.querySelector(".site-header");
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle("is-solid", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ------------------------------------------------------ mobile menu */
  var menuBtn = document.querySelector(".menu-btn");
  var mobileMenu = document.querySelector(".mobile-menu");
  function closeMenu() {
    document.body.classList.remove("menu-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  if (mobileMenu) {
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* --------------------------------------------------------- reveal */
  var works = Array.prototype.slice.call(document.querySelectorAll(".work"));
  var io = null;
  if ("IntersectionObserver" in window && !reduceMotion) {
    io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    works.forEach(function (w, i) {
      w.style.transitionDelay = (i % 3) * 70 + "ms";
      io.observe(w);
    });
  } else {
    works.forEach(function (w) { w.classList.add("is-in"); });
  }

  /* --------------------------------------------------------- filters */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter"));
  var countEl = document.querySelector("[data-work-count]");
  var currentFilter = "all";
  var visible = works.slice();

  function applyFilter(value) {
    currentFilter = value;
    visible = [];
    works.forEach(function (w) {
      var match = value === "all" || w.getAttribute("data-year") === value;
      if (match) {
        w.hidden = false;
        w.classList.add("is-in");
        visible.push(w);
      } else {
        w.hidden = true;
      }
    });
    filterBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-filter") === value ? "true" : "false");
    });
    if (countEl) {
      countEl.textContent = value === "all" ? countEl.dataset.total + " works · 2022–2026" : visible.length + " works · " + value;
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.getAttribute("data-filter"));
    });
  });

  /* -------------------------------------------------------- lightbox */
  var lb = document.querySelector(".lightbox");
  if (!lb) return;

  var lbImg = lb.querySelector(".lb-stage img");
  var lbTitle = lb.querySelector(".lb-title");
  var lbSeries = lb.querySelector(".lb-series");
  var lbSpec = lb.querySelector(".lb-spec");
  var lbNote = lb.querySelector(".lb-note");
  var lbIndex = lb.querySelector(".lb-index");
  var lbCount = lb.querySelector(".lb-count");
  var btns = lb.querySelectorAll("[data-lb]");
  var current = 0;
  var lastFocus = null;

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function dataOf(work) {
    var tpl = work.querySelector("template.work-data");
    var out = {};
    if (!tpl) return out;
    ["title", "series", "medium", "size", "year", "note", "img", "alt"].forEach(function (key) {
      var el = tpl.content.querySelector(".d-" + key);
      if (el) out[key] = el.textContent.trim();
    });
    return out;
  }

  function render(i) {
    if (!visible.length) return;
    current = (i + visible.length) % visible.length;
    var work = visible[current];
    var d = dataOf(work);
    lbImg.src = d.img || "";
    lbImg.alt = d.alt || d.title || "";
    lbTitle.textContent = d.title || "";
    if (lbSeries) {
      lbSeries.textContent = d.series || "";
      lbSeries.hidden = !d.series;
    }
    lbSpec.innerHTML =
      row("Year", d.year) + row("Medium", d.medium) + row("Size", d.size);
    if (lbNote) {
      if (d.note) {
        lbNote.innerHTML = '<span class="note-label">Artist’s Note</span>';
        d.note.split(/\n{2,}/).forEach(function (para) {
          var p = document.createElement("span");
          p.textContent = para;
          p.style.display = "block";
          p.style.marginBottom = "1em";
          lbNote.appendChild(p);
        });
        lbNote.hidden = false;
      } else {
        lbNote.hidden = true;
        lbNote.innerHTML = "";
      }
    }
    lbIndex.textContent = "No. " + pad(current + 1);
    lbCount.textContent = pad(current + 1) + " / " + pad(visible.length);

    // 이웃 이미지 미리 받기
    [current + 1, current - 1].forEach(function (n) {
      var w = visible[(n + visible.length) % visible.length];
      if (w && w !== work) {
        var t = w.querySelector("template.work-data .d-img");
        if (t) { var im = new Image(); im.src = t.textContent.trim(); }
      }
    });
  }

  function row(label, value) {
    if (!value) return "";
    return "<div><dt>" + label + "</dt><dd>" + escapeHtml(value) + "</dd></div>";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function openLb(work) {
    lastFocus = document.activeElement;
    var i = visible.indexOf(work);
    render(i < 0 ? 0 : i);
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    var close = lb.querySelector(".lb-close");
    if (close) close.focus();
  }

  function closeLb() {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  works.forEach(function (work) {
    var btn = work.querySelector(".work-btn");
    if (!btn) return;
    btn.addEventListener("click", function () { openLb(work); });
  });

  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var action = b.getAttribute("data-lb");
      if (action === "close") closeLb();
      if (action === "prev") render(current - 1);
      if (action === "next") render(current + 1);
    });
  });

  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target.classList.contains("lb-stage")) closeLb();
  });

  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowRight") render(current + 1);
    if (e.key === "ArrowLeft") render(current - 1);
  });

  // 스와이프(모바일)
  var touchX = null;
  lb.addEventListener("touchstart", function (e) {
    if (e.touches.length === 1) touchX = e.touches[0].clientX;
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = (e.changedTouches[0] ? e.changedTouches[0].clientX : touchX) - touchX;
    if (Math.abs(dx) > 56) render(current + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });

  /* --------------------------------------------- 이미지 저장 방지(가볍게) */
  document.addEventListener("contextmenu", function (e) {
    if (e.target && e.target.tagName === "IMG") e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    if (e.target && e.target.tagName === "IMG") e.preventDefault();
  });

  /* ------------------------------------------------ 현재 섹션 표시 */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = navLinks
    .map(function (a) {
      var id = a.getAttribute("href");
      return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) {
            a.classList.toggle("is-current", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }
})();
