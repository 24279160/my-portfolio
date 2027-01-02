"""Package the offline Vite preview with a self-contained Chinese reading view."""
from pathlib import Path
from urllib.parse import urlsplit
import ast, json, re, base64, sys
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
paths.extend(['/workflow/'])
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
stamp.text='鄭人豪　／　完整作品集 V36'
top.append(stamp)
quick = ['/', '/content-store/', '/1111/', '/notes/summer/', '/xr/', '/actorcore/', *field_paths, '/workflow/', '/notes/']
reading_order=quick+[p for p in paths if p not in quick]
assert len(reading_order)==len(names) and set(reading_order)==set(names)
labels['/']='作品集首頁'
for path in reading_order:
    top.append(link(labels[path], names[path]))
top.insert(2,link('文件範例', 'projects'))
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
assert len(anchors)==8
# Keep old bookmarks valid in the static reader too.
for old in ast.literal_eval(source.split('const previousTargets=',1)[1].splitlines()[0]):
    route=urlsplit(old)
    assert len(roots[route.path].xpath('//main//*[@id=$id]',id=route.fragment))==1, route
    anchors.add((route.path,route.fragment))
def reader_id(path,fragment):
    return fragment if (path,fragment) in anchors else names[path]+'-'+fragment

for ordinal,path in enumerate(reading_order):
    doc=roots[path]
    id_=names[path]
    main=doc.xpath('//main')[0]
    for item in select(main,'portrait-sketch')+select(main,'preview-layer'): item.drop_tree()
    # Preserve useful, non-interactive summaries in HTML-only previewers.
    if path=='/content-store/':
        import subprocess
        stats=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
            import {makePlan,limit} from './src/planning-data.js'
            console.log(JSON.stringify([0,1,2].map(i=>({...makePlan(i,v=>v),limit}))))
        """],cwd=ROOT,text=True))
        shell=main.get_element_by_id('capacity')
        shell.clear()
        shell.set('class','plan-reading')
        shell.set('id','capacity')
        etree.SubElement(shell,'h2').text='月度人力規劃｜第二週能再接一項需求嗎？'
        etree.SubElement(shell,'p').text='我曾在甲尚同時跟進 3 至 5 個專案。以下模擬二月平面設計的排程，每週可排 5 人日，四週共 20 人日。1 人日相當於一人工作一天。'
        table=etree.SubElement(shell,'table')
        head=etree.SubElement(etree.SubElement(table,'thead'),'tr')
        for k in ['情境','第 1 週','第 2 週','第 3 週','第 4 週','全月']:
            etree.SubElement(head,'th',scope='col').text=k
        body=etree.SubElement(table,'tbody')
        for label,v in zip(['原排程','加入急件','調整交期'],stats):
            r=etree.SubElement(body,'tr')
            etree.SubElement(r,'th',scope='row').text=label
            for n in v['used']:
                td=etree.SubElement(r,'td')
                if n>v['limit']:td.set('class','plan-excess')
                td.text=str(n)
            etree.SubElement(r,'td').text=str(v['total'])
        etree.SubElement(shell,'p').text='第二週加入兩人日的限期活動圖後，全月還有三人日，第二週卻超出兩人日。場景包已有首批圖片可排版，和審稿人確認後，第二批可以移到第三週。案名、日期、人日及異動為示意。'
        etree.SubElement(shell,'h3',id='pl-tab-1').text='跨專案甘特圖與交接'
        for project in stats[2]['projects']:
            card=etree.SubElement(shell,'details')
            etree.SubElement(card,'summary').text=project['name']+'　·　'+str(len(project['work']))+' 項工作'
            etree.SubElement(card,'p').text=project['brief']
            ol=etree.SubElement(card,'ol')
            for row in project['work']:
                etree.SubElement(ol,'li').text=row['task']+'　'+stats[2]['names'][row['role']]+' · '+str(row['days'])+' 人日。'+row['out']
        etree.SubElement(shell,'h3',id='pl-tab-2').text='單案 PMP｜示範片初稿延後三個工作日'
        etree.SubElement(shell,'p').text='原訂 2/13 交付的初稿延到 2/18。若後面的審稿、修改、定稿與排版都依序進行，上架就會從 2/27 延至 3/4。取得同意後，設計可以先用核可的展示圖排版，等影片定稿再整合，保留原上架日期。'
        etree.SubElement(shell,'h3',id='pl-tab-3').text='商品內容與交付管理'
        etree.SubElement(shell,'p').text='逐筆核對動作名稱、起始與結束姿勢、循環條件、審查意見與檔案版本。成對的出招與受擊必須在同一時間點接上。'
        etree.SubElement(shell,'h3',id='pl-tab-4').text='上架驗收與異常處理'
        etree.SubElement(shell,'p').text='上架前確認網頁能播放新版預覽，上架後再實際下載，檢查各種格式能否開啟，核對內容與商品頁說明。'
        etree.SubElement(shell,'h3',id='ownership').text='不同團隊怎麼安排月排程？'
        etree.SubElement(shell,'p').text='我負責製作個別專案的 PMP，依團隊分工直接維護設計月排程，或向設計主管提出人力需求再協調交期。使用共用排程時，我更新負責的專案，並整理調整方案與主管確認。'
    if path=='/content-store/':
        cycle=select(main,'asset-cycle')[0]
        cycle.clear()
        cycle.set('class','release-reading')
        js=(ROOT/'src/cases/AssetReviews.jsx').read_text()
        stages=ast.literal_eval(js.split('const stepsZh=',1)[1].split('const stepsEn=',1)[0].strip())
        assert len(stages)==6
        for i,(name,ask,out,work,check) in enumerate(stages):
            d=etree.SubElement(cycle,'details')
            etree.SubElement(d,'summary').text='0'+str(i+1)+'　'+name+'　·　'+out
            etree.SubElement(d,'h3').text=ask
            etree.SubElement(d,'p').text=work
            etree.SubElement(d,'p').text='確認重點　'+check
    if path=='/actorcore/':
        tour=main.get_element_by_id('at-guide')
        title=select(tour,'at-lead')[0].text_content()
        tour.clear()
        tour.set('class','read-annotation')
        etree.SubElement(tour,'p').text=title
        tour.extend(h.fragments_fromstring('''
          <h3><span>01　挑選角色</span></h3>
          <p>從角色分類和清單挑選外型不同的路人，讓觀眾能辨認追逐戲中的主角。</p>
          <h3><span>02　確認套組</span></h3>
          <img src="/images/actorcore.jpg" style="aspect-ratio:auto" alt="SWAT &amp; Gangsters 中央的角色清單與右側的整組造型"/>
          <p>對照中間的角色清單和右側套組預覽，確認警員和歹徒的造型能否清楚區分。</p>
          <h3><span>03　挑選動作</span></h3>
          <p>在 MOTION 選取 Action Movies，對照候選動作的移動方向和停步姿勢。用瀏覽器開啟互動版可播放三段實錄與套組截圖。</p>
        '''))
        # The static version retains all three hints next to the original screenshots.
        walkthrough=select(main,'ac-interactive')[0]
        guide=h.Element('dl',{'class':'read-search'})
        hints=select(walkthrough,'ac-hint')
        assert len(hints)==3
        for hint,copy in zip(hints,[
            '搜尋欄左側可以切換 Keyword 和 Deep Search。',
            '選 Keyword 時填素材名稱。切換到 Deep Search 後，提示會改成描述動作或場景。',
            '搜尋欄右側的 Search Tips 提供描述範例。']):
            row=etree.SubElement(guide,'div')
            etree.SubElement(row,'dt').text=re.sub(r'^(\d+)', r'\1　', hint.text_content())
            etree.SubElement(row,'dd').text=copy
        walkthrough.getparent().replace(walkthrough,guide)
        # The recording is in the interactive edition. Keep a storyboard, the
        # searchable action and a link to the published tutorial in print.
        lab=main.get_element_by_id('actor-annotation')
        lab.clear()
        lab.set('id','actor-annotation')
        lab.set('class','read-annotation')
        lab.extend(h.fragments_fromstring("""
          <h3 id="label-review"><span>01　觀察動作</span>SWAT Motion-Kneel</h3>
          <img src="/images/ActorStages.png" width="2172" height="724" alt="同一位人偶從站立、往前走到單膝跪地的三個動作示意"/>
          <div class="read-poses"><span>站立</span><span>向前走</span><span>停步、單膝跪地</span></div>
          <h3><span>02　建立搜尋標註</span></h3>
          <p>只記錄「跪下」，會漏掉角色之前走了幾步。我在標註裡補上動作順序和最後的姿勢，讓素材描述能對應動畫師寫的分鏡。</p>
          <div class="read-tags"><span>往前走</span> → <span>停步</span> → <span>單膝跪地</span></div>
          <h3><span>03　比較搜尋方式</span></h3>
          <div id="mt-compare">
            <div class="mt-pair">
              <div id="mt-a" class="mt-variant">
                <h4>Keyword Search</h4>
                <div class="read-query" lang="en">SWAT Motion-Kneel</div>
                <p>知道素材名稱時，直接輸入名稱就能查找。只記得 kneel 這個字時，還要逐一預覽，才能確認角色有沒有先往前走。</p>
              </div>
              <div id="mt-b" class="mt-variant">
                <h4>Deep Search</h4>
                <div class="read-query" lang="en">A soldier walks forward, stops, then kneels on one knee.</div>
                <p>手上只有分鏡時，可以直接描述角色怎麼移動、在哪裡停步、最後怎麼跪下。找到候選素材後，再預覽確認節奏。</p>
              </div>
            </div>
            <p class="read-recording">用同一句士兵分鏡試搜時，Keyword Search 的結果有 One-Knee Takeoff，Deep Search 的結果有 C085 Run To Kneel。後者包含移動和跪下，但跑步能否配合原本走路的鏡頭，仍要預覽確認。這是 2027/01/02 的查詢節選。在另一個例子裡，先搜尋「跑步」，再補上「小孩」和「受到驚嚇」的情境，結果中就出現逃離和躲藏等動作。這是我在動作標註中保留情境的原因。詳見 <a href="https://www.youtube.com/watch?v=AM50tAZAT8s" target="_blank" rel="noopener noreferrer">ActorCore 官方搜尋教學 ↗</a>。</p>
          </div>
        """))
    if path=='/bus-plus/':
        # Read every excerpt directly from the server-rendered speech bubbles.
        # Preserve each participant's topic, context and illustration together.
        for voices in select(main,'bv-voices'):
            transcript=h.Element('div',{'class':'read-voices','id':voices.get('id')})
            etree.SubElement(transcript,'h3').text=select(voices,'bv-intro')[0].xpath('./b')[0].text_content()
            items=etree.SubElement(transcript,'ul')
            people=select(voices,'bv-person')
            assert len(people)==3
            for person in people:
                row=etree.SubElement(items,'li')
                row.append(person.xpath('.//img')[0])
                text=etree.SubElement(row,'div')
                text.extend(person.xpath('.//strong|.//small'))
                etree.SubElement(text,'p').text=select(person,'bv-words')[0].text_content()
            transcript.append(select(voices,'bv-disclosure')[0])
            voices.getparent().replace(voices,transcript)
        # The React switch mounts one image at a time. Show both in print.
        tester=select(main,'bv-testing')[0]
        frame=tester.xpath('./figure')[0]
        labels_ab=[b.text_content() for b in select(frame,'xb8-switch')[0].xpath('./button')]
        assert len(labels_ab)==2
        before=frame.xpath('.//img')[0]
        after=h.Element('img',src='/images/busafter.jpg',alt='保留「未發車」和站名，等公車發車後再標示位置。')
        stills=h.Element('div',{'class':'bus-stills','id':'bus-location'})
        for pic,label in zip((before,after),labels_ab):
            f=etree.SubElement(stills,'figure')
            f.append(pic)
            c=etree.SubElement(f,'figcaption')
            etree.SubElement(c,'strong').text=label
            c[-1].tail=pic.get('alt')
        tester.replace(frame,stills)
    if path=='/1111/':
        # Static portraits share one CSS sprite. Keep the scenarios and
        # feature mapping from the live table, without hover or tap prompts.
        for hint in select(main,'ja-hint'): strip(hint)
        people=select(main,'ja-person')
        assert len(people)==4
        for i,person in enumerate(people):
            assert person.get('data-index')==str(i)
            assert person.xpath('.//img/@src')==['/images/JobAudience.png']
            portrait=h.Element('div',{'class':'read-person read-person-'+str(i)})
            heading=etree.SubElement(portrait,'div')
            etree.SubElement(heading,'span',{'class':'read-portrait'})
            for parent,key,tag in [(heading,'ja-name','strong'),(portrait,'ja-head','b'),(portrait,'ja-note','p')]:
                etree.SubElement(parent,tag,{'class':key}).text=select(person,key)[0].text_content()
            person.getparent().replace(person,portrait)
        insight=select(main,'jp-insight')[0]
        for node in select(insight,'jp-measures')+main.xpath('.//*[@id="job-trend-caption"]/span'):
            strip(node)
        months=select(insight,'jp-month')
        assert len(months)==4
        for month in months: month.attrib.pop('hidden',None)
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
        e.text='先選版位，在圖片、文字和按鈕設定中修改內容，再儲存並預覽前台。New Release 和 Best Seller 由系統帶入，只能瀏覽及切換分類。'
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
    for node in select(main,'jp-needs'):
        node.set('aria-labelledby',reader_id(path,'job-features'))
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
#read-job .jp-deep small,#read-job .jp-value strong,#read-job .jp-hyp b{display:block;color:#145a56;font-weight:bold}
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
@media(max-width:480px){#read-only .wn-compact,#read-only .wn-mobile-caption{display:block}#read-only .wn-trend table,#read-only .wn-table-caption{display:none}}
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
css+="""
#read-only .read-voices ul{padding:0;list-style:none;margin:10px 0}
#read-only .read-voices li{display:grid;grid-template-columns:clamp(56px,12vw,86px) minmax(0,1fr);align-items:center;gap:clamp(10px,2vw,20px);padding:16px 0;border-top:1px solid #d6e6e3;break-inside:avoid}
#read-only .read-voices img{border-radius:50%;background:#f2fbfa;border:1px solid #c4e6de}
#read-only .read-voices strong,#read-only .bus-stills strong,#read-only .bv-times b{color:#086457}
#read-only .read-voices small{display:inline-block}
#read-only .read-voices p{margin:3px 0 0;line-height:1.65}
#read-only .bv-disclosure,#read-only .bv-study small{font-size:14px;color:#496363}
#read-only .bv-evidence,#read-only .bv-takeaway{background:#edf8f6;padding:clamp(12px,2vw,22px);border-radius:12px;margin:18px 0}
#read-only .bv-evidence h3{margin-top:0}
#read-only .bv-times{display:flex;flex-wrap:wrap;gap:12px 36px}
#read-only .bv-times b{margin:0;display:block;font-size:22px}
#read-only .bus-stills{align-items:start}
#read-only .bus-stills img{border:1px solid #d6e6e3}
#read-only .bus-stills figcaption{font-size:16px}
#read-only .read-search,#read-only .mt-pair{display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr));margin:18px 0}
#read-only .read-search{grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr))}
#read-only .read-search>div{border-top:2px solid #137565;padding:10px 0}
#read-only .read-search dt{color:#116153}
#read-only .read-search dd{margin:4px 0 0;line-height:1.6}
#read-only .read-annotation{background:#202124;color:#ebedf0;padding:clamp(13px,3vw,26px);border-radius:14px;font-size:16px;line-height:1.65;print-color-adjust:exact;-webkit-print-color-adjust:exact}
#read-only .read-annotation h3{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:6px;color:#c8ccd1;font:500 14px/1.5 Arial,sans-serif;margin:24px 0 12px;padding-top:18px;border-top:1px solid #46484c}
#read-only .read-annotation h3:first-child{padding-top:0;border:none;margin-top:0}
#read-only .read-annotation h3 span{font:700 17px/1.5 "PingFang TC","Microsoft JhengHei",sans-serif;color:#c5e966}
#read-only .read-annotation img{aspect-ratio:3/1;max-height:none}
#read-only .read-poses{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));font-size:clamp(12px,2vw,15px);text-align:center;gap:4px;color:#ebedf0;margin-top:9px}
#read-only .read-tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14px;color:#c5e966}
#read-only .read-tags span{color:#f1f3f6;padding:3px 9px;border:1px solid #65685f;border-radius:5px;background:#303236}
#read-only .mt-variant{border-radius:9px;background:#2f3035;border:1px solid #4b4f54;padding:14px;break-inside:avoid}
#read-only .mt-variant h4{color:white;margin:0 0 9px}
#read-only .mt-variant p{font-size:15px;margin:12px 0 0}
#read-only .read-query{font:500 15px/1.45 Arial,sans-serif;color:white;min-height:4.4em;border:1px solid #95b84b;background:#18191c;padding:10px;border-radius:5px}
#read-only .read-recording{color:#c7cad1;font-size:14px;margin-bottom:0}
#read-only .read-recording a{color:#c5e966}
#read-only .jp-needs{width:100%;min-width:0;text-align:left;line-height:1.65;font-size:16px;border-collapse:collapse}
#read-only .jp-needs :is(th,td){padding:12px;vertical-align:top;border-bottom:1px solid #dbe3ec}
#read-only .jp-needs thead{background:#f0f5fb;color:#1b4779}
#read-only .jp-needs thead th:first-child{width:21%}
#read-only .jp-needs thead th:nth-child(2){width:43%}
#read-only .read-person{break-inside:avoid}
#read-only .read-person+.read-person{margin-top:13px;padding-top:13px;border-top:1px dashed #d8e1ed}
#read-only .read-person>div{display:flex;align-items:center;gap:9px}
#read-only .read-person .ja-name{color:#183f69;margin:0}
#read-only .read-person .ja-head{display:block;margin:9px 0 3px;font-size:15px}
#read-only .read-person .ja-note{font-size:14px;margin:0;color:#435569;line-height:1.7}
#read-only .read-portrait{display:block;flex:0 0 64px;height:64px;border-radius:50%;background:#f1f7ff url("data:image/png;base64,__PORTRAITS__") 0 0/200% 200% no-repeat;box-shadow:0 0 0 1px #dfe7f3;print-color-adjust:exact;-webkit-print-color-adjust:exact}
#read-only .read-person-1 .read-portrait{background-position:100% 0}
#read-only .read-person-2 .read-portrait{background-position:0 100%}
#read-only .read-person-3 .read-portrait{background-position:100% 100%}
#read-only .jp-month dt span{color:#145a56;display:block}
@media(max-width:640px){
 #read-only .mt-pair{grid-template-columns:minmax(0,1fr)}
 #read-only .jp-needs,#read-only .jp-needs :is(tbody,tr,th,td){display:block;border:none;padding:0}
 #read-only .jp-needs thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 #read-only .jp-needs tbody tr{padding:14px 0;border-top:1px solid #cfdedc}
 #read-only .jp-needs tbody th{color:#145a56;font-size:17px}
 #read-only .jp-needs tbody td:first-of-type{color:#456368;margin:3px 0 6px}
 #read-only .jp-needs tbody td:first-of-type{margin:10px 0;padding:14px;background:#f5f8fc;border-radius:10px}
 #read-only .jp-needs tbody td:last-child:before{content:"我怎麼規劃　";color:#145a56;font-weight:650}
 #read-only .read-query{min-height:0}
}
#read-only .plan-reading table{width:100%;border-collapse:collapse;table-layout:auto;font-size:clamp(12px,2.3vw,17px);line-height:1.6}
#read-only .plan-reading :is(th,td){padding:10px 3px;text-align:center;border-bottom:1px solid #dce5e7}
#read-only .plan-reading :is(thead,tr:last-child){background:#edf6f3}
#read-only .plan-excess{color:#9d4017;background:#fff0e4;font-weight:bold}
#read-only :is(.plan-reading,.release-reading,.asset-more,.ready-criteria) summary{cursor:pointer;color:#165c53;font-weight:bold;padding:12px 0;border-top:1px solid #e2e9ed}
#read-only :is(.asset-more,.ready-criteria,.asset-gates,.asset-compare,.plan-reading,.release-reading,.jp-insight){margin-block:18px;padding:15px;background:#f7f9fa;border-radius:12px}
#read-only .jp-measures{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))}
#read-only .jp-measures>div{background:#e7f3ef;padding:12px}
#read-only :is(.schedule-try small,.schedule-try strong){display:block}
#read-only .case-strengths>span{display:inline-block;color:#176457;margin-right:12px;font-size:14px;font-weight:600}
#read-only .schedule-try{display:block;text-decoration:none;padding:20px;background:#eef6f3;color:#105a4f;border-radius:12px}
"""
# Keep text, grid positions and labels in the two articles when JS is disabled.
field_css=(ROOT/'src/styles/field.css').read_text(encoding='utf8')
css+='\n'+field_css.replace('#landing','#read-only')
def swap(a,b):
    global source
    assert source.count(a)==1,a[:50]
    source=source.replace(a,b)
css=css.replace('__PORTRAITS__',images['/images/JobAudience.png'])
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
source=re.sub(r'(<title>).*?(</title>)',r'\1鄭人豪｜完整作品集 V36\2',source,count=1)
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
assert len(select(static,'read-voices'))==2
bus_source=parse_document(data['pages']['/bus-plus/'])
for heading,group in [('research','interview'),('revision','test')]:
    transcript=final.get_element_by_id(heading).get_element_by_id('read-bus-voices-'+group)
    people=select(bus_source.get_element_by_id('voices-'+group),'bv-person')
    rows=transcript.xpath('./ul/li')
    assert len(rows)==len(people)==3
    for row,person in zip(rows,people):
        assert row.xpath('./div/p')[0].text_content()==select(person,'bv-words')[0].text_content()
        assert row.xpath('./img/@id')==[image_ids[person.xpath('.//img/@src')[0]]]
        assert not row.xpath('.//*[@hidden]')
stills=select(final.get_element_by_id('revision'),'bus-stills')[0]
assert stills.xpath('./figure/img/@id')==[image_ids['/images/bus'+s+'.jpg'] for s in ('before','after')]
assert stills.xpath('./figure/figcaption/strong/text()')==['測試版','修訂版']
assert len(select(final.get_element_by_id('search'),'read-search')[0].xpath('./div/dt'))==3
compare=final.get_element_by_id('annotation').get_element_by_id('read-actor-mt-compare')
variants=select(compare,'mt-variant')
assert [v.get('id') for v in variants]==['read-actor-mt-a','read-actor-mt-b']
assert [v.xpath('./h4/text()')[0] for v in variants]==['Keyword Search','Deep Search']
assert len(select(compare,'read-query'))==2
assert compare.xpath('.//a/@href')==['https://www.youtube.com/watch?v=AM50tAZAT8s']
assert compare.getparent().xpath('./img/@id')==[image_ids['/images/ActorStages.png']]
assert len(select(compare.getparent(),'read-tags')[0].xpath('./span'))==3
assert '試用搜尋' not in compare.text_content()
table=select(final.get_element_by_id('job-priorities'),'jp-needs')[0]
assert table.tag=='table' and table.get('aria-labelledby')=='job-features'
assert len(table.xpath('./thead/tr/th[@scope="col"]'))==3
assert len(table.xpath('./tbody/tr[th[@scope="row"] and count(td)=2]'))==3
job_source=parse_document(data['pages']['/1111/'])
people=select(job_source,'ja-person')
portraits=select(table,'read-person')
assert len(people)==len(portraits)==4 and not select(static,'ja-hint')
assert [len(select(tr,'read-person')) for tr in table.xpath('./tbody/tr')]==[1,1,2]
assert 'url("data:image/png;base64,'+images['/images/JobAudience.png']+'")' in css
for i,(person,portrait) in enumerate(zip(people,portraits)):
    assert portrait.get('class').endswith('read-person-'+str(i))
    assert len(select(portrait,'read-portrait'))==1
    for key in ('ja-name','ja-head','ja-note'):
        assert select(person,key)[0].text_content()==select(portrait,key)[0].text_content()
assert not any(select(static,key) for key in ('xr-interactive','offer-views','offer-now','bus-lab','bus-interactive'))
assert INPUT.resolve()!=OUTPUT.resolve()
if str(OUTPUT)=='-':
    sys.stdout.write(source)
else:
    OUTPUT.write_text(source,encoding='utf8')
    print('Built',OUTPUT,OUTPUT.stat().st_size,'bytes. Checked',len(excerpts),'source blocks,',len(images),'images,',sections)
