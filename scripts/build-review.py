"""Package the offline Vite preview with a self-contained Chinese reading view."""
from pathlib import Path
from urllib.parse import urlsplit
import json, re, base64, sys
from lxml import html as h, etree

ROOT = Path(__file__).resolve().parent.parent
DEFAULT = ROOT / 'preview.html'
INPUT = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT
OUTPUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'review.html'
source = INPUT.read_text(encoding='utf8')
packed = source.split('const data=',1)[1].split('\nconst one=q',1)[0]
data = json.loads(packed)
images = data['images']
def parse_document(text):
    return h.fromstring(text, parser=h.HTMLParser(huge_tree=True))
roots = {path:parse_document(doc) for path,doc in data['pages'].items()}
names = {path:'read-'+html.xpath('//*[@data-page]/@data-page')[0] for path,html in roots.items() if not path.startswith('/en/')}
assert len(names)==15 and len(roots)==30 and names['/']=='read-home'
assert all('/en'+p in roots for p in names)
paths = [p for p in roots['/'].xpath('//main//article//a[starts-with(@href,"/")]/@href') if p in names and p not in ('/','/workflow/') and not p.startswith('/notes/')]
paths = list(dict.fromkeys(paths))
assert len(paths)==5,paths
paths.append('/notes/')
cards=roots['/notes/'].xpath('//main//a[contains(concat(" ",normalize-space(@class)," ")," wn-card ")]/@href')
assert len(cards)==7 and len(set(cards))==7, cards
paths.extend(cards)
field_paths=('/notes/interviews/', '/notes/schedule/')
paths.append('/workflow/')
assert set(paths)==set(names)-{'/'}, paths
labels = {'/notes/interviews/':'07　使用者訪談','/notes/schedule/':'08　專案排程','/notes/ai/':'AI 查證方法','/notes/':'全部工作筆記','/notes/wire-stunts/':'商品組合規劃','/notes/prd/':'需求撰寫與驗收','/actorcore/':'ActorCore','/content-store/':'Content Store','/xr/':'警政 XR','/1111/':'1111 求職 App','/bus-plus/':'Bus+ 團隊提案','/notes/summer/':'暑期產品策略','/notes/campaign/':'跨部門需求','/workflow/':'AI 協作'}
normalized = lambda t: re.sub(r'\s+','',t)
image_ids = {}
excerpts = []
sections = {}
def link(text, where):
    a=h.Element('a',href='#'+where)
    a.text=text
    return a

def strip(node):
    node.drop_tree()
def select(node, key):
    return node.xpath('.//*[contains(concat(" ", normalize-space(@class), " "), " '+key+' ")]')
def embed(node):
    path=node.get('src')
    assert path in images,path
    media={'.svg':'svg+xml','.gif':'gif','.png':'png','.webp':'webp','.jpg':'jpeg','.jpeg':'jpeg'}[Path(path).suffix.lower()]
    node.set('src','data:image/'+media+';base64,'+images[path])
    if path not in image_ids:
        image_ids[path]='asset-'+str(len(image_ids)+1)
        node.set('id',image_ids[path])
    node.set('loading','lazy')
    node.set('decoding','async')
    node.attrib.pop('fetchpriority',None)
    node.attrib.pop('srcset',None)

reader=h.Element('div',id='read-only')
top=h.Element('div',{'class':'index'})
stamp=h.Element('strong')
stamp.text='鄭人豪　／　完整作品集 V30'
top.append(stamp)
quick = ['/', '/1111/', '/notes/summer/', '/xr/', '/actorcore/', *field_paths, '/workflow/', '/notes/']
reading_order=quick+[p for p in paths if p not in quick]
assert len(reading_order)==len(names) and set(reading_order)==set(names)
labels['/']='作品集首頁'
for path in reading_order:
    top.append(link(labels[path], names[path]))
top.insert(2,link('文件範例', 'read-home-projects'))
reader.append(top)
hint=h.Element('p',{'class':'sample-note'})
hint.text='這裡是中文靜態閱讀版。下載後用 Chrome、Edge 或 Safari 開啟並允許 JavaScript，即可切換中英文、操作原型及試用排程工具。'
reader.append(hint)
# Share the review links with the interactive viewer. Avoid a second,
# potentially stale list of destinations in the non-JavaScript version.
wrapper=parse_document(source.split('<script>',1)[0])
changes=etree.SubElement(reader,'nav',{'class':'index','aria-label':'本次修改'})
etree.SubElement(changes,'strong').text='本次修改'
anchors=set()
for option in wrapper.xpath('//select[@id="changes"]/option[string-length(@value)>0]'):
    route=urlsplit(option.get('value'))
    for prefix in ('','/en'):
        page=roots[prefix+route.path]
        assert len(page.xpath('//main//*[@id=$id]',id=route.fragment))==1, (prefix,route)
    anchors.add((route.path,route.fragment))
    changes.append(link(option.text,route.fragment))
assert len(anchors)==10
def reader_id(path,fragment):
    return fragment if (path,fragment) in anchors else names[path]+'-'+fragment

for ordinal,path in enumerate(reading_order):
    doc=roots[path]
    id_=names[path]
    main=doc.xpath('//main')[0]
    for item in select(main,'portrait-sketch')+select(main,'preview-layer'): item.drop_tree()
    if path.startswith('/notes/'):
        for dialog in main.xpath('.//dialog'):strip(dialog)
        # Readers without JavaScript should still be able to compare both outcomes.
        for example in select(main,'wn-accept'):
            caption=example.xpath('./figcaption')[0]
            caption.clear()
            caption.text='01　1111 求職 App · 兩種操作對健檢目標的影響'
            for actions in select(example,'wn-actions'):
                before=actions.getprevious()
                before.text=before.text.rstrip('⋯…')+'「返回」。'
                strip(actions)
            etree.SubElement(example,'p').text='若按「選擇職缺」確認改選，視窗顯示和送出的職缺都會改為「專案經理」。'
    if path=='/notes/':
        for search in main.xpath('.//*[self::form or @role="search"][.//input[@type="search"]]'):
            if not select(search,'wn-card'):strip(search)
        for label in main.xpath('.//label[@for="notes-search"]'):
            strip(label)
    # Discard live controls before recording the text expected in the reading view.
    # Preserve the standalone report screenshots and the store's static gallery.
    for e in main.xpath('.//*[@id="offer-editor"]'):
        e.clear()
        e.set('id','offer-editor')
        e.set('class','sample-note')
        e.text='瀏覽器互動版可編輯活動圖片、文字與連結並預覽。New Release 和 Best Seller 由系統帶入，只能瀏覽及切換分類。'
    for e in main.xpath('.//*[@id="dual-view"]'):
        e.clear()
        e.set('id','dual-view')
        e.set('class','sample-note')
        e.text='以下兩張靜態圖以本版 3D 模型繪製。第一張是教官視角，第二張是學員查驗證件的視角。下載網頁後用支援 WebGL 的瀏覽器開啟，點「情境一」讓兩名角色一起反應，或點特定角色的動作單獨操作。'
        etree.SubElement(e,'img',src='/images/xr-v29-overview.png',alt='教官視角，雨夜街道演練')
        etree.SubElement(e,'img',src='/images/xr-v29-detail.png',alt='學員視角，民眾出示證件')
    # Keep the same native SVG for the review fallback as the interactive site.
    stills=[]
    for node in main.xpath('.//svg[@role="img"][.//lineargradient or .//defs]'):
        if path in ('/1111/','/') and node.xpath('.//*[@id="cover-bg" or @id="lead-bg"]'):
            host=node.getparent()
            node.set('style','display:block;width:100%;max-width:540px;height:auto;margin:auto;border-radius:14px')
            stills.append((host,node))
            host.remove(node)
    for e in select(main,'v9-preview'):
        if path=='/1111/': continue
        e.clear()
        etree.SubElement(e,'img',src=('/images/'+{'/actorcore/':'actor-tour.jpg','/xr/':'xr-tour.jpg','/bus-plus/':'buscover.jpg','/content-store/':'store-tour.jpg'}[path]),alt=labels[path])
        e.set('class','v9-lead-static')
    for kind in ('th9','ac-interactive','offer-now','offer-views','offer-tools','xr-interactive','bus-lab','bus-interactive'):
        for node in select(main,kind):
            if node.get('id'):
                node.addprevious(h.Element('span',id=node.get('id')))
            strip(node)
    for f in select(main,'offer-figure'):
        for cap in f.xpath('./figcaption'):
            cap.clear()
            cap.text='圖 03　當時的 Offer 活動頁，下方依序說明各區域的規劃考量。'
    for f in select(main,'bus-compare'):
        for cap in f.xpath('./figcaption'):
            cap.clear()
    if path=='/workflow/':
        # The offline reader has no React controls. Include every exercise as a
        # native disclosure, using the exact copy from the same React project.
        # Each interactive tab becomes a named subsection when scripts are off.
        tab_names=[b.text_content() for b in main.xpath('.//button[@role="tab"]')]
        panels=select(main,'pass-stage')
        assert tab_names==['需求規格','操作流程','互動原型'] and len(panels)==3
        for title,panel in zip(tab_names,panels):
            heading=h.Element('h3')
            heading.text=title
            panel.insert(0,heading)
            panel.attrib.pop('hidden',None)
        strip(select(main,'pass-stages')[0])
        workflow=(ROOT/'src/Workflow.jsx').read_text()
        for panel,start,stop,fields,total in [
            ('task-catalog','const topics=[','const groups=[',['我先確認','交給 AI','我的判斷'],8),
            ('revisions','const problems=[','const selected=',['發現的問題','我怎麼改','怎麼驗證'],5)]:
            chunk=workflow.split(start,1)[1].split(stop,1)[0]
            rows=re.findall(r"t\('([^']*)',",chunk)
            assert len(rows)==total*5,(panel,len(rows))
            area=select(main.get_element_by_id(panel),'lab-box')[0]
            assert [b.text_content() for b in area.xpath('.//button')]==rows[::5]
            area.clear()
            area.set('class','ai-reader')
            for ix in range(0,len(rows),5):
                card=etree.SubElement(area,'details')
                if ix==0:card.set('open','open')
                etree.SubElement(card,'summary').text=rows[ix]+'　'+rows[ix+1]
                for label,txt in zip(fields,rows[ix+2:ix+5]):
                    par=etree.SubElement(card,'p')
                    etree.SubElement(par,'strong').text=label
                    par[-1].tail=txt
    excerpts += [normalized(p.text_content()) for p in main.xpath('.//p[not(ancestor::*[@class="lab"])] | .//h1 | .//h2 | .//dd[not(ancestor::*[@class="lab"])]')]
    sections[id_]=len(main.xpath('.//section'))
    article=h.Element('article',id=id_)
    if path!='/':
        bar=h.Element('div',{'class':'index'})
        label=h.Element('strong')
        label.text=labels[path]
        bar.append(label)
        bar.append(link('回首頁 ↑','read-home'))
        article.append(bar)
    else:
        main.append(doc.xpath('//footer')[0])
    # The reader uses text, local links and photographs only.
    for element in main.xpath('.//*[@id]'):
        element.set('id',reader_id(path,element.get('id')))
    for a in main.xpath('.//a'):
        ref=urlsplit(a.get('href',''))
        if ref.scheme:
            assert ref.scheme in ('https','tel','mailto')
        else:
            route=ref.path or path
            if route not in names:
                a.drop_tag()
                continue
            target=names[route]
            if ref.fragment and ref.fragment!='top':
                # The tabs are buttons and disappear from the static reader.
                anchor=ref.fragment
                if route=='/' and (anchor.startswith('sample-doc-') or anchor in ('pass-invite','pass-short')):
                    anchor='pass-demo'
                target=reader_id(route,anchor)
            a.set('href','#'+target)
    for node in main.xpath('.//comment()'):
        node.drop_tree()
    for node in select(main,'pk-pop'):
        links=select(node,'pk-links')
        for i,tile in enumerate(select(main,'pk-tile')):
            if i<len(links):tile.append(links[i])
        strip(node)
    for node in select(main,'pk-hint'):
        node.text='選擇官方商品頁、影片或專文以查看完整內容。'
    for node in select(main,'pk-tile'):
        node.tag='div'
    for node in main.xpath('.//section//button[.//img] | .//h1/button'):
        node.drop_tag()
    for node in select(main,'lab')+select(main,'jp-lab'):
        note=h.Element('div',{'class':'sample-note'})
        note.set('id',node.get('id'))
        if 'jp-lab' in node.get('class',''):
            note.text='在瀏覽器開啟此檔案，可操作兩份履歷，透過關鍵字、職類或收藏挑選一筆職缺。' if node.get('id').endswith('interactive') else '成功更新一份履歷，三處提醒同步解除，另一份履歷保留原本的更新日期。'
        for par in node.xpath('.//p'):
            note.append(par)
        node.getparent().replace(node,note)
    for node in select(main,'wire'):
        replacement=h.Element('div',{'class':'wire-stills'})
        for photo in node.xpath('.//div[@class="wire-images"]//img'):
            f=h.Element('figure')
            f.append(photo)
            c=h.Element('figcaption')
            c.text=photo.get('alt','')
            f.append(c)
            replacement.append(f)
        node.getparent().replace(node,replacement)
    for node in select(main,'bus-compare'):
        replacement=h.Element('div',{'class':'bus-stills'})
        first=node.xpath('.//img')[0]
        title=[b.text_content() for b in node.xpath('.//button')][:2]
        alt=next(x for x in images if x.endswith('/busafter.jpg'))
        second=h.Element('img',src=alt,alt=title[1]+'班次卡片')
        for pic,label in zip((first,second),title):
            f=h.Element('figure')
            f.append(pic)
            c=h.Element('figcaption')
            c.text=label
            f.append(c)
            replacement.append(f)
        for text in node.xpath('.//p'):
            replacement.append(text)
        node.getparent().replace(node,replacement)
    for node in select(main,'mode-demo'):
        f=node.getparent()
        for caption in f.xpath('./figcaption'):
            strip(caption)
        for row in node.xpath('./button'):
            row.tag='div'
        for tip in select(node,'trybar'):
            strip(tip)
    for node in select(main,'choose'):
        strip(node)
    if path.startswith('/notes/'):
        for button in main.xpath('.//button[.//img]'):button.drop_tag()
    for node in main.xpath('.//button|.//svg|.//input|.//script|.//style'):
        if node.tag=='svg' and path in field_paths and node.xpath('ancestor::*[@data-figure]'):
            # Preserve arrows and icons in place. Their order conveys the flow.
            continue
        if path.startswith('/notes/') and node.tag=='svg' and node.get('role')=='img':
            stills.append((node.getparent(),node))
            node.getparent().remove(node)
            continue
        strip(node)
    for node in main.xpath('.//figcaption'):
        for part in node.xpath('.//span'):
            if '放大' in part.text_content(): strip(part)
        if node.text:
            node.text=node.text.replace('點圖放大，','').replace('點圖放大','')
    for node in main.xpath('.//video'):
        img=h.Element('img',src=node.get('poster'),alt=node.get('aria-label','影片示意')) if node.get('poster') in images else None
        if img is not None:node.getparent().replace(node,img)
        else:strip(node)
    for el in main.iterdescendants():
        field=path in field_paths and el.xpath('ancestor-or-self::*[@data-figure]')
        if field and el.xpath('ancestor-or-self::svg'):
            continue
        for attr in list(el.attrib):
            if field and (attr.startswith('data-') or attr in ('style','aria-label','role','aria-hidden')):
                continue
            if attr not in ('href','id','class','src','alt','colspan','rowspan','scope','target','rel','lang','width','height','title'):
                del el.attrib[attr]
    for node in select(main,'ac-reference'):node.set('open','open')
    for img in main.xpath('.//img'):
        embed(img)
    for host,still in stills:host.insert(0,still)
    main.tag="div"
    main.attrib.pop("id",None)
    article.append(main)
    if path!='/':
        bar=h.Element('div',{'class':'end'})
        bar.append(link('回作品集首頁 ↑','read-home'))
        if ordinal+1<len(reading_order) and reading_order[ordinal+1]!='/':
            nxt=reading_order[ordinal+1]
            bar.append(link(labels[nxt]+' →',names[nxt]))
        article.append(bar)
    reader.append(article)

# A few assets appear only after a click or in the English version. Reuse the
# same image storage as the reading view so the package contains every state.
for path in sorted(set(images)-set(image_ids)):
    node=h.Element('img',src=path,alt='',hidden='hidden')
    embed(node)
    reader.append(node)
assert set(images)==set(image_ids), set(images)-set(image_ids)
reader_html=h.tostring(reader,encoding='unicode',method='html')
css="""
header[hidden],#openbar[hidden]{display:none}
#read-job .jp-needs>div{padding:.8em 0;border-top:1px solid #d8dee5}
#read-job .jp-needs>div>span,#read-job .jp-deep small,#read-job .jp-value strong,#read-job .jp-hyp b{display:block;color:#145a56;font-weight:bold}
#read-job .jp-needs strong{display:block}
#read-job .jp-value{padding:1em;background:#f1f6f6}
#read-job .jp-value figcaption{font-weight:bold;margin-bottom:.6em}
#read-only .wn-compact,#read-only .wn-mobile-caption{display:none}
#read-only .wn-foot a,#read-only .notes-cross{display:block;margin-top:1em}
#read-only .wn-card{display:block;padding:15px 0;border-bottom:1px solid #d8dee5;text-decoration:none}
#read-only .wn-card img{max-height:220px;margin-bottom:12px}
#read-only .wn-card p{color:#35475a}
#read-only .wn-jump{text-decoration:underline}
#read-only .wn-body article,#read-only .wn-body blockquote{margin:18px 0}
#read-only .wn-body blockquote{padding:8px 15px;border-left:3px solid #ec8e4b}
#read-only :is(#read-prd,#read-wire,#read-interviews,#read-schedule) table{min-width:0;text-align:left}
#read-only .wn-card .wn-meta{display:flex;gap:8px}
#read-only .wn-toc{display:flex;gap:8px 15px;flex-wrap:wrap;margin:1em 0}
#read-only .wn-toc small{margin-right:6px}
#read-only .wn-figure table{width:100%;font-size:clamp(12px,2vw,16px);border-collapse:collapse}
#read-only .wn-figure th,#read-only .wn-figure td{padding:7px 4px;border:1px solid #dde3e6}
#read-only .wn-figure .down{background:#fff1dd}
#read-only .wn-figure .keep,#read-only .wn-comparison td:last-child{background:#e4f6ee}
@media(max-width:480px){#read-job .jp-needs>div{padding:.8em 0;border-top:1px solid #d8dee5}
#read-job .jp-needs>div>span,#read-job .jp-deep small,#read-job .jp-value strong,#read-job .jp-hyp b{display:block;color:#145a56;font-weight:bold}
#read-job .jp-needs strong{display:block}
#read-job .jp-value{padding:1em;background:#f1f6f6}
#read-job .jp-value figcaption{font-weight:bold;margin-bottom:.6em}
#read-only .wn-compact,#read-only .wn-mobile-caption{display:block}#read-only .wn-trend table,#read-only .wn-table-caption{display:none}}
#read-only .v9-lead-static img{max-height:350px;object-fit:contain}#read-only .v9-points li{margin:9px 0}#read-only .v9-points strong,#read-only .v9-byline strong{margin-right:10px}#read-only .case-outcome{margin:22px 0;border-block:1px solid #d8dee5;padding:14px 0}
#read-only .case-label,#read-only .outcome-main strong{color:#98430b}
#read-only .decision-review,#read-only .review-plan{margin-block:24px;padding:clamp(14px,3vw,26px);border:1px solid #ccdcd8;border-radius:14px}
#read-only .decision-review dl>div,#read-only .review-plan dl>div{padding:12px 14px;border-top:1px solid #dbe0e8}
#read-only .decision-review dt span,#read-only .review-plan .plan-label{color:#125d52;font-size:14px;font-weight:700;display:block}
#read-only .decision-review .is-adopted,#read-only .review-plan .plan-action{background:#eaf6f2}
#read-only .review-plan .plan-action{margin-top:20px;padding:14px}
#read-only .review-plan .plan-action strong{display:block}
#read-only .outcome-main{font-size:22px;font-weight:bold}
#read-only .pk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px}
#read-only .pk-tile{display:grid;gap:6px;font-weight:650}
#read-only .pk-tile img{border-radius:8px;width:100%;aspect-ratio:16/9;object-fit:contain;background:#101216}
#read-only .pk-tile img[data-letterboxed=true]{object-fit:cover} #read-only .pk-links{display:flex;gap:3px 9px;flex-wrap:wrap;font-size:13px}
#read-only video{display:none}
#read-only img[hidden]{display:none!important}
#read-only .xr-static{max-height:none;margin:15px 0}
#read-only .offer-canvas img{max-height:none}
#read-only .offer-part,#read-only .wire-docs>div{padding:14px 0;border-top:1px solid #d9e1e4;margin-block:14px}
#read-only .store-links{display:flex;gap:12px;flex-wrap:wrap;margin:12px 0}
#read-only .store-page{max-height:510px;overflow:auto;margin-block:16px}
#read-only .store-page img{max-height:none}
#read-only .blast-story{display:block;background:#101214;color:white;text-align:center;padding:8px}
#read-only .blast-story>strong,#read-only .blast-story>span{display:block;color:inherit;padding:8px 0}
#read-only .blast-story .blast-types{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#read-only .blast-story img{width:100%;max-height:none}
#read-only .store-blasts{color:#fff;background:#191919;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));padding:14px;margin-block:16px;gap:6px}
#read-only .store-blasts strong{grid-column:1/-1;color:white}
#read-only .bp-priority{display:grid;grid-template-columns:1fr 1fr;gap:13px;margin:20px 0}
#read-only .bp-priority>div{background:#ebf5f3;padding:14px}
#read-only .bp-priority>div>*{display:block}
#read-only .bp-priority>div:nth-child(2){border-left:3px solid #16897d}
#read-only .offer-copy small{color:#98430b}
#read-only .theme-grid .gallery img{flex:auto;width:100%}
/* Keep the complete text accessible if JavaScript is unavailable. */
body:has(#read-only){display:block;height:auto;background:#fff}
main:has(#read-only){display:block;overflow:visible}
#read-only{overflow:auto;width:100%;max-width:1010px;padding:clamp(16px,5vw,55px);margin:auto;color:#26354b;font:17px/1.85 "PingFang TC","Microsoft JhengHei",sans-serif;background:white;overflow-wrap:anywhere}
#read-only a{color:#98430b;text-decoration-thickness:1px;text-underline-offset:4px}
#read-only .index,#read-only .end,#read-only .choices,#read-only .jump,#read-only .contact-links,#read-only .bottom{display:flex;gap:8px 22px;flex-wrap:wrap;align-items:center}
#read-only .end,#read-only .index{padding:14px 0;border-block:1px solid #dbe0e8;font-size:15px}
#read-only .end,#read-only article .index{justify-content:space-between}
#read-only article{scroll-margin-top:14px}
#read-only [id^="read-"] figure svg{max-width:100%;height:auto}
#read-only #read-home-methods img{margin-top:1.25rem}
#read-only #read-home-methods a{display:block}
#read-only :is(#read-summer,#read-campaign) figure>div{line-height:1.6;padding:.75rem;border:1px solid #dbe0e8}
#read-only :is(#read-summer,#read-campaign) figure div+div{margin-top:.35rem}
#read-only>article{margin-bottom:80px}
#read-only section{padding:28px 0}
#read-only section+section{border-top:1px solid #dae1e8}
#read-only h1,#read-only h2,#read-only h3,#read-only h4{margin:12px 0;color:#121e2f;line-height:1.42;text-wrap:balance}
#read-only p{margin:12px 0;max-width:44em}
#read-only h1{font-size:clamp(24px,4vw,38px)}
#read-only h1 em{display:block;font:italic 900 clamp(46px,8vw,82px)/1.12 Arial,sans-serif;letter-spacing:-.06em;margin-bottom:14px}
#read-only h1 i,#read-only h2 span,#read-only .number,#read-only .over,#read-only .eyebrow{color:#a34309}
#read-only h2{font-size:clamp(21px,3vw,28px)}
#read-only .number em,#read-only .idx,#read-only .history span,#read-only b,#read-only strong,#read-only small,#read-only time{margin-right:.7em}
#read-only .number,#read-only .over,#read-only .eyebrow,#read-only small,#read-only .tiny,#read-only .period{font-size:14px;letter-spacing:.04em}
#read-only .art,#read-only .gallery,#read-only .bus-stills,#read-only .search-shots{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
#read-only img{width:100%;height:auto;display:block;object-fit:contain;min-width:0;max-height:510px;margin:auto;border-radius:10px}
#read-only .gallery>img,#read-only .art>img,#read-only .search-shots figure,#read-only .bus-stills figure{flex:1 1 0;width:0;min-width:0}
#read-only .photo img{max-height:330px}
#read-only .art img{max-height:245px}
#read-only .art{margin-bottom:18px;position:relative}
#read-only .credit-tag{position:absolute;right:5px;bottom:5px;padding:2px 8px;background:#152135;color:#fff;font-size:12px}
#read-only figure{margin:18px 0}
#read-only figcaption,#read-only .sample-note,#read-only .xr-caption{color:#53647a;font-size:14px;line-height:1.6;margin-top:8px}
#read-only .wire-stills,#read-only .showcase,#read-only .initial+.alt,#read-only .lanes,#read-only .matrix,#read-only .three,#read-only .xr-stages ol{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}
#read-only .showcase{grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}
#read-only .story a{text-decoration:none}
#read-only .story{padding:15px 0;border-bottom:1px solid #dce1e8}
#read-only .bus-card{margin-top:24px}
#read-only .career-links a,#read-only .method-links a{display:inline-block;margin:8px 16px 8px 0}
#read-only .more-person img,#read-only .bio-hero img{width:min(44%,270px);border-radius:20px}
#read-only .bio-notes img{max-width:500px;max-height:360px;object-fit:contain}
#read-only .sample-shortcuts{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:18px 0}
#read-only .sample-shortcuts a[href="#read-workflow"]{background:#0c5f52;color:white;border-radius:10px;text-decoration:none;padding:10px 15px}
#read-only details>summary{font-weight:700;color:#125d52;cursor:pointer}
#read-only #read-workflow-ticket-skill{padding:15px 20px;border:1px solid #cadfd8;border-radius:14px}
#read-only .ai-reader details{padding:15px 0;border-top:1px solid #cbdad6}
#read-only .ai-reader summary{font-weight:710;color:#125d52;cursor:pointer}
#read-only .ai-reader p strong{color:#924616}
#read-only .ai10-list b{display:block;margin-top:1em}
#read-only .contact-copy,#read-only .contact-plane,#read-only .contact-status{display:none} #read-only .contact-detail a{display:block}
#read-only .lab-box{padding:16px;border-left:3px solid #67c9b8;background:#edf8f5}
#read-only .photo span,#read-only .labels span{display:inline-block;padding:5px 10px;margin:10px 5px 0 0;border-radius:7px;background:#eff3f8;font-size:14px}
#read-only .method,#read-only .paths,#read-only .role,#read-only .reflection,#read-only .proof,#read-only .demo,#read-only .board,#read-only .results,#read-only .mapping,#read-only .xr-modes{padding:clamp(14px,3vw,24px);background:#f0f5f8;border-radius:12px;margin-top:20px}
#read-only .paths a,#read-only .series a,#read-only .video,#read-only .sample-work a{display:block;padding:7px 0}
#read-only .paths span,#read-only .tiny span,#read-only .mapping i{margin-inline:0 12px}
#read-only .mapping i{margin-left:12px}
#read-only .mapping .head i{display:none}
#read-only .matrix b,#read-only .lanes b,#read-only .three b,#read-only .awards strong,#read-only p strong,#read-only .flowline b{font-size:17px;display:block}
#read-only dt{font-weight:700}
#read-only dd{margin:0 0 10px}
#read-only .initial,#read-only .alt{margin-block:12px;padding-block:8px;border-top:1px solid #c6d1df}
#read-only .xr-stages ol{list-style:none;padding:0}
#read-only .xr-stages img{height:208px;object-fit:cover}
#read-only .xr-stages li{text-align:center}
#read-only .bus-stills p{flex-basis:100%}
#read-only .schedule .board{overflow:auto}
#read-only table{width:100%;min-width:540px;border-collapse:collapse;text-align:center;font-size:14px}
#read-only th,#read-only td{padding:7px;border:1px solid #ccd6df}
#read-only td[aria-label],#read-only td:has(i){background:#ffbc85}
#read-only .theme-grid{display:grid;grid-template-columns:1fr 1.1fr;gap:14px;align-items:center}
#read-only .theme-grid .theme-result{grid-area:1/2/3/3}
#read-only .theme-grid figure{margin:0}
#read-only .theme-grid strong{display:block;font-size:16px}
#read-only .phase{display:flex;flex-wrap:wrap;gap:5px 14px;padding:14px;background:#f0f4f8;border-radius:10px}
#read-only .phase b,#read-only .parallel b,#read-only .parallel small,#read-only .case-result b,#read-only .store-scope b{display:block}
#read-only .parallel{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:14px 0}
#read-only .parallel>div{border-top:3px solid #ec8e4b;padding:14px}
#read-only .parallel>div+div{border-color:#388e7c}
#read-only .case-result,#read-only .delivery-result,#read-only .store-scope{background:#eaf6f2;border-left:3px solid #479e86;padding:15px 18px}
#read-only .profile-lines>div{display:grid;grid-template-columns:5em 1fr;gap:12px;padding:10px 0;border-top:1px solid #d9e1e4}
#read-only .profile-lines dt{color:#156054}#read-only .profile-lines dd{margin:0}
#read-only .read-specific{font-weight:630}
@media(max-width:620px){#read-only .theme-grid,#read-only .parallel{grid-template-columns:1fr}#read-only .theme-grid .theme-result{grid-area:auto}}
#read-only .career-row{border-top:1px solid #cbd1d8;margin-top:14px;padding-top:16px}
#read-only .career-row>span{font-size:14px;color:#495771}
#read-only .sample-thumb{max-width:300px}
#read-only .sample-rows>div{display:flex;gap:12px}
#read-only .history>div{padding:14px 0;border-block-start:1px solid #d0d6df}
#read-only footer{padding-top:24px}
@media(max-width:620px){#read-only{font-size:16px}#read-only .showcase{grid-template-columns:1fr;gap:15px}#read-only .bus-stills figure,#read-only .search-shots figure{flex-basis:100%;margin:6px 0}#read-only .gallery:not(.app-pics)>img{flex-basis:100%}}
@media print{#read-only>article{break-before:page}#read-only figure{break-inside:avoid}}
"""
css+='\n'+(ROOT/'src/styles/new-notes.css').read_text().split('/* V23',1)[1].split('*/',1)[1]
css+="""
#read-only .wn-figure{margin:30px 0;border:1px solid #d8e2df;border-radius:14px;padding:clamp(14px,3vw,26px)}
#read-only .wn-figure figcaption{font-size:18px;line-height:1.55;font-weight:700;margin-bottom:17px}
#read-only .wn-figure figcaption small{color:#97420b;margin-right:10px}
#read-only .wn-figure .wn-demo-note,#read-only .wn-figure .wn-demo-tag{font-size:14px}
#read-only .wn-phone .wn-listing+.wn-listing>span:after{content:'✓';color:#fff;font-size:11px}
#read-only .wn-figure .wn-listing small{font-size:12px}
#read-only .wn-accept .wn-result dl{display:flex;flex-wrap:wrap;gap:18px;background:#e4f6ee;padding:12px}
#read-only .wn-accept .wn-result dd{margin:0;font-weight:700}
#read-only .wn-gwt .wn-kicker{color:#096657;font-weight:650}
#read-only .wn-info .wn-meta{display:flex;gap:12px;color:#0e5e50;font-size:15px}
#read-only .wn-supplement{text-align:right}
"""
# Keep text, grid positions and labels in the two articles when JS is disabled.
field_css=(ROOT/'src/styles/field.css').read_text(encoding='utf8')
css+='\n'+field_css.replace('#landing','#read-only')
def swap(a,b):
    global source
    assert source.count(a)==1,a[:50]
    source=source.replace(a,b)
swap('</style></head>',css+'</style></head>')
swap('<main><noscript>請以支援 JavaScript 的瀏覽器開啟這份本機預覽。</noscript></main>','<main>'+reader_html+'</main>')
# Restore the image payloads from the reader before the offline viewer maps
# their paths to object URLs. This also works when videos share the URL map.
swap('const one=q=>document.querySelector(q)', '''const one=q=>document.querySelector(q)
for(const [path,id] of Object.entries(data.images)){
 data.images[path]=one('#'+id).getAttribute('src').split(',')[1]
}''')
data['images']=image_ids
swap(packed,json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'))
source=re.sub(r'(<title>).*?(</title>)',r'\1鄭人豪｜完整作品集 V30\2',source,count=1)
final=parse_document(source)
ids=final.xpath('//*[@id]/@id')
assert len(ids)==len(set(ids)), [k for k in set(ids) if ids.count(k)>1]
for ref in final.xpath('//*[@id="read-only"]//a/@href'):
    if ref.startswith('#'): assert ref[1:] in ids,ref
for key,element in image_ids.items():
    val=final.get_element_by_id(element).get('src')
    assert val.split(',',1)[1]==images[key],key
    assert len(base64.b64decode(images[key],validate=True))>(0 if key.endswith('.svg') else 1000)
plain=normalized(final.get_element_by_id('read-only').text_content())
for text in excerpts: assert text in plain,text[:50]
for key,count in sections.items():
    assert len(final.get_element_by_id(key).xpath('.//section'))==count
assert not final.xpath('//*[@id="read-only"]//button|//*[@id="read-only"]//input')
static=final.get_element_by_id('read-only')
assert static.xpath('./article[1]/@id')==['read-home']
for path in field_paths:
    rendered=final.get_element_by_id(names[path])
    original=parse_document(data['pages'][path])
    assert rendered.xpath('.//*[@data-figure]/@data-figure')==original.xpath('//main//*[@data-figure and not(ancestor::dialog)]/@data-figure')

assert len(select(static,'xr-static'))>=2 and select(static,'wire-docs')
assert not any(select(static,key) for key in ('xr-interactive','offer-views','offer-now','bus-lab','bus-interactive'))
assert INPUT.resolve()!=OUTPUT.resolve()
if str(OUTPUT)=='-':
    sys.stdout.write(source)
else:
    OUTPUT.write_text(source,encoding='utf8')
    print('Built',OUTPUT,OUTPUT.stat().st_size,'bytes. Checked',len(excerpts),'source blocks,',len(images),'images,',sections)
