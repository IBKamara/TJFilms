/* Shared header and footer */
TJ.define("Header", "<div style=\"font-family:'Work Sans',system-ui,sans-serif;color:#2A2420\">\n<header style=\"background:#F4EDE1;border-bottom:1px solid #DCCFB9\">\n<div class=\"wrap\" style=\"padding-top:16px;padding-bottom:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 16px\">\n<a href=\"index.html\" style=\"display:flex;align-items:center;gap:12px;text-decoration:none;color:#1E2B47;order:0\">\n<span class=\"gara\" aria-hidden=\"true\" style=\"width:44px;height:44px;flex:none;border-radius:50%;display:inline-block;border:3px solid #C8862A;box-sizing:border-box\"></span>\n<span style=\"display:flex;flex-direction:column\">\n<span style=\"font-family:'Fraunces',Georgia,serif;font-weight:700;font-size:24px;line-height:1\">Tamo Junto</span>\n<span style=\"font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#6B5E4E;margin-top:4px\">{{t.tagline}}</span>\n</span>\n</a>\n<nav aria-label=\"Main\" class=\"{{navClass}}\" style=\"font-size:15px;font-weight:500\">\n<sc-for list=\"{{links}}\" as=\"l\" hint-placeholder-count=\"6\">\n<a href=\"{{l.href}}\" aria-current=\"{{l.current}}\" style=\"{{l.style}}\">{{l.label}}</a>\n</sc-for>\n<a href=\"contact.html\" class=\"mob-only\" style=\"color:#A4442B;text-decoration:none;padding:12px 0;font-weight:600\">{{t.contact}}</a>\n</nav>\n<div class=\"hd-right\" style=\"display:flex;align-items:center;gap:10px\">\n<div role=\"group\" aria-label=\"Language / Idioma\" style=\"display:flex;border:1px solid #BFAE92;border-radius:999px;overflow:hidden;font-size:13px;font-weight:600\">\n<button onClick=\"{{setEn}}\" aria-pressed=\"{{enPressed}}\" style=\"{{enStyle}}\">EN</button>\n<button onClick=\"{{setPt}}\" aria-pressed=\"{{ptPressed}}\" style=\"{{ptStyle}}\">PT</button>\n</div>\n<a href=\"contact.html\" class=\"desk-only btn btn-clay\" style=\"padding:12px 20px;font-size:15px\">{{t.contact}}</a>\n<button class=\"menu-btn\" onClick=\"{{toggleMenu}}\" aria-expanded=\"{{menuOpen}}\" aria-label=\"{{t.menu}}\" style=\"width:44px;height:44px;border:1px solid #BFAE92;border-radius:50%;background:transparent;align-items:center;justify-content:center;cursor:pointer;padding:0\">\n<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"#1E2B47\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M4 7h16M4 12h16M4 17h16\"></path></svg>\n</button>\n</div>\n</div>\n</header>\n<div class=\"cloth\" aria-hidden=\"true\" style=\"height:10px\"></div>\n</div>", (function(){
class Component extends DCLogic {
  constructor(p){ super(p); this.state = { menu: false, lang: null }; }
  renderVals() {
    const own = !this.props.onLang;
    const L = (own ? this.state.lang : null) || this.props.lang || 'en';
    const T = {
      en: { tagline: 'Film-making for social impact', contact: 'Get in touch', menu: 'Menu', films: 'Films', work: 'Work with us', training: 'Training', places: 'Where we work', stories: 'Stories', about: 'About' },
      pt: { tagline: 'Cinema para impacto social', contact: 'Fale conosco', menu: 'Menu', films: 'Filmes', work: 'Trabalhe conosco', training: 'Formação', places: 'Onde atuamos', stories: 'Histórias', about: 'Sobre' }
    };
    const t = T[L] || T.en;
    const pages = [['films','films.html'],['work','work-with-us.html'],['training','training.html'],['places','where-we-work.html'],['stories','stories.html'],['about','about.html']];
    const links = pages.map(([k, href]) => {
      const on = this.props.active === k;
      return { href, label: t[k], current: on ? 'page' : 'false', style: 'text-decoration:none;padding:12px 0;' + (on ? 'color:#A4442B;font-weight:600;box-shadow:inset 0 -2px 0 #A4442B' : 'color:#2A2420') };
    });
    const setLang = (l) => {
      try { localStorage.setItem('tj-lang', l); } catch (e) {}
      if (this.props.onLang) this.props.onLang(l); else this.setState({ lang: l });
    };
    const lb = (on) => 'border:0;min-height:44px;padding:0 14px;font:inherit;cursor:pointer;' + (on ? 'background:#1E2B47;color:#F4EDE1' : 'background:transparent;color:#2A2420');
    return {
      t, links,
      navClass: this.state.menu ? 'nav-links open' : 'nav-links',
      menuOpen: String(this.state.menu),
      toggleMenu: () => this.setState({ menu: !this.state.menu }),
      setEn: () => setLang('en'), setPt: () => setLang('pt'),
      enPressed: String(L === 'en'), ptPressed: String(L === 'pt'),
      enStyle: lb(L === 'en'), ptStyle: lb(L === 'pt')
    };
  }
}
return Component;
})());

TJ.define("Footer", "<footer style=\"background:#16213A;color:#D9CDB8;font-family:'Work Sans',system-ui,sans-serif\">\n<div class=\"cloth\" aria-hidden=\"true\" style=\"height:10px\"></div>\n<div class=\"wrap\" style=\"padding-top:64px;padding-bottom:40px;display:flex;flex-wrap:wrap;gap:40px;justify-content:space-between\">\n<div style=\"flex:1 1 320px;min-width:0\">\n<div style=\"font-family:'Fraunces',Georgia,serif;font-size:clamp(26px,3vw,34px);color:#F4EDE1;font-weight:600;line-height:1.15\">{{t.ftH}}</div>\n<a href=\"contact.html\" class=\"btn\" style=\"margin-top:20px\">{{t.ftBtn}}</a>\n</div>\n<div style=\"flex:0 1 200px;font-size:15px;line-height:2\">\n<div style=\"color:#E9B866;font-weight:600;text-transform:uppercase;letter-spacing:.12em;font-size:12px\">{{t.explore}}</div>\n<a href=\"films.html\" style=\"color:#D9CDB8;display:block\">{{t.films}}</a>\n<a href=\"where-we-work.html\" style=\"color:#D9CDB8;display:block\">{{t.places}}</a>\n<a href=\"work-with-us.html\" style=\"color:#D9CDB8;display:block\">{{t.work}}</a>\n<a href=\"training.html\" style=\"color:#D9CDB8;display:block\">{{t.training}}</a>\n<a href=\"stories.html\" style=\"color:#D9CDB8;display:block\">{{t.stories}}</a>\n<a href=\"about.html\" style=\"color:#D9CDB8;display:block\">{{t.about}}</a>\n</div>\n<div style=\"flex:0 1 220px;font-size:15px;line-height:1.8\">\n<div style=\"color:#E9B866;font-weight:600;text-transform:uppercase;letter-spacing:.12em;font-size:12px\">{{t.contact}}</div>\n<div>[EMAIL]</div><div>[PHONE]</div><div>[SOCIAL LINKS]</div>\n<div style=\"margin-top:10px;color:#A99D88;font-size:14px\">{{t.langs}}</div>\n</div>\n</div>\n<div class=\"wrap\" style=\"padding-top:20px;padding-bottom:32px;font-size:13px;color:#A99D88\"><div style=\"border-top:1px solid #2C3A5C;padding-top:20px\">{{t.copy}}</div></div>\n</footer>", (function(){
class Component extends DCLogic {
  renderVals() {
    const T = {
      en: { ftH: 'Have a story that needs telling on its own terms?', ftBtn: 'Start a conversation', explore: 'Explore', contact: 'Contact', films: 'Film library', places: 'Where we work', work: 'Work with us', training: 'Training', stories: 'Stories', about: 'About', langs: 'We work in English and Portuguese', copy: '© Tamo Junto · In partnership with Apex Multimedia Cooperative, Makeni' },
      pt: { ftH: 'Tem uma história que precisa ser contada nos termos de quem a vive?', ftBtn: 'Vamos conversar', explore: 'Explorar', contact: 'Contato', films: 'Acervo de filmes', places: 'Onde atuamos', work: 'Trabalhe conosco', training: 'Formação', stories: 'Histórias', about: 'Sobre', langs: 'Trabalhamos em inglês e português', copy: '© Tamo Junto · Em parceria com a Apex Multimedia Cooperative, Makeni' }
    };
    return { t: T[this.props.lang] || T.en };
  }
}
return Component;
})());
