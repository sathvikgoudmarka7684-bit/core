// Shared storefront data and image storage powered by Supabase.
(function () {
  var config = window.CORE_SUPABASE_CONFIG || {};
  var enabled = Boolean(config.url && config.publishableKey && window.supabase);
  var client = enabled ? window.supabase.createClient(config.url, config.publishableKey) : null;
  var cachedHomepage = {};
  var hasRemoteStore = false;
  var defaultWhatsAppNumber = '918639573693';

  function getWhatsAppNumber() {
    return String(cachedHomepage.whatsappNumber || window.coreHomepageSettings && window.coreHomepageSettings.whatsappNumber || defaultWhatsAppNumber).replace(/\D/g, '');
  }

  function applyWhatsAppNumber() {
    var number = getWhatsAppNumber();
    var displayNumber = '+' + number.replace(/(\d{2})(\d{5})(\d+)/, '$1 $2 $3');
    document.querySelectorAll('a[href*="wa.me"]').forEach(function(link) {
      var text = link.textContent.trim();
      link.href = 'https://wa.me/' + number;
      if (/^[+\d\s-]+$/.test(text)) link.textContent = displayNumber;
    });
    return number;
  }

  function applyContactSettings() {
    applyWhatsAppNumber();
    var settings = window.coreHomepageSettings || cachedHomepage || {};
    var email = settings.contactEmail || 'hello@core.watch';
    document.querySelectorAll('a[href^="mailto:"]').forEach(function(link) {
      link.href = 'mailto:' + email;
      link.textContent = email;
    });
    [
      ['Instagram', settings.instagramUrl],
      ['Facebook', settings.facebookUrl],
      ['YouTube', settings.youtubeUrl]
    ].forEach(function(entry) {
      if (!entry[1]) return;
      document.querySelectorAll('a[aria-label="' + entry[0] + '"]').forEach(function(link) {
        link.href = entry[1];
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      });
    });
  }

  async function load() {
    if (!client) return { products: window.coreProducts || [], homepage: {} };
    var result = await client.from('storefront').select('products, homepage').eq('id', 1).maybeSingle();
    if (result.error) throw result.error;
    if (result.data) {
      hasRemoteStore = true;
      if (Array.isArray(result.data.products)) window.coreProducts = result.data.products;
      cachedHomepage = result.data.homepage || {};
      window.coreHomepageSettings = cachedHomepage;
    }
    return { products: window.coreProducts || [], homepage: cachedHomepage };
  }

  async function saveProducts(products) {
    if (!client) return false;
    var result = await client.from('storefront').upsert({ id: 1, products: products, homepage: cachedHomepage }, { onConflict: 'id' });
    if (result.error) throw result.error;
    return true;
  }

  async function saveHomepage(homepage) {
    if (!client) return false;
    cachedHomepage = homepage;
    var result = await client.from('storefront').upsert({ id: 1, products: window.coreProducts || [], homepage: homepage }, { onConflict: 'id' });
    if (result.error) throw result.error;
    return true;
  }

  async function uploadImage(blob) {
    if (!client) return null;
    var name = 'uploads/' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.webp';
    var result = await client.storage.from('product-images').upload(name, blob, {
      contentType: 'image/webp', cacheControl: '31536000', upsert: false
    });
    if (result.error) throw result.error;
    return client.storage.from('product-images').getPublicUrl(result.data.path).data.publicUrl;
  }

  async function signIn(email, password) {
    if (!client) return { error: new Error('Supabase has not been configured yet.') };
    return client.auth.signInWithPassword({ email: email, password: password });
  }

  window.CoreStore = {
    enabled: enabled,
    hasRemoteStore: function () { return hasRemoteStore; },
    ready: load(),
    load: load,
    saveProducts: saveProducts,
    saveHomepage: saveHomepage,
    uploadImage: uploadImage,
    signIn: signIn,
    getWhatsAppNumber: getWhatsAppNumber,
    applyWhatsAppNumber: applyWhatsAppNumber,
    applyContactSettings: applyContactSettings
  };
}());
