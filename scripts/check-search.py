"""Validate a production build against the public URL inventory. No browser or database required."""
import argparse
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import json
import re
from urllib.request import urlopen
import xml.etree.ElementTree as ET

SITE = 'https://centrifuge.com'
BUILD = Path('.next/server/app')
BASE = Path('data/search-baseline.json')

class Page(HTMLParser):
    def __init__(self, doc):
        super().__init__()
        self.meta = {}
        self.h1 = 0
        self.title = ''
        self.graphs = []
        self.in_title = False
        self.script = ''
        self.ld = False
        self.muted = False
        self.text = []
        self.issues = []
        self.links = []
        self.feed(doc)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta':
            self.meta[a.get('name', a.get('property'))] = a.get('content','')
        if tag == 'link' and a.get('rel')=='canonical':
            if 'canonical' in self.meta:
                self.issues.append('multiple canonicals')
            self.meta['canonical'] = a.get('href')
        if tag == 'a' and a.get('href','').startswith('/'):
            self.links.append(a['href'].split('#')[0].split('?')[0])
        if tag == 'h1':
            self.h1 += 1
        if tag == 'title':
            self.in_title = True
        if tag in ('script','style','template'):
            self.muted = True
        if tag=='script' and a.get('type')=='application/ld+json':
            self.ld = True
            self.script = ''

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.ld:
            self.script += data
        if not self.muted:
            self.text.append(data)

    def handle_endtag(self, tag):
        if tag=='title':
            self.in_title = False
        if tag in ('script','style','template'):
            self.muted = False
        if self.ld and tag=='script':
            self.ld = False
            try:
                j = json.loads(self.script)
                self.graphs.extend(j if isinstance(j,list) else j.get('@graph',[j]))
            except ValueError:
                self.issues.append('invalid JSON-LD')

    def check(self, path):
        types = Counter(g.get('@type') for g in self.graphs if isinstance(g,dict))
        if self.h1!=1:
            self.issues.append(f'{self.h1} H1s')
        if self.meta.get('canonical')!=SITE+path:
            self.issues.append('canonical mismatch')
        if not self.title.strip() or not self.meta.get('description','').strip():
            self.issues.append('missing metadata')
        if 'noindex' in self.meta.get('robots','').lower():
            self.issues.append('noindex')
        if not self.graphs:
            self.issues.append('no schema')
        if path!='/' and types['BreadcrumbList']!=1:
            self.issues.append(f"{types['BreadcrumbList']} breadcrumbs")
        if types['FAQPage']>1:
            self.issues.append('duplicate FAQPage')
        if path.startswith(('/brands/','/services/','/industries/')) and path.count('/')>2 and not types['Service']:
            self.issues.append('no Service')
        text = ' '.join(' '.join(self.text).split()).casefold()
        for g in self.graphs:
            if g.get('@type')=='FAQPage':
                for qa in g['mainEntity']:
                    for key in [qa['name'],qa['acceptedAnswer']['text']]:
                        if ' '.join(key.split()).casefold() not in text:
                            self.issues.append('FAQ differs from HTML')
                            break
            if g.get('@type')=='Service' and g.get('description'):
                if ' '.join(g['description'].split()).casefold() not in text:
                    self.issues.append('service description missing from HTML')
        return dict(title=self.title,description=self.meta.get('description',''),types=sorted(types),
                    issues=sorted(set(self.issues)),links=self.links)

def main():
    args=argparse.ArgumentParser()
    args.add_argument('--public-cache',type=Path,help='Local directory with numbered public HTML snapshots in baseline order')
    args.add_argument('--report',type=Path)
    args.add_argument('--port',type=int,help='Test the running production preview, including request-time pages')
    opts=args.parse_args()
    baseline=json.loads(BASE.read_text())
    if opts.port:
        origin = 'http://127.0.0.1:' + str(opts.port)
        sitemap = [t.text.removeprefix(SITE) for t in ET.fromstring(urlopen(origin+'/sitemap.xml',timeout=15).read()).iterfind('.//{*}loc')]
    elif opts.public_cache:
        sitemap = baseline
    else:
        sitemap = [t.text.removeprefix(SITE) for t in ET.parse(BUILD/'sitemap.xml.body').iterfind('.//{*}loc')]
    issues=[]
    records={}
    if len(set(sitemap))!=len(sitemap):
        issues.append(('sitemap','repeated URLs'))
    for path in sorted(set(baseline)-set(sitemap)):
        issues.append((path,'URL missing in sitemap'))
    for i,path in enumerate(sitemap):
        if opts.port:
            if not re.fullmatch(r'/[a-z0-9/-]*',path):
                raise ValueError('Unexpected URL '+path)
            try:
                with urlopen(origin+path,timeout=20) as response:
                    if response.status!=200 or response.geturl()!=origin+path:
                        issues.append((path,'redirect or non-200'))
                    doc=response.read().decode('utf8')
            except OSError as err:
                issues.append((path,str(err)))
                continue
        else:
            if opts.public_cache:
                page=opts.public_cache/f'{i}.html'
            elif path.startswith('/lp/'):
                page=Path('public')/path.strip('/')/'index.html'
            else:
                page=BUILD/((path.strip('/') or 'index')+'.html')
            if not page.is_file():
                issues.append((path,'missing HTML'))
                continue
            doc=page.read_text()
        record=Page(doc).check(path)
        records[path]=record
        issues.extend((path,w) for w in record['issues'])
    linked = {href for item in records.values() for href in item['links']}
    for path in sorted(set(sitemap)-linked):
        issues.append((path,'no internal links'))
    for path in sorted(linked-set(sitemap)):
        if path.endswith('/') and path not in ('/admin/',):
            issues.append((path,'link outside sitemap'))
    for key in ['title','description']:
        duplicates=Counter(r[key] for r in records.values())
        for path,r in records.items():
            if duplicates[r[key]]>1:
                issues.append((path,'duplicate '+key))
    print('Baseline URLs',len(baseline),'Sitemap URLs',len(sitemap),'HTML files checked',len(records))
    print('Issues',dict(Counter(t for _,t in issues)))
    if opts.report:
        opts.report.write_text(json.dumps(dict(records=records,issues=issues),indent=2))
    if issues:
        for path,reason in issues[:15]:
            print(reason,path)
        raise SystemExit(1)
if __name__=='__main__':
    main()
