(function () {
  var appRegistry = {};

  var screenEl = document.querySelector('.screen');
  var homeScreen = document.querySelector('.home-screen');
  var homeBg = document.querySelector('.home-bg');
  var appGrid = document.querySelector('.home-screen .app-grid');
  var dock = document.querySelector('.dock');

  var currentAppId = null;
  var currentIconEl = null;
  var currentIconData = null;
  var currentWindowContainer = null;
  var currentHomeIndicator = null;

  var ICON_RADIUS = 14;

  function getScreenSize() {
    var rect = screenEl.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }

  function getWindowRadius() {
    var rs = getComputedStyle(screenEl).borderRadius;
    var n = parseFloat(rs);
    return isNaN(n) ? 0 : n;
  }

  function registerApp(name, config) {
    appRegistry[name] = config;
  }

  function getApp(name) {
    return appRegistry[name] || null;
  }

  function getIconPosition(appName) {
    var icon = document.querySelector('.home-screen .app-icon[data-app="' + appName + '"]');
    if (!icon) return { x: 30, y: 120, cx: 30, cy: 120, bgW: 58, bgH: 58 };
    var screenRect = screenEl.getBoundingClientRect();
    var iconRect = icon.getBoundingClientRect();
    var iconBg = icon.querySelector('.icon-bg');
    var bgRect = iconBg ? iconBg.getBoundingClientRect() : iconRect;
    var w = bgRect.width;
    var h = bgRect.height;
    return {
      x: bgRect.left + w / 2 - screenRect.left - w / 2,
      y: bgRect.top + h / 2 - screenRect.top - h / 2,
      cx: bgRect.left + w / 2 - screenRect.left,
      cy: bgRect.top + h / 2 - screenRect.top,
      bgW: w,
      bgH: h
    };
  }

  function updateDesktopState() {
    if (currentAppId) {
      homeBg.style.transition = 'filter 260ms cubic-bezier(0.2, 0, 0, 1), transform 260ms cubic-bezier(0.2, 0, 0, 1)';
      homeBg.style.filter = 'blur(15px)';
      homeBg.style.transform = 'scale(1.1)';
      appGrid.style.transition = 'transform 260ms cubic-bezier(0.2, 0, 0, 1)';
      appGrid.style.transform = 'scale(0.92)';
    } else {
      homeBg.style.transition = 'filter 260ms cubic-bezier(0.2, 0, 0, 1), transform 260ms cubic-bezier(0.2, 0, 0, 1)';
      homeBg.style.filter = '';
      homeBg.style.transform = '';
      appGrid.style.transition = 'transform 260ms cubic-bezier(0.2, 0, 0, 1)';
      appGrid.style.transform = '';
    }
  }

  function open(appName) {
    if (currentAppId) return;
    var app = getApp(appName);
    if (!app) return;

    var pos = getIconPosition(appName);
    var winRadius = getWindowRadius();

    var container = document.createElement('div');
    container.className = 'launch-app-view';
    container.style.cssText = [
      'position: absolute;',
      'box-sizing: border-box;',
      'width: ' + pos.bgW + 'px;',
      'height: ' + pos.bgH + 'px;',
      'left: ' + pos.x + 'px;',
      'top: ' + pos.y + 'px;',
      'background: ' + (app.color || '#000') + ';',
      'border-radius: ' + ICON_RADIUS + 'px;',
      'overflow: hidden;',
      'z-index: 200;'
    ].join(' ');

    var content = document.createElement('div');
    content.className = 'window-content';
    content.style.cssText = 'width:100%;height:100%;opacity:0;';
    app.render(content);
    container.appendChild(content);

    screenEl.appendChild(container);

    var homeIndicator = document.createElement('div');
    homeIndicator.className = 'home-indicator';
    container.appendChild(homeIndicator);

    currentAppId = appName;
    currentIconEl = document.querySelector('.home-screen .app-icon[data-app="' + appName + '"]') || document.querySelector('.dock .app-icon[data-app="' + appName + '"]');
    currentIconData = pos;
    currentWindowContainer = container;
    currentHomeIndicator = homeIndicator;

    if (currentIconEl) {
      var iconBg = currentIconEl.querySelector('.icon-bg');
      if (iconBg) {
        iconBg.style.transition = 'transform 0.06s ease-out, opacity 0.06s ease-out';
        iconBg.style.transform = 'scale(0.85)';
        iconBg.style.opacity = '0';
      }
    }

    updateDesktopState();

    if (dock) {
      dock.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.08, 0.64, 1)';
      dock.style.transform = 'translateY(120px)';
    }

    var screenRect = screenEl.getBoundingClientRect();
    var sw = screenRect.width;
    var sh = screenRect.height;

    var openAnimation = container.animate([
      { width: pos.bgW + 'px', height: pos.bgH + 'px', left: pos.x + 'px', top: pos.y + 'px', borderRadius: ICON_RADIUS + 'px' },
      { width: sw + 'px', height: sh + 'px', left: '0px', top: '0px', borderRadius: winRadius + 'px' }
    ], {
      duration: 260,
      fill: 'forwards',
      easing: 'cubic-bezier(0.2, 0, 0, 1)'
    });

    content.style.transition = 'opacity 0.12s ease-out 0.1s';
    content.style.opacity = '1';

    openAnimation.onfinish = function () {
      container.style.width = sw + 'px';
      container.style.height = sh + 'px';
      container.style.left = '0px';
      container.style.top = '0px';
      container.style.borderRadius = winRadius + 'px';
    };
  }

  function close(appName) {
    var name = appName || currentAppId;
    if (!name) return;
    var container = currentWindowContainer;
    if (!container) return;

    var pos = getIconPosition(name);
    var winRadius = getWindowRadius();

    var screenRect = screenEl.getBoundingClientRect();
    var sw = screenRect.width;
    var sh = screenRect.height;

    container.style.width = '';
    container.style.height = '';
    container.style.left = '';
    container.style.top = '';
    container.style.borderRadius = '';
    container.style.transition = '';
    container.style.opacity = '';

    var closeAnimation = container.animate([
      { width: sw + 'px', height: sh + 'px', left: '0px', top: '0px', borderRadius: winRadius + 'px', opacity: 1 },
      { width: pos.bgW + 'px', height: pos.bgH + 'px', left: pos.x + 'px', top: pos.y + 'px', borderRadius: ICON_RADIUS + 'px', opacity: 0.5 }
    ], {
      duration: 250,
      fill: 'forwards',
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    });

    homeBg.style.transition = 'filter 250ms cubic-bezier(0.4, 0, 0.2, 1), transform 250ms cubic-bezier(0.4, 0, 0.2, 1)';
    homeBg.style.filter = '';
    homeBg.style.transform = '';

    appGrid.style.transition = 'transform 250ms cubic-bezier(0.4, 0, 0.2, 1)';
    appGrid.style.transform = '';

    if (dock) {
      dock.style.transition = 'transform 0.8s cubic-bezier(0.34, 1.08, 0.64, 1)';
      dock.style.transform = 'translateY(0)';
    }

    closeAnimation.onfinish = function () {
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
      if (currentIconEl) {
        var iconBg = currentIconEl.querySelector('.icon-bg');
        if (iconBg) {
          iconBg.style.transition = 'transform 0.15s cubic-bezier(0.34, 1.08, 0.64, 1), opacity 0.1s ease-out';
          iconBg.style.opacity = '';
          iconBg.style.transform = '';
        }
      }
      currentAppId = null;
      currentIconEl = null;
      currentIconData = null;
      currentWindowContainer = null;
      currentHomeIndicator = null;
      updateDesktopState();
    };
  }

  function pauseWindowAnimation() {
    if (!currentWindowContainer) return;
    var screenRect = screenEl.getBoundingClientRect();
    var sw = screenRect.width;
    var sh = screenRect.height;
    var winRadius = getWindowRadius();
    currentWindowContainer.style.transition = 'none';
    currentWindowContainer.style.width = sw + 'px';
    currentWindowContainer.style.height = sh + 'px';
    currentWindowContainer.style.left = '0px';
    currentWindowContainer.style.top = '0px';
    currentWindowContainer.style.borderRadius = winRadius + 'px';
    if (currentHomeIndicator) currentHomeIndicator.classList.add('hidden');
  }

  function setWindowTransform(progress, deltaX, deltaY) {
    if (!currentWindowContainer || !currentIconData) return;
    var screenRect = screenEl.getBoundingClientRect();
    var sw = screenRect.width;
    var sh = screenRect.height;
    var winRadius = getWindowRadius();
    var iconPos = currentIconData;
    var iconW = iconPos.bgW;
    var iconH = iconPos.bgH;
    var iconLeft = iconPos.cx - iconW / 2;
    var iconTop = iconPos.cy - iconH / 2;

    var p = Math.min(Math.max(progress, 0), 1);
    var effectiveDeltaX = deltaX !== undefined ? deltaX : 0;
    var effectiveDeltaY = deltaY !== undefined ? deltaY : 0;

    var width = sw + (iconW - sw) * p;
    var height = sh + (iconH - sh) * p;
    var radius = winRadius + (ICON_RADIUS - winRadius) * p;
    var left = 0 + (iconLeft - 0) * p;
    var top = 0 + (iconTop - 0) * p;

    currentWindowContainer.style.transition = 'none';
    currentWindowContainer.style.width = width + 'px';
    currentWindowContainer.style.height = height + 'px';
    currentWindowContainer.style.left = (left + effectiveDeltaX) + 'px';
    currentWindowContainer.style.top = (top + effectiveDeltaY) + 'px';
    currentWindowContainer.style.borderRadius = radius + 'px';

    homeBg.style.transition = 'none';
    var desktopBlur = 15 * (1 - p);
    var desktopScale = 1.0 + 0.1 * (1 - p);
    homeBg.style.filter = 'blur(' + desktopBlur + 'px)';
    homeBg.style.transform = 'scale(' + desktopScale + ')';

    appGrid.style.transition = 'none';
    var gridScale = 1.0 - 0.08 * (1 - p);
    appGrid.style.transform = 'scale(' + gridScale + ')';

    if (dock) {
      dock.style.transition = 'none';
      dock.style.transform = 'translateY(' + (120 * (1 - p)) + 'px)';
    }
  }

  function resumeWindowAnimation(targetProgress, isClosing, callback) {
    if (!currentWindowContainer || !currentIconData) {
      if (callback) callback();
      return;
    }

    var screenRect = screenEl.getBoundingClientRect();
    var sw = screenRect.width;
    var sh = screenRect.height;
    var winRadius = getWindowRadius();
    var iconData = currentIconData;
    var iconW = iconData.bgW;
    var iconH = iconData.bgH;
    var iconLeft = iconData.cx - iconW / 2;
    var iconTop = iconData.cy - iconH / 2;

    var p = Math.min(Math.max(targetProgress, 0), 1);

    var computedStyle = window.getComputedStyle(currentWindowContainer);
    var currentLeft = parseFloat(computedStyle.left) || 0;
    var currentTop = parseFloat(computedStyle.top) || 0;
    var currentWidth = parseFloat(computedStyle.width) || sw;
    var currentHeight = parseFloat(computedStyle.height) || sh;
    var currentRadius = parseFloat(computedStyle.borderRadius) || winRadius;

    var targetWidth = sw + (iconW - sw) * p;
    var targetHeight = sh + (iconH - sh) * p;
    var targetRadius = winRadius + (ICON_RADIUS - winRadius) * p;
    var targetLeft = 0 + (iconLeft - 0) * p;
    var targetTop = 0 + (iconTop - 0) * p;

    var duration = 250;
    var easing = isClosing ? 'cubic-bezier(0.4, 0, 0.8, 1)' : 'cubic-bezier(0.34, 1.56, 0.64, 1)';

    currentWindowContainer.style.transition = 'none';

    var anim = currentWindowContainer.animate([
      {
        width: currentWidth + 'px',
        height: currentHeight + 'px',
        left: currentLeft + 'px',
        top: currentTop + 'px',
        borderRadius: currentRadius + 'px'
      },
      {
        width: targetWidth + 'px',
        height: targetHeight + 'px',
        left: targetLeft + 'px',
        top: targetTop + 'px',
        borderRadius: targetRadius + 'px'
      }
    ], {
      duration: duration,
      easing: easing,
      fill: 'forwards'
    });

    var desktopBlur = 15 * (1 - p);
    var desktopScale = 1.0 + 0.1 * (1 - p);
    homeBg.style.transition = 'filter ' + duration + 'ms ' + easing + ', transform ' + duration + 'ms ' + easing;
    homeBg.style.filter = 'blur(' + desktopBlur + 'px)';
    homeBg.style.transform = 'scale(' + desktopScale + ')';

    var gridScale = 1.0 - 0.08 * (1 - p);
    appGrid.style.transition = 'transform ' + duration + 'ms ' + easing;
    appGrid.style.transform = 'scale(' + gridScale + ')';

    if (dock) {
      dock.style.transition = 'transform ' + (isClosing ? '400' : duration) + 'ms ' + (isClosing ? 'cubic-bezier(0.34, 1.08, 0.64, 1)' : easing);
      dock.style.transform = 'translateY(' + (120 * (1 - p)) + 'px)';
    }

    anim.onfinish = function () {
      currentWindowContainer.style.width = targetWidth + 'px';
      currentWindowContainer.style.height = targetHeight + 'px';
      currentWindowContainer.style.left = targetLeft + 'px';
      currentWindowContainer.style.top = targetTop + 'px';
      currentWindowContainer.style.borderRadius = targetRadius + 'px';

      if (isClosing) {
        homeBg.style.filter = '';
        homeBg.style.transform = '';
        appGrid.style.transform = '';
        if (dock) dock.style.transform = 'translateY(0)';
      } else {
        homeBg.style.filter = 'blur(15px)';
        homeBg.style.transform = 'scale(1.1)';
        appGrid.style.transform = 'scale(0.92)';
        if (dock) dock.style.transform = 'translateY(120px)';
      }

      if (isClosing) {
        if (currentWindowContainer.parentNode) {
          currentWindowContainer.parentNode.removeChild(currentWindowContainer);
        }
        if (currentIconEl) {
          var iconBg = currentIconEl.querySelector('.icon-bg');
          if (iconBg) {
            iconBg.style.transition = 'transform 0.15s cubic-bezier(0.34, 1.08, 0.64, 1), opacity 0.1s ease-out';
            iconBg.style.opacity = '';
            iconBg.style.transform = '';
          }
        }
        currentAppId = null;
        currentIconEl = null;
        currentIconData = null;
        currentWindowContainer = null;
        currentHomeIndicator = null;
      }

      updateDesktopState();
      if (callback) callback();
    };
  }

  var InputHandler = (function () {
    var GESTURE_ZONE_HEIGHT = 80;
    var EDGE_WIDTH = 35;
    var MIN_DELTA = 5;

    var startX = 0;
    var startY = 0;
    var startTime = 0;
    var lastX = 0;
    var lastY = 0;
    var lastTime = 0;
    var isGestureActive = false;
    var gestureType = null;
    var phoneRect = null;
    var callbacks = { onStart: null, onMove: null, onEnd: null };

    function determineGestureType(startLocalX, startLocalY, deltaX, deltaY, inBottomZone, inLeftEdge, inRightEdge) {
      if (inLeftEdge && deltaX > MIN_DELTA) {
        return 'swipe:back';
      }
      if (inRightEdge) {
        return null;
      }
      if (inBottomZone) {
        if (deltaY < -MIN_DELTA) {
          return 'swipe:home';
        }
        if (deltaY > MIN_DELTA) {
          return 'drag:close';
        }
      }
      return null;
    }

    function handleTouchStart(e) {
      phoneRect = screenEl.getBoundingClientRect();
      startX = e.touches ? e.touches[0].clientX : e.clientX;
      startY = e.touches ? e.touches[0].clientY : e.clientY;
      startTime = Date.now();
      lastX = startX;
      lastY = startY;
      lastTime = startTime;
      isGestureActive = true;
      gestureType = null;
      if (callbacks.onStart) {
        callbacks.onStart({ x: startX, y: startY, time: startTime });
      }
    }

    function handleTouchMove(e) {
      if (!isGestureActive) return;
      var currentX = e.touches ? e.touches[0].clientX : e.clientX;
      var currentY = e.touches ? e.touches[0].clientY : e.clientY;
      var deltaX = currentX - startX;
      var deltaY = currentY - startY;

      if (!gestureType && phoneRect) {
        var localStartX = startX - phoneRect.left;
        var localStartY = startY - phoneRect.top;
        var inBottomZone = localStartY > phoneRect.height - GESTURE_ZONE_HEIGHT;
        var inLeftEdge = localStartX < EDGE_WIDTH;
        var inRightEdge = localStartX > phoneRect.width - EDGE_WIDTH;
        gestureType = determineGestureType(localStartX, localStartY, deltaX, deltaY, inBottomZone, inLeftEdge, inRightEdge);
      }

      if (!gestureType) return;

      var currentTime = Date.now();
      var timeDelta = currentTime - lastTime;
      var velocityX = timeDelta > 0 ? (currentX - lastX) / timeDelta : 0;
      var velocityY = timeDelta > 0 ? (currentY - lastY) / timeDelta : 0;
      lastX = currentX;
      lastY = currentY;
      lastTime = currentTime;

      if (callbacks.onMove) {
        callbacks.onMove({
          type: gestureType,
          deltaX: deltaX,
          deltaY: deltaY,
          velocityX: velocityX,
          velocityY: velocityY,
          currentX: currentX,
          currentY: currentY,
          startX: startX,
          startY: startY
        });
      }
    }

    function handleTouchEnd(e) {
      if (!isGestureActive) return;
      var endTime = Date.now();
      var totalDeltaX = lastX - startX;
      var totalDeltaY = lastY - startY;
      var totalTime = endTime - startTime;
      var velocityX = totalTime > 0 ? totalDeltaX / totalTime : 0;
      var velocityY = totalTime > 0 ? totalDeltaY / totalTime : 0;
      isGestureActive = false;

      var finalType = gestureType;
      if (!finalType && Math.abs(totalDeltaX) > MIN_DELTA) {
        if (startX - phoneRect.left < EDGE_WIDTH) {
          finalType = 'swipe:back';
        }
      }

      if (callbacks.onEnd) {
        callbacks.onEnd({
          type: finalType,
          totalDeltaX: totalDeltaX,
          totalDeltaY: totalDeltaY,
          velocityX: velocityX,
          velocityY: velocityY,
          startX: startX,
          startY: startY
        });
      }
    }

    return {
      init: function () {
        screenEl.addEventListener('touchstart', handleTouchStart, { passive: true });
        screenEl.addEventListener('touchmove', handleTouchMove, { passive: true });
        screenEl.addEventListener('touchend', handleTouchEnd);
        screenEl.addEventListener('mousedown', handleTouchStart);
        screenEl.addEventListener('mousemove', handleTouchMove);
        window.addEventListener('mouseup', handleTouchEnd);
      },
      on: function (event, callback) {
        var key = 'on' + event.charAt(0).toUpperCase() + event.slice(1);
        if (callbacks.hasOwnProperty(key)) {
          callbacks[key] = callback;
        }
      }
    };
  })();

  var GestureController = (function () {
    var BACK_THRESHOLD = 60;
    var MIN_VELOCITY = 0.5;

    var gestureAppId = null;
    var gestureType = null;
    var startY = 0;
    var phoneRect = null;
    var startLocalY = 0;

    function onGestureStart(data) {
      if (!currentAppId) return;
      phoneRect = screenEl.getBoundingClientRect();
      var localY = data.y - phoneRect.top;
      var localX = data.x - phoneRect.left;

      gestureAppId = currentAppId;
      gestureType = null;
      startY = data.y;
      startLocalY = localY;
      pauseWindowAnimation();
    }

    function onGestureMove(data) {
      if (!gestureAppId || !phoneRect) return;
      var startLocalX = data.startX - phoneRect.left;
      var startLocalY2 = data.startY - phoneRect.top;

      if (!gestureType) {
        if (startLocalX < 35 && data.deltaX > 5) {
          gestureType = 'swipe:back';
        } else if (data.deltaY > 5 || data.deltaY < -5) {
          gestureType = 'drag:close';
        }
      }

      if (!gestureType) return;

      if (gestureType === 'drag:close' || gestureType === 'swipe:home') {
        if (startLocalY2 > 100) {
          var content = currentWindowContainer ? currentWindowContainer.querySelector('.window-content') : null;
          if (content) {
            var scrollTop = content.scrollTop || 0;
            if (scrollTop > 0 && data.deltaY > 0) {
              return;
            }
          }
        } else if (data.deltaY < 0) {
          if (startLocalY2 > 30) {
            return;
          }
        }

        var currentLocalY = data.currentY - phoneRect.top;
        var iconPos = currentIconData || { y: 120 };
        var maxDistance = phoneRect.height - iconPos.cy;
        var deltaLocalY = currentLocalY - startLocalY;
        var progress = Math.min(Math.max(Math.abs(deltaLocalY) / maxDistance, 0), 1);
        setWindowTransform(progress, data.deltaX, data.deltaY);
      } else if (gestureType === 'swipe:back') {
        if (data.deltaX > 0) {
          var content = currentWindowContainer ? currentWindowContainer.querySelector('.window-content') : null;
          if (content) {
            var translateX = Math.min(data.deltaX, phoneRect.width);
            var opacity = Math.max(0, 1 - translateX / phoneRect.width);
            content.style.transition = 'none';
            content.style.transform = 'translateX(' + translateX + 'px)';
            content.style.opacity = opacity;
          }
        }
      }
    }

    function onGestureEnd(data) {
      if (!gestureAppId || !phoneRect) return;
      var type = gestureType || data.type;

      if (type === 'drag:close' || type === 'swipe:home') {
        var currentLocalY = (data.startY + data.totalDeltaY) - phoneRect.top;
        var iconPos = currentIconData || { cy: 120 };
        var maxDistance = phoneRect.height - iconPos.cy;
        var deltaLocalY = currentLocalY - startLocalY;
        var progress = Math.min(Math.max(Math.abs(deltaLocalY) / maxDistance, 0), 1);
        var shouldClose = progress >= 0.35 || Math.abs(data.velocityY) > MIN_VELOCITY;

        if (shouldClose) {
          resumeWindowAnimation(1, true, function () {
            gestureAppId = null;
            gestureType = null;
            phoneRect = null;
          });
        } else {
          resumeWindowAnimation(0, false, function () {
            gestureAppId = null;
            gestureType = null;
            phoneRect = null;
          });
        }
      } else if (type === 'swipe:back') {
        var content = currentWindowContainer ? currentWindowContainer.querySelector('.window-content') : null;
        var shouldGoBack = data.totalDeltaX > BACK_THRESHOLD || data.velocityX > MIN_VELOCITY;
        if (shouldGoBack) {
          close();
        } else {
          if (content) {
            content.style.transition = 'transform 0.3s cubic-bezier(0.2, 0, 0, 1), opacity 0.3s cubic-bezier(0.2, 0, 0, 1)';
            content.style.transform = 'translateX(0)';
            content.style.opacity = '1';
          }
        }
        setTimeout(function () {
          if (content) {
            content.style.transition = '';
            content.style.transform = '';
            content.style.opacity = '';
          }
          gestureAppId = null;
          gestureType = null;
          phoneRect = null;
        }, 300);
      } else {
        gestureAppId = null;
        gestureType = null;
        phoneRect = null;
      }
    }

    return {
      init: function () {
        InputHandler.init();
        InputHandler.on('start', onGestureStart);
        InputHandler.on('move', onGestureMove);
        InputHandler.on('end', onGestureEnd);
      }
    };
  })();

  GestureController.init();

  window.appLaunch = {
    launch: function (iconEl, appName) {
      open(appName);
    },
    close: function () {
      close();
    },
    registerApp: registerApp,
    getApp: getApp
  };
})();