(function () {
  'use strict';

  function initCodeRain() {
    var canvas = document.getElementById('particles-canvas');

    if (!canvas || !canvas.getContext) {
      return;
    }

    var ctx = canvas.getContext('2d');

    if (!ctx) {
      return;
    }

    var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    var themeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    var fontSize = 16;
    var width = 0;
    var height = 0;
    var dpr = 1;
    var columns = [];
    var frameId = 0;
    var running = false;
    var lastFrameTime = 0;
    var rainColor = '0,138,53';
    var glyphs = '01{}[]<>/\\|=+-*#';

    function updateInk() {
      var color = getComputedStyle(document.documentElement)
        .getPropertyValue('--matrix-rain')
        .trim()
        .replace('#', '');

      if (/^[0-9a-fA-F]{6}$/.test(color)) {
        rainColor = [
          parseInt(color.substring(0, 2), 16),
          parseInt(color.substring(2, 4), 16),
          parseInt(color.substring(4, 6), 16)
        ].join(',');
      }
    }

    function createColumns() {
      var count = Math.min(Math.ceil(width / fontSize), 180);
      columns = [];

      for (var i = 0; i < count; i++) {
        columns.push({
          x: i * fontSize,
          y: Math.random() * height,
          speed: 28 + Math.random() * 48,
          length: 8 + Math.floor(Math.random() * 14),
          tick: 0
        });
      }
    }

    function resizeCanvas() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateInk();
      createColumns();
      drawFrame(0, false);
    }

    function drawFrame(delta, advance) {
      ctx.clearRect(0, 0, width, height);
      ctx.font = fontSize + 'px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      columns.forEach(function (column) {
        if (advance) {
          column.y += column.speed * delta;
          column.tick += delta;

          if (column.tick > 0.12) {
            column.tick = 0;
            column.glyph = glyphs.charAt(
              Math.floor(Math.random() * glyphs.length)
            );
          }

          if (column.y - column.length * fontSize > height) {
            column.y = -Math.random() * height * 0.7;
            column.length = 8 + Math.floor(Math.random() * 14);
          }
        }

        for (var i = 0; i < column.length; i++) {
          var y = column.y - i * fontSize;

          if (y < -fontSize || y > height) {
            continue;
          }

          var opacity = Math.max(0.035, 0.72 * (1 - i / column.length));
          var glyph = i === 0
            ? (column.glyph || '0')
            : glyphs.charAt((i + Math.floor(column.x / fontSize)) % glyphs.length);

          ctx.fillStyle = 'rgba(' + rainColor + ',' + opacity + ')';
          ctx.fillText(glyph, column.x + fontSize / 2, y);
        }
      });
    }

    function animate(timestamp) {
      if (!running) {
        return;
      }

      if (timestamp - lastFrameTime >= 40) {
        var delta = lastFrameTime
          ? Math.min((timestamp - lastFrameTime) / 1000, 0.1)
          : 0;

        lastFrameTime = timestamp;
        drawFrame(delta, true);
      }

      frameId = requestAnimationFrame(animate);
    }

    function start() {
      if (running || motionQuery.matches || document.hidden) {
        return;
      }

      running = true;
      lastFrameTime = 0;
      frameId = requestAnimationFrame(animate);
    }

    function stop() {
      if (!running) {
        return;
      }

      running = false;
      cancelAnimationFrame(frameId);
      frameId = 0;
    }

    resizeCanvas();

    if (!motionQuery.matches) {
      start();
    }

    window.addEventListener('resize', resizeCanvas, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    var themeObserver = new MutationObserver(function () {
      updateInk();
      drawFrame(0, false);
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    function handleSystemThemeChange() {
      var explicitTheme = document.documentElement.getAttribute('data-theme');

      if (explicitTheme === 'light' || explicitTheme === 'dark') {
        return;
      }

      updateInk();
      drawFrame(0, false);
    }

    if (typeof themeQuery.addEventListener === 'function') {
      themeQuery.addEventListener('change', handleSystemThemeChange);
    } else if (typeof themeQuery.addListener === 'function') {
      themeQuery.addListener(handleSystemThemeChange);
    }

    function handleMotionChange(event) {
      if (event.matches) {
        stop();
        drawFrame(0, false);
      } else {
        start();
      }
    }

    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(handleMotionChange);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCodeRain, { once: true });
  } else {
    initCodeRain();
  }
})();
