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

// Bounds and paths use the same projected units as land.json. Fetch on demand.
const regions = [["wakayama", 1350550, -365720, 1353300, -363483], ["osaka", 1353250, -371305, 1356350, -367477], ["kansai", 1351600, -367477, 1354200, -365781], ["tokyo", 1395850, -383924, 1399100, -380785], ["ise", 1365900, -368812, 1368700, -366568], ["narita", 1402700, -384479, 1405000, -382261], ["ako", 1342900, -371731, 1345350, -370271], ["miyajima", 1322000, -366810, 1324250, -364329], ["shimonoseki", 1308100, -362577, 1310800, -359985]];
const cache = new Map();
function cityLayers(cx, cy, scale, width, height, redraw) {
  if (scale < 1150) return [];
  const visible = [];
  const dx = width*5000/scale, dy = height*5000/scale;
  for (const [key,w,n,e,s] of regions) {
    if (cx*10000+dx<w || cx*10000-dx>e || cy*10000+dy<n || cy*10000-dy>s) continue;
    if (!cache.has(key)) {
      cache.set(key,null);
      json('/journal/city/'+key+'.json').then(data=>{
        data.paths = data.paths.map(path=>new Path2D(path));
        cache.set(key,data);
        redraw();
      }).catch(error=>{
        cache.delete(key);
        console.error(error);
      });
    }
    if (cache.get(key)) visible.push(cache.get(key));
  }
  return visible;
}

function drawCity(ctx, layers, groups, selected, cx, cy, scale, width, height) {
  const unit = scale/10000;
  const left = width/2-cx*scale, top = height/2-cy*scale;
  ctx.save();
  ctx.translate(left,top);
  ctx.scale(unit,unit);
  ctx.lineJoin = 'round';
  for (const {paths} of layers) {
    for (let i=0; i<3; i++) {
      ctx.fillStyle = ['#39344f','#403958','#275776'][i];
      ctx.fill(paths[i],'evenodd');
      if (scale>2100) {
        ctx.strokeStyle = i===2 ? '#487d9e' : '#796e94';
        ctx.lineWidth = Math.min(1.3,scale/9500)/unit;
        ctx.stroke(paths[i]);
      }
    }
  }
  for (const {paths} of layers) {
    ctx.lineWidth = (scale>4800?4:2.5)/unit;
    ctx.strokeStyle = '#201d30';
    ctx.stroke(paths[3]);
    ctx.lineWidth = (scale>4800?2:1.3)/unit;
    ctx.strokeStyle = '#edb877';
    ctx.stroke(paths[3]);
    ctx.setLineDash([2/unit,6/unit]);
    ctx.strokeStyle = '#624830';
    ctx.stroke(paths[3]);
    ctx.setLineDash([]);
  }
  ctx.restore();

  const occupied = [[width-193,height-62,width,height],[0,height-44,96,height]];
  for (const {x,y,members,label:caption} of groups) {
    occupied.push([x-25,y-25,x+25,y+25]);
    if (caption) occupied.push([caption[0]-94, caption[1], caption[0]+94, caption[1]+28]);
    else if (members[0] === selected) occupied.push([x-98,y-58,x+98,y-21]);
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  for (const kind of ['stations','towns']) {
    const station = kind==='stations';
    if (!station && scale<3600) continue;
    const margin = scale<4500?36:14;
    ctx.font = station ? 'bold 14px sans-serif' : '13px sans-serif';
    for (const layer of layers) {
      for (const [u,v,name] of layer[kind]) {
        const x = left+u*unit, y = top+v*unit;
        if (x<0 || y<0 || x>width || y>height) continue;
        if (station && scale>2300) {
          ctx.beginPath();
          ctx.arc(x,y,4,0,Math.PI*2);
          ctx.strokeStyle='#282338';
          ctx.stroke();
          ctx.fillStyle='#ffe0a6';
          ctx.fill();
        }
        const label = station ? name+'駅' : name;
        const half = ctx.measureText(label).width/2+4;
        const baseline = y+(station?-10:4);
        if (x<half || x>width-half || baseline<17 || baseline>height-5) continue;
        if (occupied.some(([l,t,r,b])=>x+half>l && x-half<r && baseline+5>t && baseline-16<b)) continue;
        ctx.strokeStyle='#252238';
        ctx.fillStyle=station?'#ffdb9f':'#e3dff4';
        ctx.strokeText(label,x,baseline);
        ctx.fillText(label,x,baseline);
        occupied.push([x-half-margin,baseline-19-margin/2,x+half+margin,baseline+9+margin/2]);
      }
    }
  }
  ctx.restore();
}

// Work in CSS pixels. Keep geographic coordinates fixed and offset only controls.
const CITY_SCALE = 9000;
const PIN_GAP = 42;
const DOT_RADIUS = 4;

function spreadPins(groups, screen, width, height, selected) {
  const result = groups.filter(g => g.members.length === 1);
  const clamp = (v,min,max) => Math.max(min, Math.min(v,max));
  const controls = (x,y) => y>height-78 && x>width-200;
  for (const {members} of groups) {
    if (members.length < 2) continue;
    const points = members.map(p => screen(p.lon,p.lat));
    const mean = i => points.reduce((sum,p)=>sum+p[i],0)/points.length;
    const cx = mean(0), cy = mean(1);
    const ring = Math.max(64, members.length*11);
    const ox = clamp(cx,ring+26,width-ring-26);
    const oy = clamp(cy,ring+60,height-ring-116);
    const angles = points.map(([x,y],i)=>({i,angle:Math.atan2(y-cy,x-cx)}))
      .sort((a,b)=>a.angle-b.angle);
    const start = members.length===2 ? -Math.PI*0.75 : -Math.PI/2;
    // Match the order around the ring to the original locations.
    const step = 2*Math.PI/members.length;
    const cost = a => angles.reduce((s,p,j)=>s-Math.cos(p.angle-a-j*step),0);
    const first = angles.map((_,i)=>start+i*step).sort((a,b)=>cost(a)-cost(b))[0];
    angles.forEach(({i},j)=>{
      const [u,v] = points[i];
      let best;
      for (const radius of [ring,ring+48,ring+96,ring+144]) {
        for (let k=0;k<16;k++) {
          const a = first+j*step+Math.ceil(k/2)*(k%2?1:-1)*Math.PI/8;
          const x = clamp(ox+radius*Math.cos(a),23,width-23);
          const y = clamp(oy+radius*Math.sin(a),24,height-25);
          if (controls(x,y)) continue;
          const gap = result.reduce((d,g)=>Math.min(d,Math.hypot(x-g.x,y-g.y)),Infinity);
          if (!best || gap>best.gap) best = {x,y,gap};
          if (gap>=PIN_GAP+6) break;
        }
        if (best && best.gap>=PIN_GAP+6) break;
      }
      result.push({...best, members:[members[i]], origin:[u,v]});
    });
  }
  if (!result.some(p=>p.origin)) return result;
  const boxes = result.map(({x,y})=>[x-23,y-23,x+23,y+23]);
  boxes.push([width-181,height-60,width,height],[0,height-43,94,height]);
  // Reserve the full leader and leave 8px outside the dot, plus 1px for rounding.
  const pad = DOT_RADIUS+8+1;
  for (const {x,y,origin} of result) {
    if (!origin) continue;
    const [u,v] = origin;
    boxes.push([Math.min(x-2,u-pad), Math.min(y-2,v-pad),
                Math.max(x+2,u+pad), Math.max(y+2,v+pad)]);
  }
  for (const pin of result) {
    const {x,y,origin}=pin;
    if (!origin && pin.members[0]!==selected) continue;
    const mid=clamp(x,95,width-95);
    const above=[mid,y-56], below=[mid,y+26];
    const left=[x-120,y-14], right=[x+120,y-14];
    const vertical=y<(origin?.[1] ?? height/2) ? [above,below] : [below,above];
    const horizontal=x<(origin?.[0] ?? width/2) ? [left,right] : [right,left];
    const farther = [[mid,y-72],[mid,y+42],[mid,y-88],[mid,y+58]];
    for (const [cx,top] of [...vertical,...horizontal,...farther]) {
      if (cx<94 || cx+94>width || top<0 || top+28>height) continue;
      if (boxes.some(([l,t,r,b])=>cx+94>l && cx-94<r && top+28>t && top<b)) continue;
      pin.label=[cx,top];
      boxes.push([cx-94,top,cx+94,top+28]);
      break;
    }
  }
  return result;
}

function drawLeaders(ctx, groups) {
  ctx.save();
  ctx.strokeStyle='#e4b1ff';
  ctx.fillStyle='#fff';
  ctx.lineWidth=2;
  for (const {x,y,origin} of groups) {
    if (!origin) continue;
    const [u,v]=origin;
    ctx.beginPath();
    ctx.moveTo(u,v);
    ctx.lineTo(x,y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(u,v,DOT_RADIUS,0,2*Math.PI);
    ctx.fill();
  }
  ctx.restore();
}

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
    <div class="city-key" hidden><span>町丁・字の境界</span><span class="rail">鉄道・駅</span><span class="water">水域</span></div>
    <details><summary>地図データ・出典</summary>
    <p>町丁・字の境界と水域は、総務省統計局「令和２年国勢調査 小地域境界データ」（<a href="https://www.e-stat.go.jp/">e-Stat</a>、<a href="https://github.com/geolonia/e-stat-boundary-2020">Geolonia</a>）を抽出・簡略化して作成。</p>
    <p>鉄道・駅は、国土交通省「国土数値情報（鉄道データ）」の路線（<a href="https://github.com/takumi-dev/jp-rail-map/blob/main/NOTICE.md">2025 · takumi-dev</a>）と駅（<a href="https://github.com/antfu/mlit-json">2024 · antfu</a>）を加工して作成。 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
    </details>
    <small><a href="https://www.gsi.go.jp/kankyochiri/gm_jpn.html">地球地図日本（国土地理院）</a> · <a href="https://github.com/dataofjapan/land">dataofjapan/land</a> · <a href="https://www.naturalearthdata.com/">Natural Earth</a> ｜ 加工して作成</small>`;
  if (more) root.append(more);
  const get = s => root.querySelector(s);
  const legend = get('.city-key');
  const terrain = get('.terrain'), canvas = get('canvas'), ctx = canvas.getContext('2d');
  const pins = get('.pins'), year = get('.atlas-top select'), picker = get('.place-info select');
  const buttons = get('.zoom').children;
  for (const y of years) year.add(new Option(y, y));
  // Only explicit pin activation counts. Initial selection and map movement do not.
  let previewPin = null;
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
    scale = Math.max(1, Math.min((width-90)/Math.max(dx,.001), (height-110)/Math.max(dy,.001), items.length > 1 ? 22000 : CITY_SCALE));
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
    if (!width || !height || !terrain.clientWidth) return;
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
    const layers = cityLayers(cx,cy,scale,width,height,draw);
    legend.hidden = !layers.length;
    const onScreen = place => {
      const [x,y] = screen(place.lon,place.lat);
      return x>=0 && x<=width && y>=0 && y<=height;
    };
    if (selected && !onScreen(selected)) {
      const visible = shown.find(onScreen);
      if (visible) return choose(visible);
    }
    let groups = [];
    for (const place of scale<CITY_SCALE && selected && shown.includes(selected) ? [selected,...shown.filter(p=>p!==selected)] : shown) {
      const [x,y] = screen(place.lon,place.lat);
      if (x<0 || x>width || y<0 || y>height) continue;
      const group = groups.find(g => Math.hypot(g.x-x,g.y-y)<PIN_GAP);
      if (group) group.members.push(place);
      else groups.push({x,y,members:[place]});
    }
    if (scale>=CITY_SCALE) groups = spreadPins(groups, screen, width, height, selected);
    if (layers.length) drawCity(ctx,layers,groups,selected,cx,cy,scale,width,height);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#e2dfee';
    ctx.strokeStyle = '#161527';
    ctx.lineWidth = 3;
    const labels = [];
    for (const [lon,lat,name] of layers.length && scale>2400 ? [] : cities) {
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
    const hasSpread = groups.some(g=>g.origin);
    drawLeaders(ctx,groups);
    const focusedPin = pins.contains(document.activeElement) && document.activeElement.dataset.place;
    pins.replaceChildren();
    for (const {x,y,members,origin,label:caption} of groups) {
      if (x<0 || x>width || y<0 || y>height) continue;
      const button = document.createElement('button');
      const first = members[0];
      button.className = members.includes(selected) ? 'current' : '';
      button.style.left = x+'px';
      button.style.top = y+'px';
      button.title = members.map(p => p.name).join(' / ');
      button.dataset.place = first.id;
      if (members.length===1 && previewPin===first) {
        button.title += ' · '+get('.place-card a').textContent;
      }
      button.setAttribute('aria-label',button.title);
      if (members.length>1) button.textContent = members.length;
      else button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${({shrine:torii, music, coffee})[first.icon] || camera}</svg>`;
      button.onclick = () => {
        if (members.length===1) {
          if (previewPin===first) {
            get('.place-card a').click();
            return;
          }
          choose(first,scale<4500);
          previewPin = first;
        } else {
          const old = scale;
          fit(members);
          if (scale > old) choose(first);
          else {
            scale = old;
            choose(members[(members.indexOf(selected)+1)%members.length]);
          }
        }
      };
      pins.append(button);
      if (focusedPin===first.id) button.focus({preventScroll:true});
      if (origin) button.dataset.spread = '';
      if (caption || (!hasSpread && members[0] === selected && scale > 300)) {
        const label = document.createElement('span');
        label.textContent = first.name;
        label.style.left = (caption ? caption[0] : Math.max(94,Math.min(width-94,x)))+'px';
        label.style.top = (caption ? caption[1] : y > 60 ? y-54 : y+24)+'px';
        pins.append(label);
      }
    }
  }
  function choose(p, center=false) {
    previewPin = null;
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
    if (!copy.querySelector('a')) {
      const top = document.createElement('a');
      top.href = '#top';
      top.textContent = '記事の先頭へ ↑';
      top.onclick = () => expand(false);
      copy.append(top);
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
      scale = Math.min(30000, Math.max(CITY_SCALE, 50/Math.min(...distances)));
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
  buttons[2].onclick = () => { previewPin = null; fit(shown); };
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
