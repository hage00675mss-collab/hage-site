"""Generate the English static pages. Run with --check to verify the checked-in output."""
import argparse
from pathlib import Path
import re
import journal_map
import coffee

ROOT = Path(__file__).resolve().parents[1]
DICTIONARY = Path(__file__).with_name("english-copy.tsv")
JAPANESE = re.compile(r"[\u3041-\u30ff\u3400-\u9fff]")
ROUTE = re.compile(r'href="(/(?:journal(?:/[a-z0-9-]+)?/?|dj-history/?|(?=[#"])))(?=[#"])')
HOME_JOURNAL = re.compile(r'(?<=<!-- Latest journal entries -->\n)[\s\S]*?(?=        <!-- End latest journal entries -->)')
JOURNAL_ROW = re.compile(r'        <a class="journal-row"[\s\S]*?        </a>')
VISIT_DATE = re.compile(r'<time datetime="(\d{4}-\d{2}-\d{2})">')
SWITCH = re.compile(r'^ *<a class="language-switch".*?</a>\n', re.M)


def translations():
    entries = {}
    for line in DICTIONARY.read_text().splitlines():
        original, english = line.split("\t", 1)
        if original in entries:
            raise ValueError(f"Duplicate translation: {original}")
        entries[original] = english
    pattern = re.compile("|".join(re.escape(key) for key in sorted(entries, key=len, reverse=True)))
    return lambda body: pattern.sub(lambda match: entries[match[0]], body)


def switch(code, url):
    label = "Switch to English" if code == "en" else "日本語に切り替え"
    name = "EN" if code == "en" else "日本語"
    return f'<a class="language-switch" href="{url}" lang="{code}" hreflang="{code}" aria-label="{label}">{name}</a>'


def generate(root, check):
    translate = translations()
    pages = sorted(path for path in root.rglob("index.html")
                   if not any(part.startswith(".") for part in path.relative_to(root).parts)
                   and path.relative_to(root).parts[0] != "en")
    generated = coffee.render(root, (root / "journal/index.html").read_text())
    pages = sorted(set(pages) | generated.keys())
    routes = {"/" + path.relative_to(root).as_posix().removesuffix("index.html") for path in pages}
    journal_rows = JOURNAL_ROW.findall(generated[root / "journal/index.html"])
    dated_rows = []
    for row in journal_rows:
        if 'data-visit-status="planned"' in row.partition(">")[0]:
            continue
        date = VISIT_DATE.search(row)
        if date:
            dated_rows.append((date[1], row))
    dated_rows.sort(key=lambda entry: entry[0], reverse=True)
    latest_journal = "\n".join(f'        <li>\n{row}\n        </li>' for _, row in dated_rows[:3]) + "\n"
    expected = {}
    missing = False

    def relink(match):
        route = match[1].rstrip("/") + "/"
        if route not in routes:
            raise ValueError(f"Missing page for {route}")
        return f'href="/en{route}'

    for path in pages:
        relative = path.relative_to(root)
        route = "/" + relative.as_posix().removesuffix("index.html")
        source = SWITCH.sub("", generated[path] if path in generated else path.read_text())
        if relative == Path("index.html"):
            source, updated = HOME_JOURNAL.subn(lambda _: latest_journal, source)
            if updated != 1:
                raise ValueError("Missing or duplicate latest journal entry markers")
        translated = re.sub(r"<!--.*?-->|/\*.*?\*/|^\s*//[^\n]*", "", source, flags=re.S | re.M)
        translated = re.sub(r"(<h3>[^\n]+)<small>[^<]+</small>(</h3>)", r"\1\2", translated)
        translated = translate(translated).replace('lang="ja"', 'lang="en"', 1)
        translated = ROUTE.sub(relink, translated)
        translated = translated.replace('href="../"', 'href="/en/"')
        translated = translated.replace('src="../dj-events.js"', 'src="/en/dj-events.js"')
        translated = translated.replace('src="dj-events.js"', 'src="/en/dj-events.js"')
        translated = translated.replace('/journal/map-loader.js"', '/en/journal/map-loader.js"')
        translated = translated.replace('/journal/journal-gallery.js"', '/en/journal/journal-gallery.js"')
        translated = translated.replace('src="images/', 'src="/images/').replace("'images/", "'/images/")
        translated = translated.replace('${event.image}', '/${event.image}')
        translated = translated.replace('escapeEventHtml(event.setlistImage)', 'escapeEventHtml("/" + event.setlistImage)')
        for line in translated.splitlines():
            if JAPANESE.search(line):
                print(f"{relative}: {line.strip()}")
        if JAPANESE.search(translated):
            missing = True
        if "</header>" not in source:
            raise ValueError(f"Missing header for the language switch: {relative}")
        source = re.sub(r"^( +)</header>", lambda m: f'{m[1]}  {switch("en", "/en" + route)}\n{m[0]}', source, count=1, flags=re.M)
        translated = re.sub(r"^( +)</header>", lambda m: f'{m[1]}  {switch("ja", route)}\n{m[0]}', translated, count=1, flags=re.M)
        expected[path] = source
        expected[root / "en" / relative] = translated

    journal_map.build(root, expected, journal_rows, translate)
    for relative in ("dj-events.js", "journal/journal-gallery.js", "journal/map.js", "journal/map-loader.js"):
        source = (root / relative).read_text()
        source = re.sub(r"/\*.*?\*/|^\s*//[^\n]*", "", source, flags=re.S | re.M)
        translated = translate(source)
        for line in translated.splitlines():
            if JAPANESE.search(line):
                print(f"{relative}: {line.strip()}")
        if JAPANESE.search(translated):
            missing = True
        expected[root / "en" / relative] = translated

    if missing:
        return 1

    stale = False
    for path, content in expected.items():
        if check:
            if not path.exists() or path.read_text() != content:
                print(f"Regenerate {path.relative_to(root)}")
                stale = True
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content)
    return int(stale)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    raise SystemExit(generate(ROOT, parser.parse_args().check))
