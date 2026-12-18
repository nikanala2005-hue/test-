/* ARCOVA — interactions for the static build.
   Plain JavaScript, no framework: sticky header, mobile menu, scroll reveals,
   statistics count-up, project and article filters, contact form validation and
   the scroll-scrubbed hero video. */
(function () {
  'use strict'

  var faDigits = '۰۱۲۳۴۵۶۷۸۹'
  var faNum = function (value) {
    return String(value).replace(/\d/g, function (digit) {
      return faDigits[Number(digit)]
    })
  }
  var $ = function (selector, scope) {
    return (scope || document).querySelector(selector)
  }
  var $$ = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector))
  }
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ------------------------------- sticky header ------------------------------ */
  function initHeader() {
    var header = $('header')
    if (!header) return
    var divider = header.lastElementChild
    var onScroll = function () {
      var scrolled = window.scrollY > 24
      header.classList.toggle('bg-[#0C0F10]/95', scrolled)
      header.classList.toggle('backdrop-blur-xl', scrolled)
      header.classList.toggle('bg-transparent', !scrolled)
      if (divider) {
        divider.classList.toggle('opacity-100', scrolled)
        divider.classList.toggle('opacity-0', !scrolled)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
  }

  /* -------------------------------- mobile menu ------------------------------- */
  function initMenu() {
    var header = $('header')
    if (!header) return
    var overlay = header.nextElementSibling
    if (!overlay) return
    var aside = $('aside', overlay)
    var openButton = $('button[aria-label="باز کردن منو"]', header)

    function setOpen(open) {
      overlay.classList.toggle('pointer-events-auto', open)
      overlay.classList.toggle('opacity-100', open)
      overlay.classList.toggle('pointer-events-none', !open)
      overlay.classList.toggle('opacity-0', !open)
      overlay.setAttribute('aria-hidden', String(!open))
      if (aside) {
        aside.classList.toggle('translate-x-0', open)
        aside.classList.toggle('translate-x-full', !open)
        aside.classList.toggle('rtl:-translate-x-full', !open)
      }
      document.body.style.overflow = open ? 'hidden' : ''
    }

    if (openButton) openButton.addEventListener('click', function () { setOpen(true) })
    $$('button[aria-label="بستن منو"]', overlay).forEach(function (button) {
      button.addEventListener('click', function () { setOpen(false) })
    })
    $$('a', overlay).forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false) })
    })
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setOpen(false)
    })
  }

  /* ---------------------------------- reveal ---------------------------------- */
  function initReveal() {
    var items = $$('.reveal')
    if (!items.length) return
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('is-visible') })
      return
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    )
    items.forEach(function (item) {
      if (item.getBoundingClientRect().top > window.innerHeight - 60) {
        item.classList.remove('is-visible')
        observer.observe(item)
      }
    })
  }

  /* ---------------------------------- stats ----------------------------------- */
  function initStats() {
    var nodes = $$('[data-countup]')
    if (!nodes.length || !('IntersectionObserver' in window)) return

    var animate = function (node) {
      var value = Number(node.getAttribute('data-countup')) || 0
      var suffix = node.getAttribute('data-suffix') || ''
      if (reduceMotion) {
        node.textContent = faNum(value) + suffix
        return
      }
      var start = performance.now()
      var tick = function (now) {
        var progress = Math.min((now - start) / 1600, 1)
        var eased = 1 - Math.pow(1 - progress, 3)
        node.textContent = faNum(Math.round(value * eased)) + suffix
        if (progress < 1) requestAnimationFrame(tick)
      }
      node.textContent = faNum(0) + suffix
      requestAnimationFrame(tick)
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.3 },
    )
    nodes.forEach(function (node) { observer.observe(node) })
  }

  /* ------------------------------ project filters ----------------------------- */
  function initProjectFilters() {
    var buttons = $$('button[data-filter]')
    if (!buttons.length) return
    var cards = $$('a[data-category]')
    var counter = $('[data-project-count]')
    var grid = cards.length ? cards[0].closest('.grid') : null
    var empty = null

    if (grid) {
      empty = document.createElement('p')
      empty.className = 'py-24 text-center text-[14px] leading-[1.9] text-ink/50'
      empty.textContent = 'پروژه‌ای با این فیلتر یافت نشد.'
      empty.hidden = true
      grid.parentNode.insertBefore(empty, grid.nextSibling)
    }

    function apply(filter) {
      var visible = 0
      cards.forEach(function (card) {
        var wrap = card.closest('.reveal') || card
        var show = filter === 'همه' || card.getAttribute('data-category') === filter
        wrap.hidden = !show
        if (show) visible += 1
      })
      if (counter) counter.textContent = faNum(visible) + ' پروژه'
      if (empty) empty.hidden = visible !== 0
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var filter = button.getAttribute('data-filter')
        buttons.forEach(function (other) {
          var active = other === button
          other.setAttribute('aria-pressed', String(active))
          other.classList.toggle('text-gold-muted', active)
          other.classList.toggle('text-ink/45', !active)
          other.classList.toggle('hover:text-ink', !active)
        })
        apply(filter)
      })
    })
  }

  /* ------------------------------ article filters ----------------------------- */
  function initInsightFilters() {
    var buttons = $$('button[data-category]')
    if (!buttons.length) return
    var input = $('#insights-search')
    var cards = $$('a[data-search]')
    var featured = $('a[data-featured]')
    var featuredWrap = featured ? featured.closest('.reveal') || featured : null
    var grid = cards.length ? cards[0].closest('.grid') : null
    var empty = null

    if (grid) {
      empty = document.createElement('p')
      empty.className = 'py-24 text-center text-[14.5px] leading-[1.9] text-ink/50'
      empty.textContent =
        'مقاله‌ای مطابق جستجوی شما یافت نشد. عبارت دیگری را امتحان کنید یا دسته‌بندی را تغییر دهید.'
      empty.hidden = true
      grid.parentNode.insertBefore(empty, grid.nextSibling)
    }

    var state = { category: 'همه', query: '' }

    var matches = function (card, term) {
      var inCategory = state.category === 'همه' || card.getAttribute('data-category') === state.category
      var text = (card.getAttribute('data-search') || '').toLowerCase()
      return inCategory && (!term || text.indexOf(term) !== -1)
    }

    function apply() {
      var term = state.query.trim().toLowerCase()
      var featuredShown = false
      if (featured) {
        featuredShown = matches(featured, term)
        featuredWrap.hidden = !featuredShown
      }

      var visible = 0
      cards.forEach(function (card) {
        var wrap = card.closest('.reveal') || card
        var show = matches(card, term)
        wrap.hidden = !show
        if (show) visible += 1
      })
      if (empty) empty.hidden = visible !== 0 || featuredShown
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        state.category = button.getAttribute('data-category')
        buttons.forEach(function (other) {
          var active = other === button
          other.setAttribute('aria-pressed', String(active))
          other.classList.toggle('text-gold-muted', active)
          other.classList.toggle('text-ink/45', !active)
          other.classList.toggle('hover:text-ink', !active)
        })
        apply()
      })
    })

    if (input) {
      input.addEventListener('input', function () {
        state.query = input.value
        apply()
      })
    }
  }

  /* -------------------------------- contact form ------------------------------ */
  function initContactForm() {
    var form = $('form')
    if (!form || !form.querySelector('input[name="fullName"]')) return
    var host = form.parentNode
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
    var panel = null

    var field = function (name) { return form.querySelector('[name="' + name + '"]') }
    var value = function (name) { var node = field(name); return node ? node.value : '' }

    function clearErrors() {
      $$('.field-error', form).forEach(function (node) { node.remove() })
      $$('[aria-invalid="true"]', form).forEach(function (node) { node.removeAttribute('aria-invalid') })
    }

    function showError(name, text) {
      var node = field(name)
      if (!node) return
      var box = document.createElement('p')
      box.className = 'field-error mt-1.5 text-[11.5px] text-[#9a3d2b]'
      box.textContent = text
      node.parentNode.appendChild(box)
      node.setAttribute('aria-invalid', 'true')
    }

    function showSuccess() {
      var reference = Math.random().toString(36).slice(2, 8).toUpperCase()
      panel = document.createElement('div')
      panel.className = 'flex min-h-[420px] flex-col items-start justify-center'
      panel.innerHTML =
        '<span class="grid h-12 w-12 place-items-center rounded-full border border-gold-muted text-gold-muted">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-5 w-5"><path d="m4 12.5 5 5L20 6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span>' +
        '<h3 class="mt-7 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-[1.4] text-ink">سپاس از شما. درخواست‌تان به دست ما رسید.</h3>' +
        '<p class="mt-4 max-w-md text-[13.5px] leading-[1.9] text-ink/60">یکی از اعضای استودیو حداکثر تا دو روز کاری با شما تماس می‌گیرد. کد پیگیری شما ' +
        '<span class="font-semibold text-ink" dir="ltr">ARCOVA-' + reference + '</span> است.</p>' +
        '<button type="button" class="mt-8 border border-ink/25 px-7 py-4 text-[12px] font-semibold text-ink transition-colors hover:border-gold-muted hover:text-gold-muted">ارسال درخواست دیگر</button>'
      form.hidden = true
      host.appendChild(panel)
      $('button', panel).addEventListener('click', restore)
      window.scrollTo({ top: host.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' })
    }

    function restore() {
      if (panel) {
        panel.remove()
        panel = null
      }
      form.hidden = false
      form.reset()
      clearErrors()
      var button = form.querySelector('button[type="submit"]')
      if (button) {
        button.disabled = false
        button.textContent = 'ارسال درخواست'
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault()
      clearErrors()

      var invalid = false
      if (value('fullName').trim().length < 2) {
        showError('fullName', 'لطفاً نام و نام خانوادگی خود را کامل وارد کنید.')
        invalid = true
      }
      if (!value('email').trim()) {
        showError('email', 'لطفاً نشانی ایمیل خود را وارد کنید.')
        invalid = true
      } else if (!emailPattern.test(value('email').trim())) {
        showError('email', 'لطفاً یک نشانی ایمیل معتبر وارد کنید.')
        invalid = true
      }
      if (value('phone').trim() && !/^[+()\d\s-]{7,}$/.test(value('phone').trim())) {
        showError('phone', 'لطفاً یک شماره تماس معتبر وارد کنید.')
        invalid = true
      }
      if (!value('projectType')) {
        showError('projectType', 'لطفاً نوع پروژه را انتخاب کنید.')
        invalid = true
      }
      if (value('message').trim().length < 10) {
        showError('message', 'لطفاً کمی بیشتر درباره پروژه‌تان برایمان بنویسید.')
        invalid = true
      }
      if (invalid) return

      var button = form.querySelector('button[type="submit"]')
      if (button) {
        button.disabled = true
        button.textContent = 'در حال ارسال…'
      }
      window.setTimeout(showSuccess, 700)
    })
  }

  /* ------------------------------- cinematic hero ----------------------------- */
  function initHero() {
    var section = $('[data-hero]')
    if (!section) return
    var video = $('[data-hero-video]', section)
    var layer = $('[data-hero-layer]', section)
    var content = $('[data-hero-content]', section)
    var bar = $('[data-hero-bar]', section)
    var percent = $('[data-hero-percent]', section)
    var hint = $('[data-hero-hint]', section)

    var SOURCES = { desktop: 'assets/video/hero-scrub-2.mp4', mobile: 'assets/video/hero-scrub-2-mobile.mp4' }
    var SCROLL = { desktop: 200, tablet: 170, mobile: 130 }
    var clamp01 = function (value) { return value < 0 ? 0 : value > 1 ? 1 : value }
    var smoothstep = function (edge0, edge1, value) {
      var t = clamp01((value - edge0) / (edge1 - edge0))
      return t * t * (3 - 2 * t)
    }

    var duration = 0
    var sectionTop = 0
    var distance = 1
    var progress = 0
    var lastSeek = -1
    var lastPercent = -1
    var rafId = 0
    var running = false

    function measure() {
      var rect = section.getBoundingClientRect()
      sectionTop = rect.top + window.scrollY
      distance = Math.max(1, rect.height - window.innerHeight)
    }

    function paint(p) {
      if (layer) {
        var scale = 1 + 0.075 * p
        var tilt = 0.9 * (1 - smoothstep(0, 0.35, p))
        var lift = -2.4 * p
        layer.style.transform =
          'perspective(1800px) translate3d(0, ' + lift.toFixed(3) + '%, 0) rotateX(' + tilt.toFixed(3) + 'deg) scale(' + scale.toFixed(4) + ')'
      }
      if (content) {
        var fade = 1 - smoothstep(0.05, 0.44, p)
        content.style.opacity = fade.toFixed(3)
        content.style.transform = 'translate3d(0, ' + (-64 * p).toFixed(2) + 'px, 0)'
        content.style.pointerEvents = fade < 0.12 ? 'none' : 'auto'
      }
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')'
      if (percent) {
        var value = Math.round(p * 100)
        if (value !== lastPercent) {
          percent.textContent = faNum(value) + '٪'
          lastPercent = value
        }
      }
      if (hint) hint.style.opacity = clamp01(1 - p * 3.2).toFixed(3)
    }

    function seekTo(time) {
      if (!video || !duration) return
      var target = Math.min(duration - 0.001, Math.max(0, time))
      if (Math.abs(target - lastSeek) < 0.02 || video.seeking) return
      lastSeek = target
      if (typeof video.fastSeek === 'function') video.fastSeek(target)
      else video.currentTime = target
    }

    function tick() {
      rafId = requestAnimationFrame(tick)
      var next = clamp01((window.scrollY - sectionTop) / distance)
      if (Math.abs(next - progress) > 0.25) progress = next
      else progress += (next - progress) * 0.18
      if (Math.abs(next - progress) < 0.0008) progress = next
      paint(progress)
      seekTo(progress * duration)
    }

    function start() {
      if (running || reduceMotion) return
      running = true
      measure()
      rafId = requestAnimationFrame(tick)
    }

    function stop() {
      running = false
      if (rafId) cancelAnimationFrame(rafId)
      rafId = 0
    }

    function applyLayout() {
      var name = window.matchMedia('(max-width: 767px)').matches
        ? 'mobile'
        : window.matchMedia('(max-width: 1023px)').matches
          ? 'tablet'
          : 'desktop'
      section.style.height = reduceMotion ? '100dvh' : 'calc(100dvh + ' + SCROLL[name] + 'vh)'
      if (video) {
        var src = SOURCES[name === 'mobile' ? 'mobile' : 'desktop']
        if (video.getAttribute('src') !== src) {
          video.setAttribute('src', src)
          video.load()
        }
      }
      measure()
      paint(clamp01((window.scrollY - sectionTop) / distance))
    }

    if (video) {
      var syncDuration = function () {
        if (Number.isFinite(video.duration) && video.duration > 0) {
          duration = video.duration
          lastSeek = -1
        }
      }
      video.addEventListener('loadedmetadata', function () {
        syncDuration()
        video.pause()
        if (video.readyState >= 1) {
          video.currentTime = 0
          lastSeek = 0
        }
      })
      video.addEventListener('durationchange', syncDuration)
      var markReady = function () {
        video.style.opacity = '1'
        if (hint) hint.textContent = 'برای دیدن، اسکرول کنید'
      }
      video.addEventListener('loadeddata', markReady)
      video.addEventListener('canplay', markReady)
      video.addEventListener('error', function () {
        video.style.opacity = '0'
        if (hint) hint.textContent = 'ویدیو در دسترس نیست'
      })
      if (video.readyState >= 1) {
        syncDuration()
        video.style.opacity = '1'
      }
      if (!reduceMotion) {
        var unlock = function () {
          var attempt = video.play()
          if (attempt && typeof attempt.then === 'function') attempt.then(function () { video.pause() }).catch(function () {})
          else video.pause()
        }
        window.addEventListener('touchstart', unlock, { once: true, passive: true })
      }
    }

    applyLayout()
    paint(0)

    if (reduceMotion) return

    window.addEventListener('resize', applyLayout)
    window.addEventListener('orientationchange', applyLayout)

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        function (entries) {
          if (entries[0].isIntersecting) start()
          else stop()
        },
        { rootMargin: '20% 0px' },
      ).observe(section)
    }
    start()
  }

  /* ---------------------------------- boot ----------------------------------- */
  function boot() {
    initHeader()
    initMenu()
    initReveal()
    initStats()
    initProjectFilters()
    initInsightFilters()
    initContactForm()
    initHero()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
