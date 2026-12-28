"""Build flat HTML pages for opening from disk, without a web server."""
from pathlib import Path
import re,shutil,subprocess,tempfile,sys
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import html
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1] if len(sys.argv)>1 else 'Ren-V16.zip').resolve()
def repl(m):
    quote=m[1];slug=m[2].strip('/').replace('/','-') or 'index'
    return quote+slug+'.html'+(m[3] or '')+quote
with tempfile.TemporaryDirectory() as temp:
    tmp=Path(temp)
    for name in ['index.html','package.json','package-lock.json','vite.config.js','postcss.config.js']:
        shutil.copy(root/name,tmp/name)
    for name in ['scripts','public','src']:
        shutil.copytree(root/name,tmp/name)
    (tmp/'node_modules').symlink_to((root/'node_modules').resolve(),target_is_directory=True)
    for p in [*(tmp/'src').rglob('*.jsx'),tmp/'src/language.js']:
        s=p.read_text()
        s=re.sub(r"""(["'])(/(?:en/)?(?:(?:actorcore|content-store|xr|1111|bus-plus|workflow)/)?)([?#][^'"]*)?\1""",repl,s)
        s=re.sub(r"""(["'])/(images|media)/""",r'\1\2/',s)
        p.write_text(s)
    p=tmp/'src/pages.js'
    p.write_text(p.read_text()+"""
for(const page of Object.values(pages)) page.path=(page.path.slice(1,-1).replaceAll('/','-')||'index')+'.html'
""")
    p=tmp/'scripts/prerender.mjs'
    s=p.read_text().replace("const directory=path.join('dist', route)","const directory='dist'").replace("path.join(directory,'index.html')","path.join(directory,route)")
    s=s.replace('const page=index.replace',"""const page=index.replace('type="module" crossorigin','defer').replace('rel="stylesheet" crossorigin','rel="stylesheet"').replaceAll('href="/','href="').replaceAll('src="/','src="').replace""")
    p.write_text(s)
    subprocess.run(['npm','run','build'],cwd=tmp,check=True)
    dist=tmp/'dist'
    pages={p.name:html.fromstring(p.read_text()) for p in dist.glob('*.html')}
    assert len(pages)==14
    count=0
    for file,page in pages.items():
        for href in page.xpath('//@src|//@href|//@poster'):
            url=urlsplit(href)
            if url.scheme:continue
            assert not url.netloc and not url.path.startswith('/'),(file,href)
            target=url.path or file
            assert (dist/target).is_file(),(file,href)
            if url.fragment:assert url.fragment in pages[target].xpath('//@id'),(file,href)
            if target in pages:count+=1
    with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=6) as archive:
        for p in sorted(dist.rglob('*')):
            if p.is_file():archive.write(p,'Ren-V16/'+p.relative_to(dist).as_posix())
    print('Verified',len(pages),'pages with',count,'local links.',out.name)
