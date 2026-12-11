/* Light copy protection (DAPDEK, Dec 2026). Text stays in the HTML for Google; this only stops casual copying.
   Allowed: form fields, links (tel/mailto/WhatsApp), phone numbers/emails in text, buttons, videos' own controls, share buttons. */
(function(){
  if (window.__cg) return; window.__cg = 1;
  var css = 'html,body{-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    'input,textarea,select,[contenteditable="true"],.cg-allow,.cg-allow *,a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me"],a[href*="whatsapp"]' +
    '{-webkit-user-select:text;-moz-user-select:text;-ms-user-select:text;user-select:text;-webkit-touch-callout:default}' +
    'img{-webkit-user-drag:none}';
  var st = document.createElement('style'); st.id = 'cg-style'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var ALLOW = 'input,textarea,select,[contenteditable="true"],.cg-allow,a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me"],a[href*="whatsapp"]';
  function allowed(n){ while (n && n.nodeType !== 1) n = n.parentNode; return !!(n && n.closest && n.closest(ALLOW)); }
  function selAllowed(){
    var s = window.getSelection && window.getSelection();
    if (!s || s.isCollapsed) return true; /* nothing selected: share buttons copying via script are fine */
    return allowed(s.anchorNode) && allowed(s.focusNode);
  }
  function inField(t){ return t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]'); }

  document.addEventListener('contextmenu', function(e){ if (!allowed(e.target)) e.preventDefault(); }, true);
  document.addEventListener('selectstart', function(e){ if (!allowed(e.target)) e.preventDefault(); }, true);
  document.addEventListener('dragstart', function(e){ if (!inField(e.target)) e.preventDefault(); }, true);
  ['copy','cut'].forEach(function(ev){
    document.addEventListener(ev, function(e){
      if (inField(e.target)) return;          /* typing fields, and share buttons that copy through a hidden field */
      if (!selAllowed()) e.preventDefault();
    }, true);
  });
  document.addEventListener('keydown', function(e){
    if (!(e.ctrlKey || e.metaKey)) return;
    var k = (e.key || '').toLowerCase();
    if (k === 'u' || k === 's' || (e.shiftKey && (k === 'i' || k === 'j' || k === 'c'))) { e.preventDefault(); return; }
    if ((k === 'c' || k === 'a' || k === 'x') && !inField(e.target) && !(k === 'c' && selAllowed())) e.preventDefault();
  }, true);

  /* Make plain-text phone numbers and emails copyable */
  var RX = /(\+?234[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{4}|\b0[789]0\d[\s-]?\d{3}[\s-]?\d{4}\b|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
  function wrap(root){
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:function(n){
      var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT)$/.test(p.nodeName) || allowed(p)) return 2;
      RX.lastIndex = 0; return RX.test(n.nodeValue) ? 1 : 2; }});
    var list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(function(n){
      var f = document.createDocumentFragment(), t = n.nodeValue, last = 0, m; RX.lastIndex = 0;
      while ((m = RX.exec(t))) { f.appendChild(document.createTextNode(t.slice(last, m.index)));
        var s = document.createElement('span'); s.className = 'cg-allow'; s.textContent = m[0]; f.appendChild(s); last = m.index + m[0].length; }
      f.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(f, n);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ wrap(document.body); });
  else wrap(document.body);
})();

/* Laptop screenshot deterrent (11 Dec 2026). No website can block phone screenshots or snipping tools;
   this wipes the Print Screen copy from the clipboard and shows a short notice. Mobile and normal use are untouched. */
(function(){
  if (window.__cgps) return; window.__cgps = 1;
  var h = location.hostname, brand = /choiceproperties/i.test(h) ? 'Choice Properties Realtors'
        : /myonlinestore/i.test(h) ? 'myonlinestore' : 'DAPDEK Global Ventures';
  var msg = 'Screenshots are disabled \u2014 \u00a9 2026 ' + brand;
  var box = null, timer = 0;
  function wipe(){
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).catch(function(){}); } catch(e){}
    try {
      var t = document.createElement('textarea'); t.value = msg; t.setAttribute('readonly','');
      t.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
      document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t);
    } catch(e){}
  }
  function show(ms){
    if (!document.body) return;
    if (!box){
      box = document.createElement('div'); box.id = 'cg-ps'; box.setAttribute('aria-hidden','true');
      box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;' +
        'background:rgba(255,255,255,.97);color:#222;font:600 20px/1.4 system-ui,-apple-system,Segoe UI,Arial,sans-serif;' +
        'text-align:center;padding:24px;pointer-events:none;-webkit-user-select:none;user-select:none';
      box.textContent = msg;
    }
    if (!box.parentNode) document.body.appendChild(box);
    clearTimeout(timer); timer = setTimeout(function(){ if (box && box.parentNode) box.parentNode.removeChild(box); }, ms || 1600);
  }
  function isPS(e){ return e.key === 'PrintScreen' || e.code === 'PrintScreen' || e.keyCode === 44; }
  function isSnip(e){
    var k = (e.key || '').toLowerCase();
    return e.shiftKey && ((e.metaKey && (k === 's' || k === '3' || k === '4' || k === '5' || e.code === 'Digit3' || e.code === 'Digit4' || e.code === 'Digit5')));
  }
  document.addEventListener('keyup', function(e){ if (isPS(e)) { wipe(); show(1600); } }, true);
  document.addEventListener('keydown', function(e){
    if (isPS(e)) { show(1600); wipe(); return; }
    if (isSnip(e)) show(4000);
  }, true);
})();
