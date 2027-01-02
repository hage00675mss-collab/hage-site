"""Build a public, language-specific index from the Journal rows and visit dates."""
from datetime import date
import html
import json
import re


def build(root, expected, rows, translate):
    places = json.loads((root / 'journal/places.json').read_text())
    articles = {}
    for row in rows:
        if 'data-visit-status="planned"' in row or 'data-visit-status="none"' in row:
            continue
        slug = re.search(r'href="/journal/([a-z0-9-]+)/"', row)[1]
        page = expected[root / 'journal' / slug / 'index.html']
        if 'class="atlas"' not in page:
            raise ValueError(f'Missing article map: {slug}')
        dates = re.search(r'class="journal-date">(.*?)</p>', page, re.S)[1]
        articles[slug] = dict(title=re.search(r'<strong>(.*?)</strong>', row)[1],
                              dates=re.findall(r'datetime="([0-9-]+)"', dates),
                              photo=re.search(r'<img src="([^"]+)"', row)[1])
    covered = set()
    ids = set()
    for p in places:
        key = p['id']
        if key in ids or not (-85 <= p['lat'] <= 85 and -180 <= p['lon'] <= 180):
            raise ValueError(f'Invalid map point: {key}')
        ids.add(key)
        visits = p.pop('also', {})
        if key in articles:
            visits = {key: articles[key]['dates'], **visits}
        for slug, dates in visits.items():
            bounds = articles[slug]['dates']
            if not dates or any(not min(bounds) <= date.fromisoformat(d).isoformat() <= max(bounds) for d in dates):
                raise ValueError(f'Check dates for {key}: {slug}')
            covered.add(slug)
        first = next(iter(visits))
        p['visits'] = visits
        p.setdefault('name', articles[first]['title'])
        p['photo'] = (f"/images/journal/{first}/photo-{p['photo']}.webp"
                      if 'photo' in p else articles[first]['photo'])
        if (root / 'images').exists() and not (root / p['photo'].lstrip('/')).is_file():
            raise ValueError(f"Missing map photo: {p['photo']}")
    if articles.keys() - covered:
        raise ValueError(f'Missing map entries: {articles.keys() - covered}')
    for base, localize in [(root, str), (root / 'en', translate)]:
        data = [dict(p, name=html.unescape(localize(p['name']))) for p in places]
        titles = {k: html.unescape(localize(v['title'])) for k, v in articles.items()}
        content = json.dumps(dict(places=data, titles=titles), ensure_ascii=False, indent=2)
        if base != root and re.search(r'[ぁ-ヿ一-鿿]', content):
            raise ValueError('Missing English map translation')
        expected[base / 'journal/visits.json'] = content + '\n'
