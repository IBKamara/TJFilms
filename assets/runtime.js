/* Tamo Junto prototype: tiny template runtime.
   Renders the page templates ({{holes}}, <sc-for>, <sc-if>, <dc-import>),
   keeps component state, and remembers the chosen language across pages. */
(function () {
  'use strict';

  // Language carried between pages: ?lang=pt in the address wins, then saved choice.
  try {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'pt') localStorage.setItem('tj-lang', q);
  } catch (e) {}

  function currentLang() {
    try { return localStorage.getItem('tj-lang') || 'en'; } catch (e) { return 'en'; }
  }

  // Add the language to links between pages, so it also works where storage is blocked.
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!/^[\w-]+\.html(#.*)?$/.test(href)) return;
    var parts = href.split('#');
    a.setAttribute('href', parts[0] + '?lang=' + currentLang() + (parts[1] ? '#' + parts[1] : ''));
  }, true);

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    Object.assign(this.state, typeof patch === 'function' ? patch(this.state) : patch);
    if (this.__render) this.__render();
  };
  DCLogic.prototype.forceUpdate = function () { if (this.__render) this.__render(); };
  window.DCLogic = DCLogic;

  var registry = {};
  function define(name, html, Cls) {
    var t = document.createElement('template');
    t.innerHTML = html;
    registry[name] = { tpl: t.content, Cls: Cls };
  }

  function lookup(scope, expr) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    var parts = expr.split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  var WHOLE = /^\{\{([^}]+)\}\}$/;
  function interp(str, scope) {
    return str.replace(/\{\{([^}]+)\}\}/g, function (_, e) {
      var v = lookup(scope, e);
      return v == null ? '' : String(v);
    });
  }
  function camel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }

  function Instance(name, props) {
    var def = registry[name];
    this.def = def;
    this.logic = new def.Cls(props);
    this.logic.props = props;
    this.host = document.createElement('div');
    this.host.style.display = 'contents';
    this.kids = {};
    var self = this;
    this.logic.__render = function () { self.render(); };
  }
  Instance.prototype.render = function () {
    var vals = this.logic.renderVals ? this.logic.renderVals() : {};
    this.counter = {};
    var frag = document.createDocumentFragment();
    renderChildren(this.def.tpl, vals, frag, this);
    this.host.replaceChildren(frag);
  };

  function renderChildren(parentTpl, scope, out, inst) {
    var nodes = parentTpl.childNodes;
    for (var i = 0; i < nodes.length; i++) renderNode(nodes[i], scope, out, inst);
  }

  function renderNode(node, scope, out, inst) {
    if (node.nodeType === 3) {
      out.appendChild(document.createTextNode(interp(node.nodeValue, scope)));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-for') {
      var list = lookup(scope, (node.getAttribute('list') || '').replace(/[{}]/g, '')) || [];
      var as = node.getAttribute('as') || 'item';
      for (var k = 0; k < list.length; k++) {
        var s = Object.create(scope);
        s[as] = list[k];
        s.$index = k;
        renderChildren(node, s, out, inst);
      }
      return;
    }
    if (tag === 'sc-if') {
      if (lookup(scope, (node.getAttribute('value') || '').replace(/[{}]/g, ''))) renderChildren(node, scope, out, inst);
      return;
    }
    if (tag === 'dc-import') {
      var name = node.getAttribute('name');
      var props = {};
      for (var a = 0; a < node.attributes.length; a++) {
        var at = node.attributes[a];
        if (at.name === 'name' || at.name.indexOf('hint-') === 0) continue;
        var m = at.value.match(WHOLE);
        props[camel(at.name)] = m ? lookup(scope, m[1]) : interp(at.value, scope);
      }
      inst.counter[name] = (inst.counter[name] || 0) + 1;
      var key = name + '#' + inst.counter[name];
      var child = inst.kids[key];
      if (!child) { child = inst.kids[key] = new Instance(name, props); }
      child.logic.props = props;
      child.render();
      out.appendChild(child.host);
      return;
    }
    var el = node.namespaceURI && node.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      ? document.createElementNS(node.namespaceURI, node.localName)
      : document.createElement(tag);
    for (var b = 0; b < node.attributes.length; b++) {
      var attr = node.attributes[b];
      if (attr.name.indexOf('hint-') === 0) continue;
      var whole = attr.value.match(WHOLE);
      if (whole) {
        var v = lookup(scope, whole[1]);
        if (/^on/.test(attr.name) && typeof v === 'function') { el.addEventListener(attr.name.slice(2), v); continue; }
        if (v == null || v === false) continue;
        el.setAttribute(attr.name, String(v));
      } else {
        el.setAttribute(attr.name, interp(attr.value, scope));
      }
    }
    renderChildren(node, scope, el, inst);
    out.appendChild(el);
  }

  function mount(Cls) {
    var t = document.getElementById('page');
    registry.__page = { tpl: t.content, Cls: Cls };
    var root = new Instance('__page', {});
    root.render();
    document.getElementById('app').appendChild(root.host);
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  window.TJ = { define: define, mount: mount };
})();
