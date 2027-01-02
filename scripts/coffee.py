"""Publish only approved entries from Notion コーヒー → 飲んだ感想.
Add a record here and translations to english-copy.tsv, then run build-english.py.
The first sentence doubles as the list excerpt. Never infer map points from origin.
"""
from datetime import date
from html import escape
import re

RECORDS = [
    dict(slug="lintong", name="インドネシア・リントン", day="2026-12-30",
         origin="インドネシア", roast="深煎り", cafe="山口県・TAKADA COFFEE",
         photo="sipinsur.jpg", alt="シピンスルから望むトバ湖", author="Eunike25",
         source="https://commons.wikimedia.org/wiki/File:Pemandangan_Danau_Toba_dari_Geosite_Sipinsur.jpg",
         license="by",
         note="苦味がすっきりしている。パッときてすぐ引く感じ。最初の苦味もそれほど強く感じない。"),
    dict(slug="mandheling-french", name="マンデリンフレンチ", purchase="カルディで粉を購入",
         origin="インドネシア", photo="lake-toba.jpg", alt="スマトラ島のトバ湖",
         author="Jan Kranendonk", source="https://commons.wikimedia.org/wiki/File:Toba_lake.jpg",
         note="苦味が好み。仕事中や目を覚ましたいときに合う。"),
    dict(slug="kilimanjaro", name="キリマンジャロ", purchase="カルディで粉を購入",
         origin="タンザニア", photo="kilimanjaro.jpg", alt="モシから望むキリマンジャロ山",
         author="Ganeshpednekar", source="https://commons.wikimedia.org/wiki/File:Mount_Kilimanjaro_from_Moshi.jpg",
         note="マンデリンフレンチより軽く、朝にちょうどよい。"),
]


def render(root, index):
    pages = {}
    rows = []
    header = index.split('    <div class="view-bar">')[0]
    for record in RECORDS:
        item = {k: escape(v) for k, v in record.items()}
        slug = 'coffee-' + item['slug']
        path = root / 'journal' / slug / 'index.html'
        if path in pages or not re.fullmatch('coffee-[a-z0-9-]+', slug):
            raise ValueError(slug)
        name = item['name']
        meta = 'コーヒー'
        if 'day' in item:
            day = date.fromisoformat(item['day'])
            meta += f' <span aria-hidden="true">·</span> <time datetime="{day}">{day:%Y.%m.%d}</time>'
        photo = '/images/journal/' + item.get('photo', 'coffee.svg')
        alt = item.get('alt', '')
        badge = '' if 'photo' in item else '<small>イメージ</small>'
        credit = ''
        if 'source' in item:
            badge = '<small>生産国の風景</small>'
            license_id = item.get('license', 'by-sa')
            credit = (f'<p class="coffee-credit">{alt} · '
                      f'<a href="{item["source"]}">{item["author"]} / Wikimedia Commons</a> · '
                      f'<a href="https://creativecommons.org/licenses/{license_id}/4.0/">CC {license_id.upper()} 4.0</a>'
                      '（表示用にトリミング）</p>')
        rows.append(f"""      <li data-category="coffee">
        <a class="journal-row" data-visit-status="none" href="/journal/{slug}/">
          <span class="coffee-image"><img src="{photo}" alt="" loading="lazy">{badge}</span>
          <span class="journal-row-copy">
            <span class="journal-meta">{meta}</span>
            <strong>{name}</strong>
            <span class="coffee-summary">{item['note'].split('。')[0]}。</span>
          </span>
          <span class="journal-chevron" aria-hidden="true">›</span>
        </a>
      </li>""")
        fields = [('origin', '産地'), ('roast', '焙煎度'), ('cafe', '飲んだ場所'), ('purchase', '購入先')]
        facts = ''.join(f'<div><dt>{label}</dt><dd>{item[key]}</dd></div>'
                        for key, label in fields if key in item)
        details = f'<dl class="coffee-facts">{facts}</dl>' if facts else ''
        pages[path] = header.replace('<title>趣味と旅の記録', '<title>' + name) + f"""    <article class="journal-article">
      <a class="journal-back" href="/journal/#coffee">← 記録一覧へ</a>
      <h1>{name}</h1>
      <p class="journal-date">{meta}</p>
      <div class="coffee-image"><img src="{photo}" alt="{alt}">{badge}</div>{credit}
      {details}
      <section class="coffee-note">
        <h2>飲んだ感想</h2>
        <p>{item['note']}</p>
      </section>
    </article>
  </main>
</body>
</html>
"""
    # Keep undated entries out of the chronological feed on the home page.
    index = re.sub(r'      <li data-category="coffee">.*?</li>\n', '', index, flags=re.S)
    for row in rows:
        day = re.search(r'datetime="([^"]+)"', row)
        pos = index.index('    </ul>', index.index('<ul class="journal-list">'))
        if day:
            for entry in re.finditer(r'      <li data-category=.*?</li>', index, re.S):
                other = re.search(r'datetime="([^"]+)"', entry[0])
                if not other or day[1] > other[1]:
                    pos = entry.start()
                    break
        index = index[:pos] + row + '\n' + index[pos:]
    pages[root / 'journal/index.html'] = index
    return pages
