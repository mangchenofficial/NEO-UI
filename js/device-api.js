(function () {
  'use strict';

  var _native = (typeof window.NeoDevice !== 'undefined');
  var _platform = 'browser';

  if (_native) {
    if (typeof window.NeoDevice.getPlatform === 'function') {
      _platform = window.NeoDevice.getPlatform();
    }
  }

  var _listeners = {};

  function _callNative(method, args) {
    if (!_native || typeof window.NeoDevice[method] !== 'function') {
      return Promise.reject('not available');
    }
    try {
      var result = window.NeoDevice[method].apply(window.NeoDevice, args || []);
      if (result && typeof result.then === 'function') {
        return result;
      }
      return Promise.resolve(result);
    } catch (e) {
      return Promise.reject(e);
    }
  }

  function _parseJson(result) {
    if (typeof result === 'string') {
      try { return JSON.parse(result); } catch (e) { return result; }
    }
    return result;
  }

  window.NeoDeviceAPI = {
    isNative: _native,
    platform: _platform,

    requestAllPermissions: function () {
      return _callNative('requestAllPermissions');
    },

    checkPermissions: function () {
      return _callNative('checkPermissions');
    },

    getWifiState: function () {
      return _callNative('getWifiState').then(_parseJson);
    },
    setWifi: function (enabled) {
      return _callNative('setWifi', [enabled]).then(_parseJson);
    },

    getBluetoothState: function () {
      return _callNative('getBluetoothState').then(_parseJson);
    },
    setBluetooth: function (enabled) {
      return _callNative('setBluetooth', [enabled]).then(_parseJson);
    },

    getMobileNetworkState: function () {
      return _callNative('getMobileNetworkState').then(_parseJson);
    },
    setMobileData: function (enabled) {
      return _callNative('setMobileData', [enabled]).then(_parseJson);
    },

    getHotspotState: function () {
      return _callNative('getHotspotState').then(_parseJson);
    },
    setHotspot: function (enabled) {
      return _callNative('setHotspot', [enabled]).then(_parseJson);
    },

    getBrightness: function () {
      return _callNative('getBrightness').then(_parseJson);
    },
    setBrightness: function (level) {
      return _callNative('setBrightness', [level]).then(_parseJson);
    },
    setAutoBrightness: function (enabled) {
      return _callNative('setAutoBrightness', [enabled]).then(_parseJson);
    },
    getDarkMode: function () {
      return _callNative('getDarkMode').then(_parseJson);
    },
    setDarkMode: function (enabled) {
      return _callNative('setDarkMode', [enabled]).then(_parseJson);
    },
    getNightLight: function () {
      return _callNative('getNightLight').then(_parseJson);
    },
    setNightLight: function (enabled) {
      return _callNative('setNightLight', [enabled]).then(_parseJson);
    },
    getScreenRefreshRate: function () {
      return _callNative('getScreenRefreshRate').then(_parseJson);
    },
    setScreenRefreshRate: function (rate) {
      return _callNative('setScreenRefreshRate', [rate]).then(_parseJson);
    },
    getScreenTimeout: function () {
      return _callNative('getScreenTimeout').then(_parseJson);
    },
    setScreenTimeout: function (seconds) {
      return _callNative('setScreenTimeout', [seconds]).then(_parseJson);
    },

    getVolume: function (stream) {
      return _callNative('getVolume', [stream]).then(_parseJson);
    },
    setVolume: function (stream, level) {
      return _callNative('setVolume', [stream, level]).then(_parseJson);
    },
    getDnd: function () {
      return _callNative('getDnd').then(_parseJson);
    },
    setDnd: function (enabled) {
      return _callNative('setDnd', [enabled]).then(_parseJson);
    },
    getHaptic: function () {
      return _callNative('getHaptic').then(_parseJson);
    },
    setHaptic: function (level) {
      return _callNative('setHaptic', [level]).then(_parseJson);
    },

    getBatteryInfo: function () {
      return _callNative('getBatteryInfo').then(_parseJson);
    },
    getBatterySaver: function () {
      return _callNative('getBatterySaver').then(_parseJson);
    },
    setBatterySaver: function (enabled) {
      return _callNative('setBatterySaver', [enabled]).then(_parseJson);
    },

    getStorageInfo: function () {
      return _callNative('getStorageInfo').then(_parseJson);
    },

    getNfcState: function () {
      return _callNative('getNfcState').then(_parseJson);
    },
    setNfc: function (enabled) {
      return _callNative('setNfc', [enabled]).then(_parseJson);
    },

    getVpnState: function () {
      return _callNative('getVpnState').then(_parseJson);
    },
    setVpn: function (enabled, config) {
      return _callNative('setVpn', [enabled, config]).then(_parseJson);
    },

    getDeviceInfo: function () {
      return _callNative('getDeviceInfo').then(_parseJson);
    },

    getFontScale: function () {
      return _callNative('getFontScale').then(_parseJson);
    },
    setFontScale: function (scale) {
      return _callNative('setFontScale', [scale]).then(_parseJson);
    },

    on: function (event, callback) {
      if (!_listeners[event]) _listeners[event] = [];
      _listeners[event].push(callback);
      if (_native && typeof window.NeoDevice.on === 'function') {
        window.NeoDevice.on(event, callback);
      }
    },
    off: function (event, callback) {
      if (_listeners[event]) {
        _listeners[event] = _listeners[event].filter(function (cb) { return cb !== callback; });
      }
    },
    _emit: function (event, data) {
      if (_listeners[event]) {
        _listeners[event].forEach(function (cb) { cb(data); });
      }
    }
  };

  if (_native && typeof window.NeoDevice.on === 'function') {
    ['wifiChanged', 'bluetoothChanged', 'batteryChanged', 'volumeChanged', 'brightnessChanged'].forEach(function (evt) {
      window.NeoDevice.on(evt, function (data) {
        window.NeoDeviceAPI._emit(evt, data);
      });
    });
  }
})();