/* Small template runtime for the planner screens: {{value}}, <sc-if>, <sc-for>, onClick, onChange. */
class DCLogic {
  constructor() { this.props = {}; this.state = undefined; }
  setState(change) { this.state = Object.assign({}, this.state, change); this.update && this.update(); }
}
(function () {
  const get = (scope, path) => path.trim().split('.').reduce((o, k) => (o == null ? o : o[k]), scope);
  const whole = s => { const m = /^\s*\{\{([^}]*)\}\}\s*$/.exec(s || ''); return m && m[1]; };
  const fill = (s, scope) => s.replace(/\{\{([^}]*)\}\}/g, (_, p) => { const v = get(scope, p); return v == null ? '' : v; });

  function build(node, scope, key, out) {
    if (node.nodeType === 3) { const t = document.createTextNode(fill(node.nodeValue, scope)); t._key = key; out.push(t); return; }
    if (node.nodeType !== 1) return;
    const name = node.localName;
    if (name === 'sc-if') {
      if (get(scope, whole(node.getAttribute('value')))) kids(node, scope, key, out);
      return;
    }
    if (name === 'sc-for') {
      const list = get(scope, whole(node.getAttribute('list'))) || [];
      const as = node.getAttribute('as');
      list.forEach((item, i) => kids(node, Object.assign({}, scope, { [as]: item }), key + '.' + i, out));
      return;
    }
    const el = document.createElementNS(node.namespaceURI, name);
    el._key = key;
    for (const a of Array.from(node.attributes)) {
      const event = /^on(click|change)$/i.exec(a.name);
      if (event) {
        const fn = get(scope, whole(a.value));
        el['on' + event[1].toLowerCase()] = fn || null;
      } else el.setAttribute(a.name, fill(a.value, scope));
    }
    const children = [];
    kids(node, scope, key, children);
    children.forEach(c => el.appendChild(c));
    out.push(el);
  }
  function kids(node, scope, key, out) { Array.from(node.childNodes).forEach((c, i) => build(c, scope, key + '/' + i, out)); }

  /* Update the page in place so that typed text and ticked boxes survive a redraw. */
  function patch(parent, next) {
    const old = new Map(Array.from(parent.childNodes).map(n => [n._key, n]));
    next.forEach((n, i) => {
      let cur = old.get(n._key);
      if (cur && cur.nodeName === n.nodeName) {
        old.delete(n._key);
        if (n.nodeType === 3) { if (cur.nodeValue !== n.nodeValue) cur.nodeValue = n.nodeValue; }
        else {
          for (const a of Array.from(n.attributes)) if (cur.getAttribute(a.name) !== a.value) cur.setAttribute(a.name, a.value);
          cur.onclick = n.onclick; cur.onchange = n.onchange;
          patch(cur, Array.from(n.childNodes));
        }
      } else cur = n;
      if (parent.childNodes[i] !== cur) parent.insertBefore(cur, parent.childNodes[i] || null);
    });
    while (parent.childNodes.length > next.length) parent.removeChild(parent.lastChild);
  }

  window.startPage = function (Component) {
    const template = document.getElementById('template').content;
    const root = document.getElementById('root');
    const logic = new Component();
    logic.update = function () {
      const out = [];
      kids(template, logic.renderVals() || {}, 'r', out);
      patch(root, out);
    };
    logic.update();
  };
})();
