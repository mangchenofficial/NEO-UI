(function () {
  var state = 'lockscreen';
  var animating = false;

  var lockScreen = document.querySelector('.lock-screen');
  var homeScreen = document.querySelector('.home-screen');
  var lockTimeEl = document.querySelector('.lock-time');
  var lockDateEl = document.querySelector('.lock-date');
  var statusTimeEls = document.querySelectorAll('.status-time');
  var dock = document.querySelector('.dock');
  var searchDots = document.querySelector('.search-dots');
  var statusBarHome = document.querySelector('.status-bar-home');
  var screenEl = document.querySelector('.screen');

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function updateTime() {
    var now = new Date();
    var hours = now.getHours();
    var minutes = now.getMinutes();
    var timeStr = pad(hours) + ':' + pad(minutes);
    if (lockTimeEl) lockTimeEl.textContent = timeStr;
    statusTimeEls.forEach(function (el) { el.textContent = timeStr; });
  }

  function updateDate() {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth() + 1;
    var day = now.getDate();
    var weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    var weekday = weekdays[now.getDay()];
    if (lockDateEl) lockDateEl.textContent = year + '年' + month + '月' + day + '日 ' + weekday;
  }

  function resetAllAnimations() {
    document.querySelectorAll('.app-icon').forEach(function (el) {
      el.style.transition = 'none';
      el.style.transform = '';
      el.style.opacity = '';
    });
    if (dock) {
      dock.style.transition = 'none';
      dock.style.transform = '';
      dock.style.opacity = '';
      dock.classList.remove('entered');
    }
    if (searchDots) searchDots.classList.remove('entered');
    if (statusBarHome) statusBarHome.classList.remove('entered');
  }

  function unlock() {
    if (state !== 'lockscreen' || animating) return;
    animating = true;
    state = 'homescreen';

    resetAllAnimations();
    lockScreen.classList.add('unlocked');

    homeScreen.classList.remove('hidden');
    homeScreen.classList.add('showing');

    var allIcons = document.querySelectorAll('.home-screen .app-icon');
    var gridIcons = [];
    allIcons.forEach(function (icon) {
      if (!icon.closest('.dock')) gridIcons.push(icon);
    });

    if (statusBarHome) statusBarHome.classList.add('entered');

    var screenRect = screenEl.getBoundingClientRect();
    var sw = screenRect.width;
    var sh = screenRect.height;
    var anchorX = 0;
    var anchorY = 0;
    var anchorCount = 0;
    gridIcons.forEach(function (icon, idx) {
      var row = Math.floor(idx / 4);
      if (row !== 1 && row !== 2) return;
      var rect = icon.getBoundingClientRect();
      anchorX += rect.left + rect.width / 2 - screenRect.left;
      anchorY += rect.top + rect.height / 2 - screenRect.top;
      anchorCount++;
    });
    if (anchorCount > 0) {
      anchorX /= anchorCount;
      anchorY /= anchorCount;
    } else {
      anchorX = sw / 2;
      anchorY = sh / 2;
    }

    var iconData = [];
    gridIcons.forEach(function (icon, idx) {
      var rect = icon.getBoundingClientRect();
      var cx = rect.left + rect.width / 2 - screenRect.left;
      var cy = rect.top + rect.height / 2 - screenRect.top;

      var dx = cx - anchorX;
      var dy = cy - anchorY;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;

      var angle = Math.atan2(dy, dx);
      var groupIndex = Math.floor((angle + Math.PI) / (2 * Math.PI) * 6);
      if (groupIndex >= 6) groupIndex = 5;

      iconData.push({
        icon: icon,
        dist: len,
        dx: dx,
        dy: dy,
        group: groupIndex
      });
    });

    iconData.sort(function (a, b) {
      if (a.group !== b.group) return a.group - b.group;
      return a.dist - b.dist;
    });

    var maxGridDist = 0;
    iconData.forEach(function (d) {
      if (d.dist > maxGridDist) maxGridDist = d.dist;
    });
    if (maxGridDist === 0) maxGridDist = 1;

    var startScale = 18;
    iconData.forEach(function (data) {
      data.icon.style.transition = 'none';
      data.icon.style.opacity = '0';
      data.icon.style.transform = 'translate(' + (data.dx * (startScale - 1)) + 'px, ' + (data.dy * (startScale - 1)) + 'px) scale(' + startScale + ')';
    });

    if (dock) {
      dock.style.transition = 'none';
      dock.style.opacity = '0';
      dock.style.transform = 'translateY(100px)';
    }

    void document.body.offsetHeight;

    iconData.forEach(function (data) {
      var normDist = data.dist / maxGridDist;
      var delay = normDist * 5;

      setTimeout(function () {
        data.icon.style.transition = 'transform 0.8s cubic-bezier(0.34, 1.08, 0.64, 1), opacity 0.25s ease-out';
        data.icon.style.opacity = '1';
        data.icon.style.transform = 'translate(0, 0) scale(1)';
      }, delay);
    });

    if (dock) {
      setTimeout(function () {
        dock.style.transition = 'transform 0.8s cubic-bezier(0.34, 1.08, 0.64, 1), opacity 0.25s ease-out';
        dock.style.opacity = '1';
        dock.style.transform = 'translateY(0)';
      }, 80);
    }

    if (searchDots) {
      setTimeout(function () { searchDots.classList.add('entered'); }, 200);
    }

    setTimeout(function () {
      homeScreen.classList.remove('showing');
      homeScreen.classList.add('visible');
      animating = false;
    }, 450);
  }

  function lock() {
    if (state !== 'homescreen' || animating) return;
    animating = true;
    state = 'lockscreen';

    resetAllAnimations();

    homeScreen.classList.add('home-exiting');
    homeScreen.classList.remove('showing', 'visible');
    lockScreen.classList.remove('unlocked');

    setTimeout(function () {
      homeScreen.classList.remove('home-exiting');
      homeScreen.classList.add('hidden');
      animating = false;
    }, 320);
  }

  lockScreen.addEventListener('click', unlock);

  var touchStartY = 0;
  lockScreen.addEventListener('touchstart', function (e) {
    touchStartY = e.touches[0].clientY;
  });
  lockScreen.addEventListener('touchend', function (e) {
    var touchEndY = e.changedTouches[0].clientY;
    if (touchStartY - touchEndY > 40) unlock();
  });

  if (statusBarHome) {
    statusBarHome.addEventListener('click', function (e) {
      e.stopPropagation();
      lock();
    });
  }

  updateTime();
  updateDate();
  setInterval(updateTime, 10000);
  setInterval(updateDate, 60000);

  if (window.appLaunch && window.GenericApp) {
    appLaunch.registerApp('设置', AppSettings);

    var appConfigs = {
      '信息':    { color: '#34C759', icon: 'forum',               items: [{ icon: 'chat_bubble', color: '#34C759', label: '新消息', value: '3条未读' }, { icon: 'group', color: '#007AFF', label: '群聊', value: '5个群组' }, { icon: 'person', color: '#5856D6', label: '联系人', value: '128位' }] },
      '日历':    { color: '#FF3B30', icon: 'calendar_month',     cards: [{ title: '今天', sub: '2025年1月15日 星期三' }, { title: '即将到来', sub: '团队会议 14:00-15:00' }, { title: '全天', sub: '项目截止日期' }] },
      '照片':    { color: '#FF9500', icon: 'photo_library',      cards: [{ title: '最近项目', sub: '1,248张照片' }, { title: '收藏', sub: '23张照片' }, { title: '相册', sub: '12个相册' }] },
      '相机':    { color: '#8E8E93', icon: 'photo_camera',       emptyText: '相机需要权限' },
      '天气':    { color: '#007AFF', icon: 'partly_cloudy_day',  cards: [{ title: '当前', sub: '晴 22°C' }, { title: '今天', sub: '最高 25° 最低 16°' }, { title: '本周', sub: '以晴天为主' }] },
      '时钟':    { color: '#1A1A1A', icon: 'schedule',           items: [{ icon: 'alarm', color: '#FF9500', label: '闹钟', value: '07:30' }, { icon: 'timer', color: '#FF3B30', label: '计时器' }, { icon: 'hourglass', color: '#007AFF', label: '秒表' }] },
      '地图':    { color: '#34C759', icon: 'map',                cards: [{ title: '当前位置', sub: '北京市朝阳区' }, { title: '收藏地点', sub: '家、公司、健身房' }] },
      '备忘录':  { color: '#FFD60A', icon: 'edit_note',          cards: [{ title: '购物清单', sub: '牛奶、面包、鸡蛋...' }, { title: '会议笔记', sub: '项目进度讨论要点' }, { title: '灵感', sub: '新功能设计思路' }] },
      '钱包':    { color: '#000000', icon: 'account_balance_wallet', items: [{ icon: 'credit_card', color: '#FF9500', label: '银行卡', value: '3张' }, { icon: 'receipt', color: '#34C759', label: '交易记录', value: '最近 30 天' }, { icon: 'loyalty', color: '#FF2D55', label: '优惠券', value: '5张可用' }] },
      '健康':    { color: '#FF2D55', icon: 'monitor_heart',      cards: [{ title: '今日活动', sub: '步数 8,432 步' }, { title: '心率', sub: '72 BPM 静息' }, { title: '睡眠', sub: '7小时23分钟' }] },
      '邮件':    { color: '#007AFF', icon: 'mail',               items: [{ icon: 'inbox', color: '#007AFF', label: '收件箱', value: '12封未读' }, { icon: 'send', color: '#5856D6', label: '已发送' }, { icon: 'drafts', color: '#FF9500', label: '草稿', value: '2封' }] },
      '视频':    { color: '#FF3B30', icon: 'videocam',           cards: [{ title: '继续观看', sub: '精彩电影 - 剩余 1:23' }, { title: '推荐', sub: '根据你的喜好推荐' }] },
      '音乐':    { color: '#FF9500', icon: 'music_note',         items: [{ icon: 'playlist_play', color: '#FF2D55', label: '播放列表', value: '最近播放' }, { icon: 'album', color: '#5856D6', label: '专辑' }, { icon: 'mic', color: '#34C759', label: '艺人' }] },
      '文件':    { color: '#34C759', icon: 'description',        items: [{ icon: 'folder', color: '#007AFF', label: '文档', value: '23个文件' }, { icon: 'image', color: '#FF9500', label: '图片' }, { icon: 'download', color: '#34C759', label: '下载', value: '5个文件' }] },
      '提醒事项': { color: '#1A1A1A', icon: 'checklist',         cards: [{ title: '今天', sub: '3个提醒' }, { title: '计划', sub: '本周待办事项' }, { title: '已完成', sub: '12项' }] },
      '图书':    { color: '#FF9500', icon: 'menu_book',          cards: [{ title: '正在阅读', sub: '《三体》 - 第 156 页' }, { title: '书库', sub: '42本书' }, { title: '想读', sub: '8本待读' }] },
      '播客':    { color: '#8E8E93', icon: 'podcasts',           cards: [{ title: '最新单集', sub: '科技前沿 - 第 128 期' }, { title: '订阅', sub: '6个节目' }] },
      '翻译':    { color: '#007AFF', icon: 'translate',          cards: [{ title: '最近翻译', sub: '中文 → 英语' }, { title: '常用语', sub: '你好、谢谢、再见' }] },
      '计算器':  { color: '#FF2D55', icon: 'calculate',          cards: [{ title: '标准计算器', sub: '点击开始计算' }, { title: '科学计算器', sub: '高级功能' }] }
    };

    Object.keys(appConfigs).forEach(function(name) {
      appLaunch.registerApp(name, GenericApp.create(appConfigs[name]));
    });

    document.querySelectorAll('.home-screen .app-icon[data-app]').forEach(function (icon) {
      icon.addEventListener('click', function (e) {
        e.stopPropagation();
        var appName = icon.getAttribute('data-app');
        appLaunch.launch(icon, appName);
      });
    });

    document.querySelectorAll('.dock .app-icon[data-app]').forEach(function (icon) {
      icon.addEventListener('click', function (e) {
        e.stopPropagation();
        var appName = icon.getAttribute('data-app');
        appLaunch.launch(icon, appName);
      });
    });
  }
})();