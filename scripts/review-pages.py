"""Crawl the public sitemap and write a page-level search report. No submissions or analytics."""
import argparse, csv, json, re, runpy, subprocess, time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html import unescape
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

checks = runpy.run_path(str(Path(__file__).with_name('check-search.py')))
Page = checks['Page']
SITE = checks['SITE']
base = json.loads(Path('data/search-baseline.json').read_text())
brands = {b['slug']: b['name'] for b in json.loads(Path('data/oem-brands.json').read_text())['brands']}

def tidy(s):
    return ' '.join(s.split())

class Review(Page):
    def __init__(self, doc):
        self.in_main = self.in_heading = False
        self.main = []
        self.incoming = set()
        self.heading = []
        self.images = 0
        self.alt = 0
        self.h2 = 0
        self.models = []
        self.answers = 0
        self.quality = []
        super().__init__(doc)

    def handle_starttag(self, tag, attrs):
        super().handle_starttag(tag, attrs)
        a = dict(attrs)
        if tag == 'main': self.in_main = True
        if tag == 'h1': self.in_heading = True
        if tag == 'h2': self.h2 += 1
        if tag == 'img':
            self.images += 1
            if 'alt' not in a: self.alt += 1
        if 'cw-answer' in a.get('class', '').split(): self.answers += 1
        if tag == 'a' and self.in_main:
            href = a.get('href') or ''
            if href.startswith('/'): self.incoming.add(urlsplit(href).path)
        if 'data-family' in a: self.models.append(a['data-family'])

    def handle_data(self, data):
        super().handle_data(data)
        if not self.muted:
            if self.in_main: self.main.append(data)
            if self.in_heading: self.heading.append(data)

    def handle_endtag(self, tag):
        super().handle_endtag(tag)
        if tag == 'h1': self.in_heading = False
        if tag == 'main': self.in_main = False

def download(path):
    if not re.fullmatch('/[a-z0-9/-]*', path): raise ValueError('Invalid sitemap URL')
    url = args.origin + path
    for attempt in range(3):
        result = subprocess.run(['curl','-sS','--compressed','--max-time','30','-D','-','-w','\n%{http_code}',url],capture_output=True)
        headers, _, body = result.stdout.partition(b'\r\n\r\n')
        if headers.endswith(b'Connection established'): headers, _, body = body.partition(b'\r\n\r\n')
        doc, _, code = body.rpartition(b'\n')
        if code == b'200': break
        time.sleep(attempt + 1)
    return path, code.decode(), headers.decode('latin1'), doc.decode('utf-8', errors='replace')

def evaluate(data):
    path, code, headers, doc = data
    p = Review(doc)
    summary = p.check(path)
    bad = summary['issues']
    if code != '200': bad.append('HTTP '+code)
    if re.search('(?im)^x-robots-tag:.*noindex',headers): bad.append('blocked by header')
    desc = summary['description']
    title = tidy(p.title)
    heading = tidy(' '.join(p.heading))
    if title.lower().endswith(' | centrifuge'): bad.append('incomplete site name')
    if len(title)>60: bad.append('title length')
    if len(desc)>155: bad.append('description length')
    if desc and desc[-1] not in '.?!…': bad.append('unfinished description')
    if 'TODO(' in ' '.join(p.main): bad.append('visible editorial note')
    if p.alt: bad.append('missing image alt attribute')
    name = brands.get(path.split('/')[2]) if path.startswith('/brands/') else ''
    if name:
        if name.casefold() not in title.casefold(): bad.append('OEM title')
        if name.casefold() not in heading.casefold(): bad.append('OEM H1')
        if not p.models: bad.append('missing equipment details')
    if p.meta.get('og:url',SITE+path)!=SITE+path: bad.append('share URL')
    if not path.startswith('/lp/') and not p.meta.get('og:image'): bad.append('missing share image')
    # Measure the visible response, not the question, navigation or structured data.
    box = re.search(r'<div class="cw-answer [^"]*">.*?</p>\s*<p[^>]*>(.*?)</p>',doc,re.S)
    answer = unescape(re.sub('<[^>]+>', '', box[1])) if box else ''
    if name:
        service = next((g for g in p.graphs if g.get('@type')=='Service'), {})
        answer = service.get('description','')
        if not title.startswith(name): bad.append('OEM name not first')
        guide = next((g for g in p.graphs if g.get('@type')=='WebPage'), {})
        if len(guide.get('mentions',[])) != len(p.models): bad.append('model coverage mismatch')
        if guide.get('about',{}).get('name')!=name: bad.append('brand schema mismatch')
    answer_words = len(answer.split())
    if re.fullmatch(r'/(brands|services|industries|resources/how-it-works)/[a-z0-9-]+/',path) and not 40<=answer_words<=60:
        bad.append('direct answer outside 40 to 60 words')
    faq = sum(len(g.get('mainEntity',[])) for g in p.graphs if g.get('@type')=='FAQPage')
    return dict(URL=SITE+path,HTTP=code,OEM=name or '',Title=title,H1=heading,Description=desc,
                Canonical=p.meta.get('canonical',''),Schema=' / '.join(summary['types']),
                Equipment=', '.join(p.models),AnswerWords=answer_words or '',Questions=faq,Images=p.images,
                Words=len(tidy(' '.join(p.main)).split()),InternalPages=0,
                Issues=bad,MainLinks=p.incoming,AllLinks=set(p.links))

if __name__ == '__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('origin',choices=[SITE,'http://127.0.0.1:8876'])
    cli.add_argument('report')
    cli.add_argument('--expected',type=int)
    args=cli.parse_args()
    xml = subprocess.check_output(['curl','-fsS','--retry','2',args.origin+'/sitemap.xml'])
    paths = [n.text.removeprefix(SITE) for n in ElementTree.fromstring(xml).iterfind('.//{*}loc')]
    if len(paths)!=len(set(paths)) or set(base)-set(paths): raise ValueError('Missing or duplicate public URLs')
    if args.expected and len(paths)!=args.expected: raise ValueError(f'Expected {args.expected} URLs, got {len(paths)}')
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows=[evaluate(data) for data in pool.map(download, paths)]
    main=Counter(link for row in rows for link in row.pop('MainLinks'))
    all_links=Counter(link for row in rows for link in row.pop('AllLinks'))
    for row, path in zip(rows,paths):
        row['InternalPages']=main[path]
        if not all_links[path]: row['Issues'].append('no incoming link')
        if row['OEM'] and not main[path]: row['Issues'].append('missing contextual links')
    for k in ['Title','Description','H1']:
        count=Counter(row[k] for row in rows)
        for row in rows:
            if count[row[k]]>1: row['Issues'].append('duplicate '+k)
    issues=Counter(i for r in rows for i in r['Issues'])
    print('Pages',len(rows),'OEMs',sum(bool(r['OEM']) for r in rows),'issues',dict(issues))
    with open(args.report,'w',encoding='utf-8-sig',newline='') as f:
        output=csv.DictWriter(f,fieldnames=rows[0].keys())
        output.writeheader()
        for row in rows:
            row['Issues']=' / '.join(row['Issues'])
            output.writerow(row)
    if issues: raise SystemExit(1)
