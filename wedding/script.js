/* ============================================
   김시원 ♥ 최수현 모바일 청첩장 — script
   ============================================ */
(function () {
  'use strict';

  /* ---------- 달력 (2027년 2월) ---------- */
  var calEl = document.getElementById('cal');
  if (calEl) {
    var dow = ['일', '월', '화', '수', '목', '금', '토'];
    var year = 2027, month = 2;            // 2월
    var firstDay = new Date(year, month - 1, 1).getDay(); // 1 (월)
    var lastDate = new Date(year, month, 0).getDate();    // 28
    var html = '';

    for (var d = 0; d < 7; d++) {
      var cls = 'cal__dow';
      if (d === 0) cls += ' cal__dow--sun';
      if (d === 6) cls += ' cal__dow--sat';
      html += '<div class="' + cls + '">' + dow[d] + '</div>';
    }

    for (var b = 0; b < firstDay; b++) {
      html += '<div class="cal__day" aria-hidden="true"></div>';
    }

    for (var n = 1; n <= lastDate; n++) {
      var dayCls = 'cal__day';
      var dowIdx = (firstDay + n - 1) % 7;
      if (n !== 28) {
        if (dowIdx === 0) dayCls += ' is-sun';
        if (dowIdx === 6) dayCls += ' is-sat';
      }
      if (n === 28) {
        dayCls += ' cal__day--wedding';
        html += '<div class="' + dayCls + '" aria-label="2월 28일 예식일">' + n + '</div>';
      } else {
        html += '<div class="' + dayCls + '">' + n + '</div>';
      }
    }

    calEl.innerHTML = html;
  }

  /* ---------- 카운트다운 ---------- */
  var target = new Date('2027-02-28T14:28:00+09:00').getTime();
  var el = {
    days: document.getElementById('cdDays'),
    hours: document.getElementById('cdHours'),
    minutes: document.getElementById('cdMinutes'),
    seconds: document.getElementById('cdSeconds'),
    chip: document.getElementById('ddayChip')
  };

  function pad(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function tick() {
    if (!el.days) return;
    var diff = target - Date.now();

    if (diff <= 0) {
      el.days.textContent = '0';
      el.hours.textContent = '00';
      el.minutes.textContent = '00';
      el.seconds.textContent = '00';
      if (el.chip) el.chip.textContent = 'D-DAY';
      return;
    }

    var day = Math.floor(diff / 86400000);
    var hour = Math.floor((diff % 86400000) / 3600000);
    var min = Math.floor((diff % 3600000) / 60000);
    var sec = Math.floor((diff % 60000) / 1000);

    el.days.textContent = day;
    el.hours.textContent = pad(hour);
    el.minutes.textContent = pad(min);
    el.seconds.textContent = pad(sec);

    if (el.chip) {
      el.chip.textContent = day > 0 ? 'D-' + day : 'D-DAY';
    }
  }

  tick();
  setInterval(tick, 1000);

  /* ---------- 스크롤 등장 ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(function (node) { io.observe(node); });
  } else {
    reveals.forEach(function (node) { node.classList.add('is-in'); });
  }

  /* ---------- 히어로 스크롤 힌트 ---------- */
  var hint = document.querySelector('.scroll-hint');
  if (hint) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 40) {
        hint.classList.add('is-hidden');
      }
    }, { passive: true });
  }

  /* ---------- 토스트 / 복사 ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message || '복사되었습니다';
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
    }, 2000);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, message) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(message);
      }).catch(function () {
        showToast(fallbackCopy(text) ? message : '복사에 실패했습니다. 길게 눌러 복사해 주세요.');
      });
    } else {
      showToast(fallbackCopy(text) ? message : '복사에 실패했습니다. 길게 눌러 복사해 주세요.');
    }
  }

  function currentUrl() {
    return window.location.origin + window.location.pathname;
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-copy-label') || '복사되었습니다');
    });
  });

  document.querySelectorAll('[data-copy-url]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(currentUrl(), btn.getAttribute('data-copy-label') || '링크가 복사되었습니다');
    });
  });

  /* ---------- 공유 ---------- */
  var shareBtn = document.getElementById('shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var data = {
        title: '김시원 ♥ 최수현 결혼합니다',
        text: '2027.02.28 SUN PM 2:28 · 제이스퀘어호텔 1관 제우스홀',
        url: currentUrl()
      };

      if (navigator.share) {
        navigator.share(data).catch(function () { /* 사용자가 취소한 경우 */ });
      } else {
        copyText(data.url, '링크가 복사되었습니다');
      }
    });
  }

  /* ---------- 갤러리 라이트박스 ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.gallery__item'));
  var photos = items.map(function (item) {
    var img = item.querySelector('img');
    return { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' };
  });

  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCounter = document.getElementById('lbCounter');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var lbStage = document.getElementById('lbStage');
  var current = 0;
  var lastFocus = null;

  function render(index) {
    if (!photos.length) return;
    current = (index + photos.length) % photos.length;
    lbImg.classList.add('is-swapping');
    var next = new Image();
    next.onload = function () {
      lbImg.src = photos[current].src;
      lbImg.alt = photos[current].alt;
      lbImg.classList.remove('is-swapping');
    };
    next.src = photos[current].src;
    if (lbCounter) {
      lbCounter.textContent = (current + 1) + ' / ' + photos.length;
    }
  }

  function openLb(index) {
    if (!lb) return;
    lastFocus = document.activeElement;
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    render(index);
    if (lbClose) lbClose.focus();
  }

  function closeLb() {
    if (!lb) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  items.forEach(function (item) {
    item.addEventListener('click', function () {
      openLb(parseInt(item.getAttribute('data-index'), 10) || 0);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lbPrev) lbPrev.addEventListener('click', function (e) { e.stopPropagation(); render(current - 1); });
  if (lbNext) lbNext.addEventListener('click', function (e) { e.stopPropagation(); render(current + 1); });

  if (lb) {
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target === lbStage) closeLb();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!lb || !lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') render(current - 1);
    if (e.key === 'ArrowRight') render(current + 1);
  });

  /* 스와이프 */
  var touchX = 0;
  var touchY = 0;
  if (lb) {
    lb.addEventListener('touchstart', function (e) {
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });

    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        render(dx < 0 ? current + 1 : current - 1);
      } else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) {
        closeLb();
      }
    }, { passive: true });
  }

  /* ---------- 영상 첫 재생 시 소리 켜기 ---------- */
  var video = document.getElementById('ourVideo');
  if (video) {
    video.addEventListener('play', function () {
      video.muted = false;
    }, { once: true });
  }
})();
