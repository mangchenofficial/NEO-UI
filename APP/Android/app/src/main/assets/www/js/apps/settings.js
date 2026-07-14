(function () {
  var _viewStack = [];
  var _deviceInfo = null;

  window.AppSettings = {
    color: '#1565C0',
    icon: 'settings',
    name: '设置',

    render: function (container) {
      container.innerHTML = '';
      _viewStack = [];
      _deviceInfo = null;
      var settingsView = document.createElement('div');
      settingsView.className = 'settings-view';
      var mainContent = this._buildMainPage();
      settingsView.appendChild(mainContent);
      _viewStack.push(mainContent);
      container.appendChild(settingsView);
      var self = this;
      self._initPermissions().then(function () {
        setTimeout(function () { self._refreshValues(); }, 100);
      });
    },

    _pushView: function (viewEl) {
      var container = document.querySelector('.settings-view');
      if (!container) return;
      _viewStack.push(viewEl);

      var oldView = container.firstElementChild;
      if (!oldView) {
        container.appendChild(viewEl);
        return;
      }

      var D = 350;
      var E = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

      container.style.overflow = 'hidden';
      container.style.position = 'relative';

      oldView.style.position = 'absolute';
      oldView.style.top = '0';
      oldView.style.left = '0';
      oldView.style.width = '100%';
      oldView.style.minHeight = '100%';
      oldView.style.zIndex = '1';
      oldView.style.transition = 'transform ' + D + 'ms ' + E;
      oldView.style.transform = 'translateX(0)';

      viewEl.style.position = 'absolute';
      viewEl.style.top = '0';
      viewEl.style.left = '0';
      viewEl.style.width = '100%';
      viewEl.style.minHeight = '100%';
      viewEl.style.zIndex = '2';
      viewEl.style.transition = 'transform ' + D + 'ms ' + E;
      viewEl.style.transform = 'translateX(100%)';
      viewEl.style.overflowY = 'auto';
      viewEl.style.webkitOverflowScrolling = 'touch';

      container.appendChild(viewEl);

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          oldView.style.transform = 'translateX(-30%)';
          viewEl.style.transform = 'translateX(0)';
        });
      });

      setTimeout(function () {
        if (oldView.parentNode) oldView.parentNode.removeChild(oldView);
        viewEl.style.position = '';
        viewEl.style.top = '';
        viewEl.style.left = '';
        viewEl.style.width = '';
        viewEl.style.minHeight = '';
        viewEl.style.transform = '';
        viewEl.style.transition = '';
        viewEl.style.overflowY = '';
        viewEl.style.webkitOverflowScrolling = '';
        container.style.overflow = '';
        container.style.position = '';
        self._refreshValues();
      }, D + 50);
    },

    _popView: function () {
      var container = document.querySelector('.settings-view');
      if (!container || _viewStack.length <= 1) return;
      _viewStack.pop();
      var prev = _viewStack[_viewStack.length - 1];

      var currentView = container.firstElementChild;
      if (!currentView) {
        container.appendChild(prev);
        return;
      }

      var D = 350;
      var E = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

      container.style.overflow = 'hidden';
      container.style.position = 'relative';

      prev.style.position = 'absolute';
      prev.style.top = '0';
      prev.style.left = '0';
      prev.style.width = '100%';
      prev.style.minHeight = '100%';
      prev.style.zIndex = '1';
      prev.style.transition = 'transform ' + D + 'ms ' + E;
      prev.style.transform = 'translateX(-30%)';
      prev.style.overflowY = 'auto';
      prev.style.webkitOverflowScrolling = 'touch';

      currentView.style.position = 'absolute';
      currentView.style.top = '0';
      currentView.style.left = '0';
      currentView.style.width = '100%';
      currentView.style.minHeight = '100%';
      currentView.style.zIndex = '2';
      currentView.style.transition = 'transform ' + D + 'ms ' + E;
      currentView.style.transform = 'translateX(0)';

      container.appendChild(prev);

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          prev.style.transform = 'translateX(0)';
          currentView.style.transform = 'translateX(100%)';
        });
      });

      setTimeout(function () {
        if (currentView.parentNode) currentView.parentNode.removeChild(currentView);
        prev.style.position = '';
        prev.style.top = '';
        prev.style.left = '';
        prev.style.width = '';
        prev.style.minHeight = '';
        prev.style.transform = '';
        prev.style.transition = '';
        prev.style.overflowY = '';
        prev.style.webkitOverflowScrolling = '';
        container.style.overflow = '';
        container.style.position = '';
        self._refreshValues();
      }, D + 50);
    },

    _buildMainPage: function () {
      var view = document.createElement('div');
      view.className = 'settings-main-content';

      var closeBar = document.createElement('div');
      closeBar.className = 'settings-close-bar';
      var closeBtn = document.createElement('div');
      closeBtn.className = 'settings-close-btn';
      closeBtn.innerHTML = '<span class="material-symbols-rounded">close</span>';
      closeBtn.addEventListener('click', function () {
        if (window.appLaunch) window.appLaunch.close();
      });
      closeBar.appendChild(closeBtn);
      view.appendChild(closeBar);

      var header = document.createElement('div');
      header.className = 'settings-header';
      header.textContent = '设置';
      view.appendChild(header);

      var search = document.createElement('div');
      search.className = 'settings-search';
      search.innerHTML = '<span class="material-symbols-rounded">search</span>搜索设置项';
      view.appendChild(search);

      view.appendChild(this._createProfile());

      view.appendChild(this._createSection('连接与网络', [
        { icon: 'wifi', color: '#007AFF', label: 'WLAN', value: '加载中...', api: 'wifi', sub: 'wifi' },
        { icon: 'bluetooth', color: '#007AFF', label: '蓝牙', value: '加载中...', api: 'bluetooth', sub: 'bluetooth' },
        { icon: 'sim_card', color: '#34C759', label: '移动网络', value: '加载中...', api: 'mobile', sub: 'mobile' },
        { icon: 'cell_tower', color: '#34C759', label: '个人热点', value: '加载中...', api: 'hotspot', sub: 'hotspot' },
        { icon: 'share', color: '#007AFF', label: '更多连接', value: '加载中...', api: 'connections', sub: 'more_connections' }
      ]));

      view.appendChild(this._createSection('', [
        { icon: 'brightness_6', color: '#FF9500', label: '显示与亮度', value: '加载中...', api: 'brightness', sub: 'display' },
        { icon: 'volume_up', color: '#FF2D55', label: '声音与振动', sub: 'sound' },
        { icon: 'notifications', color: '#FF3B30', label: '通知与状态栏', sub: 'notifications' },
        { icon: 'apps', color: '#34C759', label: '应用设置', sub: 'apps' },
        { icon: 'battery_full', color: '#34C759', label: '电池', value: '加载中...', api: 'battery', sub: 'battery' },
        { icon: 'sd_card', color: '#8E8E93', label: '存储', value: '加载中...', api: 'storage', sub: 'storage' },
        { icon: 'security', color: '#34C759', label: '隐私与安全', sub: 'privacy' },
        { icon: 'account_circle', color: '#007AFF', label: '账号与同步', sub: 'account' },
        { icon: 'accessibility', color: '#007AFF', label: '辅助功能', sub: 'accessibility' },
        { icon: 'settings', color: '#8E8E93', label: '系统设置', sub: 'system' }
      ]));

      view.appendChild(this._createFooter());

      return view;
    },

    _buildSubPage: function (title, items) {
      var self = this;
      var page = document.createElement('div');
      page.className = 'settings-sub-content';

      var topBar = document.createElement('div');
      topBar.className = 'settings-sub-topbar';

      var backBtn = document.createElement('div');
      backBtn.className = 'settings-back-btn';
      backBtn.innerHTML = '<span class="material-symbols-rounded">arrow_back</span>';
      backBtn.addEventListener('click', function () {
        self._popView();
      });
      topBar.appendChild(backBtn);

      var titleEl = document.createElement('div');
      titleEl.className = 'settings-sub-title';
      titleEl.textContent = title;
      topBar.appendChild(titleEl);

      page.appendChild(topBar);

      if (title === '关于手机') {
        var logoSection = document.createElement('div');
        logoSection.className = 'settings-about-logo';
        logoSection.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="80" height="80">' +
            '<polygon points="128,34 210,80 210,176 128,222 46,176 46,80" fill="#1565C0" stroke="#1565C0" stroke-width="20" stroke-linejoin="round"/>' +
            '<rect x="98" y="98" width="60" height="60" rx="14" fill="#FFFFFF" transform="rotate(45, 128, 128)"/>' +
          '</svg>' +
          '<div class="settings-about-name">NEO UI</div>' +
          '<div class="settings-about-version">版本 26.7.12</div>';
        page.appendChild(logoSection);
      }

      var section = document.createElement('div');
      section.className = 'settings-section';
      var group = document.createElement('div');
      group.className = 'settings-group';

      items.forEach(function (item) {
        var rowEl = document.createElement('div');
        rowEl.className = 'settings-row';

        if (item.icon) {
          var iconWrap = document.createElement('div');
          iconWrap.className = 'settings-row-icon';
          iconWrap.style.background = item.color || '#8E8E93';
          iconWrap.innerHTML = '<span class="material-symbols-rounded">' + item.icon + '</span>';
          rowEl.appendChild(iconWrap);
        } else {
          rowEl.classList.add('no-icon');
        }

        var labelSpan = document.createElement('span');
        labelSpan.className = 'settings-row-label';
        labelSpan.textContent = item.label;
        rowEl.appendChild(labelSpan);

        if (item.sub) {
          rowEl.addEventListener('click', (function (subKey, rowLabel) {
            return function () {
              var subItems = self._getSubItems(subKey);
              if (subItems) {
                self._pushView(self._buildSubPage(rowLabel, subItems));
              }
            };
          })(item.sub, item.label));
          rowEl.style.cursor = 'pointer';
        }

        if (item.toggle) {
          var toggle = document.createElement('div');
          toggle.className = 'settings-row-toggle' + (item.toggleOn ? ' on' : '');
          toggle.addEventListener('click', function (e) {
            e.stopPropagation();
            toggle.classList.toggle('on');
          });
          rowEl.appendChild(toggle);
        } else if (item.slider) {
          var sliderWrap = document.createElement('div');
          sliderWrap.className = 'settings-slider-wrap';
          var slider = document.createElement('input');
          slider.type = 'range';
          slider.className = 'settings-slider';
          slider.min = item.min || 0;
          slider.max = item.max || 100;
          slider.value = item.sliderVal || 50;
          var valSpan = document.createElement('span');
          valSpan.className = 'settings-slider-val';
          valSpan.textContent = slider.value + (item.unit || '%');
          slider.addEventListener('input', function (e) {
            e.stopPropagation();
            valSpan.textContent = slider.value + (item.unit || '%');
          });
          slider.addEventListener('click', function (e) {
            e.stopPropagation();
          });
          sliderWrap.appendChild(slider);
          sliderWrap.appendChild(valSpan);
          rowEl.appendChild(sliderWrap);
        } else {
          if (item.value) {
            var val = document.createElement('span');
            val.className = 'settings-row-value';
            val.textContent = item.value;
            rowEl.appendChild(val);
          }
          if (item.arrow !== false) {
            var arrow = document.createElement('span');
            arrow.className = 'settings-row-arrow material-symbols-rounded';
            arrow.style.cssText = 'font-size:18px;color:rgba(255,255,255,0.2);';
            arrow.textContent = 'chevron_right';
            rowEl.appendChild(arrow);
          }
        }

        group.appendChild(rowEl);
      });

      section.appendChild(group);
      page.appendChild(section);
      return page;
    },

    _createProfile: function () {
      var div = document.createElement('div');
      div.className = 'settings-profile';
      div.innerHTML =
        '<div class="settings-avatar">' +
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="36" height="36">' +
            '<polygon points="128,34 210,80 210,176 128,222 46,176 46,80" fill="#1565C0" stroke="#1565C0" stroke-width="20" stroke-linejoin="round"/>' +
            '<rect x="98" y="98" width="60" height="60" rx="14" fill="#FFFFFF" transform="rotate(45, 128, 128)"/>' +
          '</svg>' +
        '</div>' +
        '<div class="settings-profile-info">' +
          '<div class="settings-profile-name">NEO 用户</div>' +
          '<div class="settings-profile-sub">NEO 账号、云服务、设备管理</div>' +
        '</div>' +
        '<span class="settings-row-arrow material-symbols-rounded" style="font-size:18px;color:rgba(255,255,255,0.2);">chevron_right</span>';
      div.addEventListener('click', (function (self) {
        return function () {
          var items = self._getSubItems('account');
          if (items) {
            self._pushView(self._buildSubPage('账号与同步', items));
          }
        };
      })(this));
      return div;
    },

    _createSection: function (label, rows) {
      var self = this;
      var section = document.createElement('div');
      section.className = 'settings-section';

      if (label) {
        var labelEl = document.createElement('div');
        labelEl.className = 'settings-section-label';
        labelEl.textContent = label;
        section.appendChild(labelEl);
      }

      var group = document.createElement('div');
      group.className = 'settings-group';

      rows.forEach(function (row) {
        var rowEl = document.createElement('div');
        rowEl.className = 'settings-row';
        if (row.api) rowEl.setAttribute('data-api', row.api);

        var iconWrap = document.createElement('div');
        iconWrap.className = 'settings-row-icon';
        iconWrap.style.background = row.color;
        iconWrap.innerHTML = '<span class="material-symbols-rounded">' + row.icon + '</span>';
        rowEl.appendChild(iconWrap);

        var labelSpan = document.createElement('span');
        labelSpan.className = 'settings-row-label';
        labelSpan.textContent = row.label;
        rowEl.appendChild(labelSpan);

        if (row.sub) {
          rowEl.addEventListener('click', (function (subKey, rowLabel) {
            return function () {
              var subItems = self._getSubItems(subKey);
              if (subItems) {
                self._pushView(self._buildSubPage(rowLabel, subItems));
              }
            };
          })(row.sub, row.label));
          rowEl.style.cursor = 'pointer';
        }

        if (row.toggle) {
          var toggle = document.createElement('div');
          toggle.className = 'settings-row-toggle' + (row.toggleOn ? ' on' : '');
          toggle.addEventListener('click', function (e) {
            e.stopPropagation();
            toggle.classList.toggle('on');
            var isOn = toggle.classList.contains('on');
            if (row.api && typeof NeoDeviceAPI !== 'undefined') {
              self._callApi(row.api, isOn);
            }
          });
          rowEl.appendChild(toggle);
        } else if (row.slider) {
          var sliderWrap = document.createElement('div');
          sliderWrap.className = 'settings-slider-wrap';
          var slider = document.createElement('input');
          slider.type = 'range';
          slider.className = 'settings-slider';
          slider.min = row.min || 0;
          slider.max = row.max || 100;
          slider.value = row.sliderVal || 50;
          var valSpan = document.createElement('span');
          valSpan.className = 'settings-slider-val';
          valSpan.textContent = slider.value + (row.unit || '%');
          slider.addEventListener('input', function (e) {
            e.stopPropagation();
            valSpan.textContent = slider.value + (row.unit || '%');
          });
          slider.addEventListener('click', function (e) {
            e.stopPropagation();
          });
          sliderWrap.appendChild(slider);
          sliderWrap.appendChild(valSpan);
          rowEl.appendChild(sliderWrap);
        } else {
          if (row.value) {
            var val = document.createElement('span');
            val.className = 'settings-row-value';
            val.textContent = row.value;
            rowEl.appendChild(val);
          }
          if (row.arrow !== false) {
            var arrow = document.createElement('span');
            arrow.className = 'settings-row-arrow material-symbols-rounded';
            arrow.style.cssText = 'font-size:18px;color:rgba(255,255,255,0.2);';
            arrow.textContent = 'chevron_right';
            rowEl.appendChild(arrow);
          }
        }

        group.appendChild(rowEl);
      });

      section.appendChild(group);
      return section;
    },

    _getSubItems: function (key) {
      var map = {
        wifi: [
          { icon: 'wifi', color: '#007AFF', label: 'WLAN', toggle: true, toggleOn: true, api: 'wifi' },
          { label: 'Home-5G', value: '已连接', arrow: true },
          { label: 'Office-WiFi', value: '已保存', arrow: true },
          { label: '添加网络', arrow: false }
        ],
        bluetooth: [
          { icon: 'bluetooth', color: '#007AFF', label: '蓝牙', toggle: true, toggleOn: true, api: 'bluetooth' },
          { label: 'AirPods Pro', value: '已连接', arrow: true },
          { label: '小米手环8', value: '已保存', arrow: true },
          { label: '扫描新设备', arrow: false }
        ],
        mobile: [
          { icon: 'sim_card', color: '#34C759', label: 'SIM卡1(中国移动)', value: '已启用', arrow: true },
          { icon: 'sim_card', color: '#34C759', label: 'SIM卡2(中国联通)', value: '已启用', arrow: true },
          { icon: 'settings_ethernet', color: '#34C759', label: '首选网络类型', value: '5G/4G/3G/2G', arrow: true },
          { icon: 'language', color: '#34C759', label: '接入点名称(APN)', arrow: true }
        ],
        hotspot: [
          { icon: 'cell_tower', color: '#34C759', label: '个人热点', toggle: true, toggleOn: false, api: 'hotspot' },
          { label: '热点名称', value: 'NEO-Phone', arrow: true },
          { label: '安全性', value: 'WPA2-Personal', arrow: true },
          { label: '密码', value: '••••••••', arrow: true }
        ],
        more_connections: [
          { icon: 'vpn_lock', color: '#007AFF', label: 'VPN', value: '未连接', sub: 'vpn' },
          { icon: 'nfc', color: '#007AFF', label: 'NFC', toggle: true, toggleOn: false, api: 'nfc' },
          { icon: 'cast', color: '#007AFF', label: '投屏', arrow: false },
          { icon: 'print', color: '#007AFF', label: '打印', arrow: false }
        ],
        vpn: [
          { icon: 'vpn_lock', color: '#007AFF', label: 'VPN', toggle: true, toggleOn: false, api: 'vpn' },
          { label: '添加VPN配置', arrow: false }
        ],

        display: [
          { icon: 'brightness_6', color: '#FF9500', label: '亮度', slider: true, sliderVal: 70, api: 'brightness' },
          { icon: 'brightness_auto', color: '#FF9500', label: '自动亮度', toggle: true, toggleOn: true, api: 'autoBrightness' },
          { icon: 'dark_mode', color: '#5856D6', label: '深色模式', toggle: true, toggleOn: false, api: 'darkMode' },
          { icon: 'visibility', color: '#FF9500', label: '护眼模式', toggle: true, toggleOn: false, api: 'nightLight' },
          { icon: 'speed', color: '#FF9500', label: '屏幕刷新率', value: '120Hz', sub: 'refresh' },
          { icon: 'text_fields', color: '#FF9500', label: '字体大小与样式', value: '默认', sub: 'font' },
          { icon: 'bedtime', color: '#FF9500', label: '休眠', value: '30秒', sub: 'sleep' },
          { icon: 'wallpaper', color: '#FF9500', label: '屏保', value: '关闭', arrow: true }
        ],

        sound: [
          { icon: 'music_note', color: '#FF2D55', label: '铃声音量', slider: true, sliderVal: 60, api: 'volume:ring' },
          { icon: 'play_circle', color: '#FF2D55', label: '媒体音量', slider: true, sliderVal: 80, api: 'volume:media' },
          { icon: 'alarm', color: '#FF2D55', label: '闹钟音量', slider: true, sliderVal: 50, api: 'volume:alarm' },
          { icon: 'vibration', color: '#FF2D55', label: '振动强度', slider: true, sliderVal: 70, api: 'haptic' },
          { icon: 'surround_sound', color: '#FF2D55', label: '杜比全景声', value: '动态', sub: 'dolby' },
          { icon: 'do_not_disturb_on', color: '#FF2D55', label: '勿扰模式', toggle: true, toggleOn: false, api: 'dnd' },
          { icon: 'volume_mute', color: '#FF2D55', label: '按键音', toggle: true, toggleOn: true },
          { icon: 'lock', color: '#FF2D55', label: '锁屏提示音', toggle: true, toggleOn: true }
        ],

        notifications: [
          { icon: 'notifications', color: '#FF3B30', label: '应用通知管理', sub: 'notif_apps' },
          { icon: 'style', color: '#FF3B30', label: '通知栏样式', sub: 'notif_style' },
          { icon: 'circle', color: '#FF3B30', label: '应用图标角标', toggle: true, toggleOn: true },
          { icon: 'lock', color: '#FF3B30', label: '锁屏通知', value: '显示所有通知', sub: 'lock_notif' },
          { icon: 'more_horiz', color: '#FF3B30', label: '通知历史', arrow: false }
        ],

        apps: [
          { icon: 'apps', color: '#34C759', label: '应用管理', sub: 'app_manage' },
          { icon: 'admin_panel_settings', color: '#34C759', label: '权限管理', sub: 'permissions' },
          { icon: 'check_circle', color: '#34C759', label: '默认应用', sub: 'default_apps' },
          { icon: 'content_copy', color: '#34C759', label: '应用分身', sub: 'app_clone' },
          { icon: 'lock', color: '#34C759', label: '应用锁', toggle: true, toggleOn: false }
        ],

        battery: [
          { icon: 'battery_saver', color: '#34C759', label: '省电模式', toggle: true, toggleOn: false },
          { icon: 'battery_alert', color: '#34C759', label: '超级省电', sub: 'ultra_saver' },
          { icon: 'battery_status', color: '#34C759', label: '电池健康度', value: '95%', sub: 'battery_health' },
          { icon: 'bolt', color: '#34C759', label: '智能充电保护', toggle: true, toggleOn: true },
          { icon: 'bar_chart', color: '#34C759', label: '耗电详情', sub: 'battery_usage' }
        ],

        storage: [
          { icon: 'sd_card', color: '#8E8E93', label: '存储空间详情', sub: 'storage_detail' },
          { icon: 'cleaning_services', color: '#8E8E93', label: '清理加速', sub: 'clean' },
          { icon: 'folder', color: '#8E8E93', label: '文件管理', sub: 'files' }
        ],

        privacy: [
          { icon: 'password', color: '#34C759', label: '锁屏密码', value: '已设置', sub: 'password' },
          { icon: 'fingerprint', color: '#34C759', label: '指纹与人脸', value: '2组指纹', sub: 'biometric' },
          { icon: 'visibility_off', color: '#34C759', label: '隐私空间', sub: 'privacy_space' },
          { icon: 'history', color: '#34C759', label: '权限使用记录', sub: 'perm_history' },
          { icon: 'folder_special', color: '#34C759', label: '保险箱', sub: 'safe' },
          { icon: 'location_searching', color: '#34C759', label: '查找设备', toggle: true, toggleOn: true }
        ],

        account: [
          { icon: 'person', color: '#007AFF', label: '账号管理', sub: 'account_detail' },
          { icon: 'cloud', color: '#007AFF', label: '云服务', value: '15GB / 50GB', sub: 'cloud' },
          { icon: 'sync', color: '#007AFF', label: '同步设置', sub: 'sync' }
        ],

        accessibility: [
          { icon: 'accessibility', color: '#007AFF', label: '无障碍', sub: 'accessibility_detail' },
          { icon: 'pan_tool', color: '#007AFF', label: '单手模式', toggle: true, toggleOn: false },
          { icon: 'touch_app', color: '#007AFF', label: '防误触模式', toggle: true, toggleOn: true },
          { icon: 'schedule', color: '#007AFF', label: '定时开关机', sub: 'schedule' }
        ],

        system: [
          { icon: 'gesture', color: '#8E8E93', label: '系统导航方式', value: '手势导航', sub: 'navigation' },
          { icon: 'system_update', color: '#8E8E93', label: '系统更新', value: 'NEO UI 26.7.12', sub: 'update' },
          { icon: 'calendar_today', color: '#8E8E93', label: '日期与时间', sub: 'datetime' },
          { icon: 'language', color: '#8E8E93', label: '语言与输入法', value: '中文(简体)', sub: 'language' },
          { icon: 'restart_alt', color: '#8E8E93', label: '重置选项', sub: 'reset' },
          { icon: 'info', color: '#8E8E93', label: '关于手机', sub: 'about' }
        ],

        refresh: [
          { label: '智能刷新率', toggle: true, toggleOn: true },
          { label: '120Hz', value: '高刷新率', arrow: true },
          { label: '90Hz', value: '中等刷新率', arrow: true },
          { label: '60Hz', value: '标准刷新率', arrow: true }
        ],
        font: [
          { label: '字体大小', slider: true, sliderVal: 50, min: 20, max: 100, unit: '%' },
          { label: '字体样式', value: '默认', arrow: true },
          { label: '粗体文本', toggle: true, toggleOn: false }
        ],
        sleep: [
          { label: '15秒', arrow: true },
          { label: '30秒', value: '当前', arrow: true },
          { label: '1分钟', arrow: true },
          { label: '2分钟', arrow: true },
          { label: '永不', arrow: true }
        ],
        dolby: [
          { icon: 'surround_sound', color: '#FF2D55', label: '杜比全景声', toggle: true, toggleOn: true },
          { label: '动态', value: '当前', arrow: true },
          { label: '电影', arrow: true },
          { label: '音乐', arrow: true },
          { label: '游戏', arrow: true }
        ],
        notif_apps: [
          { icon: 'notifications', color: '#FF3B30', label: '通知', toggle: true, toggleOn: true },
          { label: '微信', toggle: true, toggleOn: true },
          { label: 'QQ', toggle: true, toggleOn: true },
          { label: '微博', toggle: true, toggleOn: false },
          { label: '淘宝', toggle: true, toggleOn: false },
          { label: '抖音', toggle: true, toggleOn: true }
        ],
        notif_style: [
          { label: '经典样式', value: '当前', arrow: true },
          { label: '简洁样式', arrow: true },
          { label: '显示通知图标', toggle: true, toggleOn: true }
        ],
        lock_notif: [
          { label: '显示所有通知内容', value: '当前', arrow: true },
          { label: '隐藏敏感内容', arrow: true },
          { label: '完全不显示通知', arrow: true }
        ],
        app_manage: [
          { icon: 'apps', color: '#34C759', label: '已安装应用', value: '48个', arrow: false },
          { icon: 'delete', color: '#FF3B30', label: '卸载应用', arrow: false },
          { icon: 'cleaning_services', color: '#34C759', label: '清除缓存数据', arrow: false }
        ],
        permissions: [
          { label: '位置信息', value: '3个应用', arrow: true },
          { label: '相机', value: '5个应用', arrow: true },
          { label: '麦克风', value: '4个应用', arrow: true },
          { label: '通讯录', value: '2个应用', arrow: true },
          { label: '存储', value: '12个应用', arrow: true }
        ],
        default_apps: [
          { label: '浏览器', value: 'NEO浏览器', arrow: true },
          { label: '桌面', value: 'NEO桌面', arrow: true },
          { label: '输入法', value: '搜狗输入法', arrow: true },
          { label: '电话', value: '电话', arrow: true },
          { label: '短信', value: '信息', arrow: true }
        ],
        app_clone: [
          { icon: 'content_copy', color: '#34C759', label: '应用分身', toggle: true, toggleOn: false },
          { label: '微信分身', toggle: true, toggleOn: false },
          { label: 'QQ分身', toggle: true, toggleOn: false }
        ],
        ultra_saver: [
          { icon: 'battery_alert', color: '#34C759', label: '超级省电模式', toggle: true, toggleOn: false },
          { label: '仅保留电话、短信、联系人功能', value: '', arrow: false },
          { label: '预计延长续航至72小时', value: '', arrow: false }
        ],
        battery_health: [
          { label: '最大容量', value: '95%', arrow: false },
          { label: '循环充电次数', value: '286次', arrow: false },
          { label: '电池状态', value: '正常', arrow: false }
        ],
        battery_usage: [
          { label: '屏幕', value: '42%', arrow: true },
          { label: '微信', value: '18%', arrow: true },
          { label: '抖音', value: '12%', arrow: true },
          { label: '系统', value: '10%', arrow: true },
          { label: '其他', value: '18%', arrow: true }
        ],
        storage_detail: [
          { label: '应用', value: '45.2GB', arrow: true },
          { label: '图片', value: '32.8GB', arrow: true },
          { label: '视频', value: '28.5GB', arrow: true },
          { label: '音频', value: '8.3GB', arrow: true },
          { label: '系统', value: '13.2GB', arrow: true }
        ],
        clean: [
          { icon: 'cleaning_services', color: '#8E8E93', label: '一键清理', value: '可释放约3.5GB', arrow: false },
          { label: '缓存垃圾', value: '1.2GB', arrow: true },
          { label: '安装包', value: '0.8GB', arrow: true },
          { label: '卸载残留', value: '1.5GB', arrow: true }
        ],
        files: [
          { icon: 'folder', color: '#8E8E93', label: '内部存储', value: '已用 128GB', arrow: true },
          { label: '图片', value: '32.8GB', arrow: true },
          { label: '视频', value: '28.5GB', arrow: true },
          { label: '音频', value: '8.3GB', arrow: true },
          { label: '文档', value: '5.6GB', arrow: true },
          { label: '下载', value: '3.2GB', arrow: true }
        ],
        password: [
          { label: '屏幕锁定方式', value: '指纹+密码', arrow: true },
          { label: '锁屏密码', value: '已设置', arrow: true },
          { label: '自动锁定', value: '立即', arrow: true },
          { label: '电源键立即锁定', toggle: true, toggleOn: true }
        ],
        biometric: [
          { label: '指纹1 - 右手拇指', value: '已录入', arrow: true },
          { label: '指纹2 - 左手食指', value: '已录入', arrow: true },
          { icon: 'fingerprint', color: '#34C759', label: '添加指纹', arrow: false },
          { icon: 'face', color: '#34C759', label: '人脸识别', value: '已录入', arrow: true }
        ],
        privacy_space: [
          { icon: 'visibility_off', color: '#34C759', label: '隐私空间', toggle: true, toggleOn: false },
          { label: '隐私联系人', arrow: true },
          { label: '隐私相册', arrow: true },
          { label: '隐私应用', arrow: true }
        ],
        perm_history: [
          { label: '位置信息访问记录', arrow: true },
          { label: '相机使用记录', arrow: true },
          { label: '麦克风使用记录', arrow: true },
          { label: '剪贴板读取记录', arrow: true }
        ],
        safe: [
          { icon: 'folder_special', color: '#34C759', label: '保险箱', toggle: true, toggleOn: false },
          { label: '加密文件', arrow: true },
          { label: '加密图片', arrow: true }
        ],
        account_detail: [
          { icon: 'person', color: '#007AFF', label: '个人信息', value: 'NEO 用户', arrow: true },
          { icon: 'cloud', color: '#007AFF', label: '云存储', value: '15GB / 50GB', arrow: true },
          { icon: 'payment', color: '#007AFF', label: '支付与账单', arrow: true },
          { icon: 'devices', color: '#007AFF', label: '设备管理', value: '2台', arrow: true },
          { icon: 'logout', color: '#FF3B30', label: '退出登录', arrow: false }
        ],
        cloud: [
          { icon: 'cloud', color: '#007AFF', label: '云备份', toggle: true, toggleOn: true },
          { label: '相册同步', toggle: true, toggleOn: true },
          { label: '联系人同步', toggle: true, toggleOn: true },
          { label: '便签同步', toggle: true, toggleOn: true },
          { label: '云存储空间', value: '15GB / 50GB', arrow: true }
        ],
        sync: [
          { icon: 'sync', color: '#007AFF', label: '自动同步', toggle: true, toggleOn: true },
          { label: '联系人', toggle: true, toggleOn: true },
          { label: '日历', toggle: true, toggleOn: true },
          { label: '便签', toggle: true, toggleOn: true },
          { label: '浏览器数据', toggle: true, toggleOn: false }
        ],
        accessibility_detail: [
          { icon: 'accessibility', color: '#007AFF', label: 'TalkBack', toggle: true, toggleOn: false },
          { label: '放大手势', toggle: true, toggleOn: false },
          { label: '颜色校正', value: '关闭', arrow: true },
          { label: '高对比度文字', toggle: true, toggleOn: false },
          { label: '移除动画', toggle: true, toggleOn: false }
        ],
        schedule: [
          { icon: 'schedule', color: '#007AFF', label: '定时开机', toggle: true, toggleOn: false },
          { label: '开机时间', value: '07:00', arrow: true },
          { icon: 'schedule', color: '#007AFF', label: '定时关机', toggle: true, toggleOn: false },
          { label: '关机时间', value: '23:00', arrow: true }
        ],
        navigation: [
          { label: '手势导航', value: '当前', arrow: true },
          { label: '虚拟按键', arrow: true },
          { label: '手势提示线', toggle: true, toggleOn: true },
          { label: '导航键顺序', value: '返回-主页-多任务', arrow: true }
        ],
        update: [
          { icon: 'system_update', color: '#8E8E93', label: '当前版本', value: 'NEO UI 26.7.12', arrow: false },
          { label: '检查更新', value: '已是最新', arrow: false },
          { label: '自动下载更新', toggle: true, toggleOn: true },
          { label: '夜间自动更新', toggle: true, toggleOn: true }
        ],
        datetime: [
          { label: '自动确定日期和时间', toggle: true, toggleOn: true },
          { label: '设置日期', value: '2026-07-12', arrow: true },
          { label: '设置时间', value: '00:30', arrow: true },
          { label: '时区', value: 'GMT+8 北京', arrow: true },
          { label: '使用24小时制', toggle: true, toggleOn: true }
        ],
        language: [
          { label: '显示语言', value: '中文(简体)', arrow: true },
          { icon: 'keyboard', color: '#8E8E93', label: '输入法', value: '搜狗输入法', arrow: true },
          { label: '拼写检查', toggle: true, toggleOn: true },
          { label: '文字转语音', value: '系统默认', arrow: true }
        ],
        reset: [
          { icon: 'restart_alt', color: '#FF3B30', label: '重置Wi-Fi/蓝牙/移动网络', arrow: false },
          { icon: 'settings_backup_restore', color: '#FF3B30', label: '还原所有设置', arrow: false },
          { icon: 'delete_forever', color: '#FF3B30', label: '清除所有数据(恢复出厂)', arrow: false }
        ],
        about: (function () {
          var d = _deviceInfo || {};
          return [
            { label: '设备名称', value: d.model || '加载中...', arrow: false },
            { label: '系统版本', value: d.version || '加载中...', arrow: false },
            { label: 'Android版本', value: d.androidVersion || '加载中...', arrow: false },
            { label: '处理器', value: d.processor || '加载中...', arrow: false },
            { label: '运行内存', value: d.ram || '加载中...', arrow: false },
            { label: '存储空间', value: d.storage || '加载中...', arrow: false },
            { label: 'IMEI', value: d.imei || '加载中...', arrow: false },
            { label: '版本号', value: d.build || '加载中...', arrow: false }
          ];
        })()
      };
      return map[key] || null;
    },

    _callApi: function (api, value) {
      if (typeof NeoDeviceAPI === 'undefined') return;
      switch (api) {
        case 'wifi': NeoDeviceAPI.setWifi(value); break;
        case 'bluetooth': NeoDeviceAPI.setBluetooth(value); break;
        case 'hotspot': NeoDeviceAPI.setHotspot(value); break;
        case 'nfc': NeoDeviceAPI.setNfc(value); break;
        case 'vpn': NeoDeviceAPI.setVpn(value); break;
        case 'autoBrightness': NeoDeviceAPI.setAutoBrightness(value); break;
        case 'darkMode': NeoDeviceAPI.setDarkMode(value); break;
        case 'nightLight': NeoDeviceAPI.setNightLight(value); break;
        case 'dnd': NeoDeviceAPI.setDnd(value); break;
        case 'batterySaver': NeoDeviceAPI.setBatterySaver(value); break;
      }
    },

    _refreshValues: function () {
      var self = this;
      if (typeof NeoDeviceAPI === 'undefined') return;
      if (!NeoDeviceAPI.isNative) return;

      var container = document.querySelector('.settings-view');
      if (!container) return;

      function safe(fn) { try { fn(); } catch (e) {} }

      safe(function () {
        NeoDeviceAPI.getDeviceInfo().then(function (d) {
          _deviceInfo = d;
          self._updateFooter(d);
        });
      });

      safe(function () {
        NeoDeviceAPI.getWifiState().then(function (s) {
          self._updateToggle(container, 'wifi', s.enabled);
          self._updateValue(container, 'wifi', s.enabled ? (s.ssid || '已连接') : '已关闭');
        });
      });

      safe(function () {
        NeoDeviceAPI.getBluetoothState().then(function (s) {
          self._updateToggle(container, 'bluetooth', s.enabled);
          self._updateValue(container, 'bluetooth', s.enabled ? '已开启' : '已关闭');
        });
      });

      safe(function () {
        NeoDeviceAPI.getMobileNetworkState().then(function (s) {
          self._updateValue(container, 'mobile', s.carrier || '无信号');
        });
      });

      safe(function () {
        NeoDeviceAPI.getHotspotState().then(function (s) {
          self._updateToggle(container, 'hotspot', s.enabled);
          self._updateValue(container, 'hotspot', s.enabled ? '已开启' : '已关闭');
        });
      });

      safe(function () {
        NeoDeviceAPI.getNfcState().then(function (s) {
          self._updateToggle(container, 'nfc', s.enabled);
          self._vpnEnabled = undefined;
        });
        NeoDeviceAPI.getVpnState().then(function (s) {
          self._vpnEnabled = s.enabled;
        });
        Promise.allSettled ? Promise.allSettled([
          NeoDeviceAPI.getNfcState().catch(function () { return {}; }),
          NeoDeviceAPI.getVpnState().catch(function () { return {}; })
        ]).then(function (r) {
          var nfc = (r[0].status === 'fulfilled' && r[0].value) ? r[0].value.enabled : false;
          var vpn = (r[1].status === 'fulfilled' && r[1].value) ? r[1].value.enabled : false;
          self._updateValue(container, 'connections', (nfc ? 'NFC' : '') + (vpn ? (nfc ? ', ' : '') + 'VPN' : ''));
        });
      });

      safe(function () {
        NeoDeviceAPI.getBrightness().then(function (s) {
          self._updateSlider(container, 'brightness', s.level);
          self._updateValue(container, 'brightness', s.autoMode ? '自动亮度' : s.level + '%');
        });
      });

      safe(function () {
        NeoDeviceAPI.getDarkMode().then(function (s) {
          self._updateToggle(container, 'darkMode', s.enabled);
        });
      });

      safe(function () {
        NeoDeviceAPI.getNightLight().then(function (s) {
          self._updateToggle(container, 'nightLight', s.enabled);
        });
      });

      safe(function () {
        NeoDeviceAPI.getVolume('ring').then(function (s) {
          self._updateSlider(container, 'volume:ring', s.level, s.max);
        });
        NeoDeviceAPI.getVolume('media').then(function (s) {
          self._updateSlider(container, 'volume:media', s.level, s.max);
        });
        NeoDeviceAPI.getVolume('alarm').then(function (s) {
          self._updateSlider(container, 'volume:alarm', s.level, s.max);
        });
      });

      safe(function () {
        NeoDeviceAPI.getHaptic().then(function (s) {
          self._updateSlider(container, 'haptic', s.level, s.max);
        });
      });

      safe(function () {
        NeoDeviceAPI.getDnd().then(function (s) {
          self._updateToggle(container, 'dnd', s.enabled);
        });
      });

      safe(function () {
        NeoDeviceAPI.getBatteryInfo().then(function (s) {
          self._updateValue(container, 'battery', s.level + '%');
        });
      });

      safe(function () {
        NeoDeviceAPI.getStorageInfo().then(function (s) {
          self._updateValue(container, 'storage', '已用 ' + s.used + s.unit + ' / ' + s.total + s.unit);
        });
      });
    },

    _updateToggle: function (container, api, on) {
      var row = container.querySelector('[data-api="' + api + '"]');
      if (!row) return;
      var toggle = row.querySelector('.settings-row-toggle');
      if (toggle) {
        if (on) toggle.classList.add('on'); else toggle.classList.remove('on');
      }
    },

    _updateSlider: function (container, api, val, max) {
      var row = container.querySelector('[data-api="' + api + '"]');
      if (!row) return;
      var slider = row.querySelector('.settings-slider');
      if (slider) {
        if (max) slider.max = max;
        slider.value = val;
        var valSpan = row.querySelector('.settings-slider-val');
        if (valSpan) valSpan.textContent = val + (max ? '/' + max : '%');
      }
    },

    _updateValue: function (container, api, val) {
      var row = container.querySelector('[data-api="' + api + '"]');
      if (!row) return;
      var valueEl = row.querySelector('.settings-row-value');
      if (valueEl) {
        valueEl.textContent = typeof val === 'function' ? val() : val;
      }
    },

    _createFooter: function () {
      var footer = document.createElement('div');
      footer.className = 'settings-footer';
      var d = _deviceInfo || {};
      footer.innerHTML =
        '<div class="settings-footer-text" id="settings-footer-version">' + (d.version || 'NEO UI') + '</div>' +
        '<div class="settings-footer-text" id="settings-footer-hardware">' + (d.processor || '') + '</div>';
      return footer;
    },

    _updateFooter: function (d) {
      var verEl = document.getElementById('settings-footer-version');
      var hwEl = document.getElementById('settings-footer-hardware');
      if (verEl) verEl.textContent = (d.version || 'NEO UI') + (d.androidVersion ? ' · Android ' + d.androidVersion : '');
      if (hwEl) hwEl.textContent = (d.processor || '') + (d.ram ? ' · ' + d.ram + ' RAM' : '');
    },

    _initPermissions: function () {
      if (typeof NeoDeviceAPI === 'undefined') return Promise.resolve();
      if (!NeoDeviceAPI.isNative) return Promise.resolve();
      return NeoDeviceAPI.requestAllPermissions().catch(function () {});
    }
  };
})();