// The bundled coastline paths use Mercator degrees scaled by 10,000.
const project = (lon, lat) => [lon, -Math.asinh(Math.tan(lat * Math.PI / 180)) * 180 / Math.PI];
const prefix = document.documentElement.lang === 'en' ? '/en' : '';
async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error(url);
  return response.json();
}
const prefectures = '北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'.split(' ');
const torii = '<path d="M2 5Q12 7 22 5M4 10H20M8 6L7 21M16 6L17 21M12 7V10"/>';
const music = '<path d="M9 17V6L20 3V15"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>';
const coffee = '<path d="M4 8H17V13Q17 19 10 19T4 13ZM17 9H20Q24 14 17 14M7 3V5M12 3V5"/>';
const camera = '<path d="M3 7H7L9 4H15L17 7H21V20H3Z"/><circle cx="12" cy="13" r="4"/>';
const cities = [
  [139.76,35.68,'東京'], [135.5,34.69,'大阪'], [136.9,35.18,'名古屋'],
  [132.46,34.39,'広島'], [130.4,33.59,'福岡'], [135.77,35.01,'京都'],
  [135.19,34.23,'和歌山'], [136.71,34.49,'伊勢'], [141.35,43.06,'札幌'],
  [140.87,38.27,'仙台'], [127.68,26.21,'那覇'], [126.98,37.56,'ソウル']
];

export async function mount(root) {
  const [land, {places, titles}] = await Promise.all([
    json('/journal/land.json'), json(prefix + '/journal/visits.json')
  ]);
  const paths = Object.entries(land).map(([id, d]) => [+id, new Path2D(d)]);
  const filters = document.querySelector('.journal-filters');
  const article = filters ? null : location.pathname.split('/').filter(Boolean).at(-1);
  const related = places.filter(p => !article || p.visits[article]);
  const years = [...new Set(related.flatMap(p => Object.values(p.visits).flat().map(d => d.slice(0,4))))].sort().reverse();
  const more = root.querySelector('a');
  root.innerHTML = `
    <div class="atlas-top">
      <strong>訪問マップ</strong><span class="stats"></span>
      <select aria-label="訪問年" ${article ? 'hidden' : ''}><option value="">すべての年</option></select>
    </div>
    <div class="atlas-grid">
      <div class="terrain">
        <canvas aria-hidden="true"></canvas><div class="pins"></div>
        <div class="zoom">
          <button aria-label="拡大">＋</button><button aria-label="縮小">−</button>
          <button aria-label="全地点を表示">⌖</button><button aria-label="全画面切替">⛶</button>
        </div>
      </div>
      <div class="place-info">
        <select aria-label="訪問先を選択"></select>
        <div class="place-card" aria-live="polite"></div>
      </div>
    </div>
    <small><a href="https://www.gsi.go.jp/kankyochiri/gm_jpn.html">地球地図日本（国土地理院）</a> · <a href="https://github.com/dataofjapan/land">dataofjapan/land</a> · <a href="https://www.naturalearthdata.com/">Natural Earth</a> ｜ 加工して作成</small>`;
  if (more) root.append(more);
  const get = s => root.querySelector(s);
  const terrain = get('.terrain'), canvas = get('canvas'), ctx = canvas.getContext('2d');
  const pins = get('.pins'), year = get('.atlas-top select'), picker = get('.place-info select');
  const buttons = get('.zoom').children;
  for (const y of years) year.add(new Option(y, y));
  let shown, selected, width, height, cx, cy, scale, autoFit = true;
  const screen = (lon,lat) => {
    const [x,y] = project(lon,lat);
    return [width/2+(x-cx)*scale, height/2+(y-cy)*scale];
  };
  function fit(items) {
    const coords = items.map(p => project(p.lon,p.lat));
    if (!coords.length) coords.push(project(136,35));
    const xs = coords.map(c => c[0]), ys = coords.map(c => c[1]);
    const dx = Math.max(...xs)-Math.min(...xs), dy = Math.max(...ys)-Math.min(...ys);
    cx = Math.min(...xs)+dx/2;
    cy = Math.min(...ys)+dy/2;
    scale = Math.max(1, Math.min((width-90)/Math.max(dx,.001), (height-110)/Math.max(dy,.001), items.length > 1 ? 22000 : 1500));
    cy += 17/scale;
    autoFit = items === shown;
    draw();
  }
  let frame;
  function draw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  }
  function paint() {
    const ratio = canvas.width/width;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.translate(width/2-cx*scale,height/2-cy*scale);
    ctx.scale(scale/10000,scale/10000);
    ctx.lineWidth = 0.85*10000/scale;
    const visited = new Set(shown.map(p => p.pref));
    for (const [id,path] of paths) {
      ctx.fillStyle = visited.has(id) ? '#694b88' : '#302e48';
      ctx.strokeStyle = '#706588';
      ctx.fill(path,'evenodd');
      ctx.stroke(path);
    }
    ctx.restore();
    if (scale > 300) {
      // A geographic grid provides orientation even far from the coast.
      const step = 10 ** Math.ceil(Math.log10(48/scale));
      const spacing = scale*step/(scale*step>220 ? 2 : 1);
      const [x0,y0] = screen(0,0);
      ctx.beginPath();
      for (let x=x0%spacing; x<width; x+=spacing) {
        ctx.moveTo(x,0);
        ctx.lineTo(x,height);
      }
      for (let y=y0%spacing; y<height; y+=spacing) {
        ctx.moveTo(0,y);
        ctx.lineTo(width,y);
      }
      ctx.strokeStyle = '#dfc8ff26';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = '12px monospace';
      ctx.fillStyle = '#eee2ff';
      const lat = Math.atan(Math.sinh(-cy*Math.PI/180))*180/Math.PI;
      ctx.fillText(Math.abs(lat).toFixed(3)+'°'+(lat<0?'S':'N')+'  '+Math.abs(cx).toFixed(3)+'°'+(cx<0?'W':'E'),12,20);
    }
    const groups = [];
    for (const place of selected && shown.includes(selected) ? [selected,...shown.filter(p=>p!==selected)] : shown) {
      const [x,y] = screen(place.lon,place.lat);
      const group = groups.find(g => Math.hypot(g.x-x,g.y-y)<42);
      if (group) group.members.push(place);
      else groups.push({x,y,members:[place]});
    }
    ctx.font = 'bold 12px sans-serif';
    ctx.fillStyle = '#e2dfee';
    ctx.strokeStyle = '#161527';
    ctx.lineWidth = 3;
    const labels = [];
    for (const [lon,lat,name] of cities) {
      const [x,y] = screen(lon,lat);
      const size = ctx.measureText(name).width;
      if (x<0 || x+size>width || y<12 || y>height) continue;
      if (labels.some(([a,b])=>Math.abs(x-a)<72 && Math.abs(y-b)<19)) continue;
      if (groups.some(g=>Math.abs(g.x-x-size/2)<size/2+21 && Math.abs(g.y-y+5)<24)) continue;
      ctx.strokeText(name,x,y);
      ctx.fillText(name,x,y);
      labels.push([x,y]);
    }
    // Mercator scale varies by latitude. The bar is approximate at the view centre.
    if (scale > 160) {
      const km = 111.32 / Math.cosh(cy * Math.PI / 180) / scale;
      const length = [50,20,10,5,2,1,.5,.2,.1].find(n => n/km <= 70);
      if (length) {
        ctx.fillStyle = '#eee7ff';
        ctx.fillRect(12,height-16,length/km,2);
        ctx.fillText(length >= 1 ? length+' km' : length*1000+' m',12,height-23);
      }
    }
    pins.replaceChildren();
    for (const {x,y,members} of groups) {
      if (x<0 || x>width || y<0 || y>height) continue;
      const button = document.createElement('button');
      const first = members[0];
      button.className = members.includes(selected) ? 'current' : '';
      button.style.left = x+'px';
      button.style.top = y+'px';
      button.title = members.map(p => p.name).join(' / ');
      button.setAttribute('aria-label',button.title);
      if (members.length>1) button.textContent = members.length;
      else button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${({shrine:torii, music, coffee})[first.icon] || camera}</svg>`;
      button.onclick = () => {
        if (members.length===1) choose(first);
        else {
          const old = scale;
          fit(members);
          if (scale <= old) {
            scale = old;
            choose(members[(members.indexOf(selected)+1)%members.length]);
          }
        }
      };
      pins.append(button);
      if (members[0] === selected && scale > 300) {
        const label = document.createElement('span');
        label.textContent = first.name;
        label.style.left = Math.max(94,Math.min(width-94,x))+'px';
        label.style.top = (y > 60 ? y-54 : y+24)+'px';
        pins.append(label);
      }
    }
  }
  function choose(p, center=false) {
    selected = p;
    const card = get('.place-card');
    card.replaceChildren();
    if (!p) {
      card.textContent = '該当する訪問先はありません';
      return;
    }
    picker.value = p.id;
    const img = new Image();
    img.alt = '';
    img.src = p.photo;
    const copy = document.createElement('div');
    const heading = document.createElement('strong');
    heading.textContent = p.name;
    const region = document.createElement('small');
    region.textContent = prefectures[p.pref-1] || p.region || '';
    copy.append(region,heading);
    const links = Object.entries(p.visits);
    const displayed = new Set();
    for (const [slug,dates] of links) {
      const label = dates.join(' / ');
      if (!displayed.has(label)) {
        const row = document.createElement('div');
        row.textContent = label;
        copy.append(row);
        displayed.add(label);
      }
      if (article !== slug) {
        const link = document.createElement('a');
        link.href = prefix+'/journal/'+slug+'/';
        link.textContent = (links.length>1 ? titles[slug] : '記事を読む')+' →';
        copy.append(link);
      }
    }
    card.append(img,copy);
    if (more) more.href = prefix+'/journal/#map-'+p.id;
    if (center) {
      [cx,cy] = project(p.lon,p.lat);
      autoFit = false;
      // Zoom just enough to separate the chosen marker from nearby pins.
      const distances = shown.filter(other=>other!==p).map(other=>{
        const [x,y] = project(other.lon,other.lat);
        return Math.hypot(x-cx,y-cy);
      });
      scale = Math.min(30000, Math.max(1500, 50/Math.min(...distances)));
    }
    draw();
  }
  function refresh(focus) {
    const allowed = filters && new Set([...document.querySelectorAll('.journal-list li:not([hidden]) .journal-row')].map(a => a.pathname.split('/').filter(Boolean).at(-1)));
    shown = [];
    for (const p of related) {
      const visits = {};
      for (const [slug,dates] of Object.entries(p.visits)) {
        if (article && slug !== article && !dates.some(d=>p.visits[article].includes(d))) continue;
        if (allowed && !allowed.has(slug)) continue;
        const keep = dates.filter(d => d.startsWith(year.value));
        if (keep.length) visits[slug] = keep;
      }
      if (Object.keys(visits).length) shown.push({...p, visits});
    }
    picker.replaceChildren(...shown.map(p => new Option(p.name,p.id)));
    picker.hidden = shown.length<2;
    const count = new Set(shown.map(p => p.pref).filter(Boolean)).size;
    get('.stats').textContent = shown.length+' 地点  ·  '+count+' / 47 都道府県';
    resize(true);
    const target = shown.find(p=>p.id===focus);
    choose(target || shown[0],!!target);
  }
  function resize(reset=false) {
    if (!terrain.clientWidth) return;
    width = terrain.clientWidth;
    height = terrain.clientHeight;
    const ratio = Math.min(devicePixelRatio,2);
    canvas.width = width*ratio;
    canvas.height = height*ratio;
    if (reset || autoFit) fit(shown);
    else draw();
  }
  function zoom(factor,x=width/2,y=height/2) {
    autoFit = false;
    const next = Math.min(30000,Math.max(width/360,scale*factor));
    cx += (x-width/2)*(1/scale-1/next);
    cy += (y-height/2)*(1/scale-1/next);
    scale = next;
    draw();
  }
  buttons[0].onclick = () => zoom(2);
  buttons[1].onclick = () => zoom(.5);
  buttons[2].onclick = () => fit(shown);
  function expand(on) {
    root.classList.toggle('expanded',on);
    document.body.classList.toggle('atlas-open',on);
    buttons[3].setAttribute('aria-pressed',on);
    buttons[3].textContent = on ? '×' : '⛶';
  }
  buttons[3].onclick = () => expand(!root.classList.contains('expanded'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape') expand(false);});
  window.addEventListener('hashchange',()=>expand(false));
  const pointers = new Map();
  terrain.onpointerdown = e => {
    if (e.target.closest('button')) return;
    terrain.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
  };
  terrain.onpointermove = e => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    autoFit = false;
    const [x,y] = last;
    const other = [...pointers.values()].find(v=>v!==last);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if (other) {
      const dist = (a,b)=>Math.max(1,Math.hypot(a-other[0],b-other[1]));
      zoom(dist(e.clientX,e.clientY)/dist(x,y));
    } else {
      cx -= (e.clientX-x)/scale;
      cy -= (e.clientY-y)/scale;
      draw();
    }
  };
  terrain.onpointercancel = terrain.onpointerup = terrain.onlostpointercapture = e => pointers.delete(e.pointerId);
  terrain.onwheel = e => {
    if (!root.classList.contains('expanded') || e.ctrlKey) return;
    e.preventDefault();
    const box = terrain.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY*.002),e.clientX-box.left,e.clientY-box.top);
  };
  picker.onchange = () => choose(shown.find(p=>p.id===picker.value),true);
  year.onchange = () => refresh();
  filters?.addEventListener('click',()=>refresh());
  new ResizeObserver(()=>resize()).observe(terrain);
  return refresh;
}
