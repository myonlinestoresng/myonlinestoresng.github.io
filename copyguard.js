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
