/**
 * Cerebro Insight Tracker v3.0
 * Modern Web Analytics with Dynamic Popup Customization
 */

(function () {
  'use strict';

  // Get script attributes
  var script = document.currentScript || document.querySelector('script[data-api-key]');
  var apiKey = script ? script.getAttribute('data-api-key') : null;
  var apiUrl = script ? script.getAttribute('data-api-url') || 'http://localhost:3000/api' : 'http://localhost:3000/api';

  if (!apiKey) {
    console.error('[Cerebro Insight] Error: data-api-key attribute is required');
    return;
  }

  // Generate unique visitor ID (persistent)
  function getVisitorId() {
    var storageKey = 'cerebro_visitor_id';
    var visitorId = localStorage.getItem(storageKey);
    if (!visitorId) {
      visitorId = 'v_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
      localStorage.setItem(storageKey, visitorId);
    }
    return visitorId;
  }

  // Generate session ID (session-based)
  function getSessionId() {
    var storageKey = 'cerebro_session_id';
    var sessionId = sessionStorage.getItem(storageKey);
    if (!sessionId) {
      sessionId = 's_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
      sessionStorage.setItem(storageKey, sessionId);
    }
    return sessionId;
  }

  var visitorId = getVisitorId();
  var sessionId = getSessionId();

  // Device detection
  function getDeviceType() {
    var ua = navigator.userAgent;
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
      return 'tablet';
    }
    if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
      return 'mobile';
    }
    return 'desktop';
  }

  // Browser detection
  function getBrowser() {
    var ua = navigator.userAgent;
    if (ua.indexOf('Firefox') > -1) return 'Firefox';
    if (ua.indexOf('SamsungBrowser') > -1) return 'Samsung Internet';
    if (ua.indexOf('Opera') > -1 || ua.indexOf('OPR') > -1) return 'Opera';
    if (ua.indexOf('Trident') > -1) return 'Internet Explorer';
    if (ua.indexOf('Edge') > -1) return 'Edge';
    if (ua.indexOf('Chrome') > -1) return 'Chrome';
    if (ua.indexOf('Safari') > -1) return 'Safari';
    return 'Unknown';
  }

  // OS detection
  function getOS() {
    var ua = navigator.userAgent;
    if (ua.indexOf('Win') > -1) return 'Windows';
    if (ua.indexOf('Mac') > -1) return 'macOS';
    if (ua.indexOf('Linux') > -1) return 'Linux';
    if (ua.indexOf('Android') > -1) return 'Android';
    if (ua.indexOf('iOS') > -1 || ua.indexOf('iPhone') > -1 || ua.indexOf('iPad') > -1) return 'iOS';
    return 'Unknown';
  }

  // Track event
  function trackEvent(eventType, customData) {
    var eventData = {
      apiKey: apiKey,
      visitorId: visitorId,
      sessionId: sessionId,
      eventType: eventType,
      pageUrl: window.location.href,
      pageTitle: document.title,
      referrerUrl: document.referrer || null,
      userAgent: navigator.userAgent,
      deviceType: getDeviceType(),
      browser: getBrowser(),
      os: getOS(),
      screenResolution: screen.width + 'x' + screen.height,
      viewportSize: window.innerWidth + 'x' + window.innerHeight,
      customData: customData || null,
    };

    // Send to backend
    fetch(apiUrl + '/track/event', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData),
    }).catch(function (error) {
      console.error('[Cerebro Insight] Tracking error:', error);
    });
  }

  // Track pageview on load
  trackEvent('pageview');

  // Track page leave
  window.addEventListener('beforeunload', function () {
    trackEvent('page_leave');
  });

  // ===========================================
  // POPUP SYSTEM WITH DYNAMIC CUSTOMIZATION
  // ===========================================

  var popupSettings = null;
  var popupShown = false;
  var profileSubmitted = localStorage.getItem('cerebro_profile_submitted') === 'true';
  var profileOptOut = localStorage.getItem('cerebro_profile_opt_out') === 'true';
  var sessionClosed = sessionStorage.getItem('cerebro_popup_closed') === 'true';

  // Load popup settings from backend
  function loadPopupSettings() {
    fetch(apiUrl + '/popup-settings/public/settings?apiKey=' + apiKey)
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        if (data.success && data.data) {
          popupSettings = data.data;

          // Show popup if enabled and not already shown/submitted
          if (
            popupSettings.enabled &&
            !profileSubmitted &&
            !profileOptOut &&
            !sessionClosed &&
            !popupShown
          ) {
            setTimeout(function () {
              showPopup();
            }, popupSettings.showDelay || 3000);
          }
        }
      })
      .catch(function (error) {
        console.error('[Cerebro Insight] Failed to load popup settings:', error);
      });
  }

  // Show popup with custom settings
  function showPopup() {
    if (!popupSettings || popupShown) return;

    popupShown = true;

    // Create overlay
    var overlay = document.createElement('div');
    overlay.id = 'cerebro-popup-overlay';
    overlay.style.cssText =
      'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: ' +
      (popupSettings.overlayColor || 'rgba(0,0,0,0.7)') +
      '; z-index: 999999; display: flex; align-items: center; justify-content: center;';

    // Create popup modal
    var modal = document.createElement('div');
    modal.id = 'cerebro-popup-modal';
    modal.style.cssText =
      'background: ' +
      (popupSettings.backgroundColor || '#ffffff') +
      '; padding: 24px; border-radius: ' +
      (popupSettings.borderRadius || '10px') +
      '; max-width: ' +
      (popupSettings.maxWidth || '400px') +
      '; width: 90%; box-shadow: 0 20px 60px rgba(0,0,0,0.3); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;';

    // Build popup HTML
    var html = '';
    html += '<h2 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 600;">' + (popupSettings.title || '👋 Merhaba!') + '</h2>';
    html += '<p style="margin: 0 0 20px 0; font-size: 14px; color: #666;">' + (popupSettings.description || 'Bilgilerinizi paylaşmak ister misiniz?') + '</p>';
    html += '<form id="cerebro-popup-form">';

    // Form fields
    var fields = popupSettings.fields || ['first_name', 'last_name', 'email', 'phone'];
    fields.forEach(function (field) {
      var placeholder = '';
      var type = 'text';
      if (field === 'first_name') placeholder = 'Ad';
      else if (field === 'last_name') placeholder = 'Soyad';
      else if (field === 'email') {
        placeholder = 'Email';
        type = 'email';
      } else if (field === 'phone') placeholder = 'Telefon';

      html +=
        '<input type="' +
        type +
        '" name="' +
        field +
        '" placeholder="' +
        placeholder +
        '" style="width: 100%; padding: 10px; margin-bottom: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; box-sizing: border-box;" />';
    });

    // KVKK Checkbox
    if (popupSettings.kvkkEnabled) {
      html += '<div style="margin-bottom: 16px; display: flex; align-items: start; gap: 8px;">';
      html += '<input type="checkbox" id="cerebro-kvkk-check" required style="margin-top: 2px;" />';
      html += '<label for="cerebro-kvkk-check" style="font-size: 12px; color: #666; line-height: 1.4;">' + (popupSettings.kvkkText || '') + '</label>';
      html += '</div>';
    }

    // reCAPTCHA Container
    if (popupSettings.captchaEnabled && popupSettings.captchaSiteKey) {
      html += '<div id="cerebro-recaptcha-container" style="margin-bottom: 16px;"></div>';
    }

    // Buttons
    html += '<div style="display: flex; gap: 8px; margin-top: 16px;">';
    html +=
      '<button type="submit" style="flex: 1; padding: 12px; background: ' +
      (popupSettings.primaryButtonColor || '#007cba') +
      '; color: white; border: none; border-radius: 6px; font-size: 14px; font-weight: 500; cursor: pointer;">' +
      (popupSettings.primaryButtonText || '✅ Paylaş') +
      '</button>';
    html +=
      '<button type="button" id="cerebro-opt-out-btn" style="flex: 1; padding: 12px; background: transparent; color: ' +
      (popupSettings.secondaryButtonColor || '#666666') +
      '; border: 1px solid ' +
      (popupSettings.secondaryButtonColor || '#666666') +
      '; border-radius: 6px; font-size: 14px; font-weight: 500; cursor: pointer;">' +
      (popupSettings.secondaryButtonText || '🚫 Bilgilerimi Gönderme') +
      '</button>';
    html += '</div>';
    html += '</form>';

    modal.innerHTML = html;
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Load reCAPTCHA if enabled
    if (popupSettings.captchaEnabled && popupSettings.captchaSiteKey) {
      loadRecaptcha(popupSettings.captchaSiteKey);
    }

    // Form submit handler
    document.getElementById('cerebro-popup-form').addEventListener('submit', function (e) {
      e.preventDefault();

      // Validate reCAPTCHA
      if (popupSettings.captchaEnabled && typeof grecaptcha !== 'undefined') {
        var captchaResponse = grecaptcha.getResponse();
        if (!captchaResponse) {
          alert('Lütfen reCAPTCHA doğrulamasını tamamlayın.');
          return;
        }
      }

      // Collect form data
      var formData = new FormData(e.target);
      var profileData = {};
      formData.forEach(function (value, key) {
        profileData[key] = value;
      });

      // Track profile submission
      trackEvent('profile_form_submitted', { profile: profileData });

      // Mark as submitted
      localStorage.setItem('cerebro_profile_submitted', 'true');
      closePopup();
    });

    // Opt-out button handler
    document.getElementById('cerebro-opt-out-btn').addEventListener('click', function () {
      localStorage.setItem('cerebro_profile_opt_out', 'true');
      trackEvent('profile_form_skipped');
      closePopup();
    });

    // Close on overlay click
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) {
        sessionStorage.setItem('cerebro_popup_closed', 'true');
        closePopup();
      }
    });
  }

  // Close popup
  function closePopup() {
    var overlay = document.getElementById('cerebro-popup-overlay');
    if (overlay) {
      overlay.remove();
    }
  }

  // Load reCAPTCHA script
  var recaptchaLoaded = false;
  function loadRecaptcha(siteKey) {
    if (recaptchaLoaded) return;
    recaptchaLoaded = true;

    var script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/api.js';
    script.async = true;
    script.defer = true;
    script.onload = function () {
      // Render reCAPTCHA
      if (typeof grecaptcha !== 'undefined') {
        grecaptcha.render('cerebro-recaptcha-container', {
          sitekey: siteKey,
        });
      }
    };
    document.head.appendChild(script);
  }

  // Initialize popup system
  if (document.readyState === 'complete') {
    loadPopupSettings();
  } else {
    window.addEventListener('load', loadPopupSettings);
  }

  // Expose trackEvent for custom tracking
  window.CerebroInsight = {
    trackEvent: trackEvent,
  };
})();
