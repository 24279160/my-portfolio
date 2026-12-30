// Lead paragraphs come first. Subsequent groups pair a heading with its paragraphs.
export const articles = {
  prd: {
    title: ["從需求到驗收，我怎麼決定 PRD 要寫多細","How I decide how much detail a PRD needs"],
    summary: ["方向還在談，我先寫清楚要改善什麼。準備開發時，我會補到沒參加會議的人也能判斷怎樣才算做對。","Early on, I spell out what we want to improve. By the time we start building, someone who missed the meeting should be able to tell whether we got it right."],
    toc: [["scope","範圍與目標","Scope"],["handoff","釐清規則","Rules"],["acceptance","驗收條件","Acceptance"]],
    reading: [["https://subscribe.soking.cc/posts/soking-prd","Soking｜產品需求文件該寫到什麼程度","Soking on how much detail a PRD needs"],["https://subscribe.soking.cc/posts/soking-prd-2","Soking｜PRD 的閱讀體驗","Soking on making PRDs easier to read"]],
    content: [
      [
        [
          "寫產品需求文件（PRD）最讓我傷腦筋的地方，是有些事情寫得太早，會讓人以為已經決定了。有些事情留到開發才問，卻可能讓整個團隊重做一次。",
          "碰到還沒談定的需求，我會先想，**假如明天改了主意，誰手上的工作得跟著重做？**",
          "如果改一條規則，連負責接手的部門都會換，我會優先找兩邊談清楚。至於同一個目的可以用哪幾種介面達成，我希望設計和工程看過問題後，還有空間提出比我想得更好的做法。",
        ],
        [
          "第一頁先交代問題、目標和這次要做的範圍",
          "Soking 在談 PRD 的文章裡提到，這份文件也要寫給自己看。這點我很有感。同一個需求跟三個部門談過，大家都加了一點東西，我得有個地方可以回頭確認，現在打算做的事還能不能解決當初的問題。",
          "**誰正為現有做法付出代價？** 我先寫對方原本怎麼完成工作，在哪裡得多等、重做，或仰賴別人幫忙。接著註明哪些是我觀察到的，哪些原因還在猜。這會影響我該提開發需求，還是先約人了解現場。",
          "**做完以後，怎麼知道有改善？** 假如目標是讓人能自己辦完，我會先看每一百個開始辦理的人，有幾個能獨立完成。改完再用同樣的方式看一次。即使功能都通過驗收，能自己辦完的比例也可能沒變。",
          "**這一版先做到哪裡？** 我會沿著使用者完成任務的順序看一次。少了某一段，事情就辦不完，這段得留。如果原本就辦得到，只是多花一點時間，我會估算有多少人受影響、每次多花多久，再決定這一版要不要一起改。",
        ],
        [
          "哪裡容易搞混，決定我要補哪一張圖",
          "我有設計背景，遇到新需求很容易先想到畫面。後來整理自己的工單寫法，我開始刻意把畫面往後放。先用幾行字寫出誰可以做這件事、需要具備什麼條件、做完改變了什麼，還有下一個接手的人會看到什麼。",
          "有一次，產品上線後的實際運作跟原先的規格有落差。回頭看，碰到自己不熟的部分，我沒主動把風險找出來。現在我會請實際接手的人走一次流程，特別問他「什麼情況下，你會把這件事退回去？」",
          "搞不清楚哪一步換誰接手，我就畫流程圖。大家對一筆資料何時生效有不同理解，我會列出它變更前後的狀態。規則已經談妥，只剩操作起來順不順，我才會做一個能實際試用的原型。",
        ],
        [
          "驗收時，我會找一個「看起來成功」的錯誤",
          "有些錯誤，光看畫面根本看不出來。我會多查一步，看看下一個接手的人或系統，實際收到了什麼。",
          "我在 1111 人力銀行負責求職 App 的 AI 履歷健檢流程優化與規格撰寫。這個功能會拿求職者選定的職缺和履歷做比對。假如他試選另一份工作，最後取消改選，健檢就得沿用原本的職缺。",
          "這裡我會寫兩個驗收條件。畫面仍顯示原本的職缺，啟動健檢時，實際送給 AI 的也得是那一份。只驗第一項，畫面完全正確，求職者還是可能收到針對另一份工作的修改建議。",
          "最後，我會請沒參加討論的同事照著文件說說看，哪些情況可以交付、哪些要退回、還有哪些得找人確認。如果我們的答案不同，我會先看看是文件漏寫，還是那件事其實沒有談妥。**漏寫的，我來補。還沒談妥的，我會找有權決定的人確認，再把結論和理由記下來。**",
        ],
      ],
      [
        [
          "The hardest part of writing a product requirements document (PRD) is timing. Put something in writing too early and people assume it’s settled. Leave a question until development starts and the whole team might have to redo its work.",
          "When a requirement is still up for discussion, I ask myself, **if we changed our minds tomorrow, who would have to start over?**",
          "If changing a rule would shift responsibility from one department to another, I talk to both teams first. When several interface designs could work, I want designers and engineers to see the problem while there’s still room to come up with something better than my first idea.",
        ],
        [
          "The first page covers the problem, the goal, and the scope",
          "In an article about PRDs, Soking makes a point that stuck with me. You’re also writing for yourself. After three teams have each added a little something to a request, I need a place to check whether the plan still solves the original problem.",
          "**Who pays the price for the way things work today?** I describe how people get the job done and where they have to wait, repeat a step, or ask for help. I separate what I’ve seen from my guesses about the cause. That helps me decide whether to ask for development time or go watch someone do the work first.",
          "**How will we know it helped?** If the goal is to let people finish on their own, I’d check how many out of every 100 who start can finish without help. I’d measure that again after launch. Every feature could pass its acceptance tests and that number could still stay flat.",
          "**What belongs in this release?** I walk through the task in order. Anything people need to finish stays in scope. If they can already finish but it takes extra time, I estimate how many people it affects and how much time they lose each time before deciding whether to tackle it now.",
        ],
        [
          "I choose a diagram based on what’s unclear",
          "With my design background, I tend to picture the screen first. As I refined how I wrote tickets, I started saving the screens for later. I begin with a few lines about who can take an action, what has to happen first, what changes afterward, and what the next person sees.",
          "Once, a product went live and worked differently from what we’d specified. Looking back, I hadn’t taken the initiative to look for risks in an area I didn’t know well. Now I ask the person who takes over to walk me through the process. One question I make a point of asking is “What would make you send this back?”",
          "When it’s unclear who takes over at each step, I draw a flowchart. When people disagree about when a change takes effect, I show the state of the record before and after. Once we agree on the rules and want to know how the interaction feels, I build a prototype people can try.",
        ],
        [
          "I look for an error that looks like success",
          "Some errors are invisible on the screen. I go one step further and check what the next person or system actually received.",
          "At 1111 Job Bank, I improved the flow and wrote the specs for the job search app’s AI résumé review. It compares a résumé with a job the applicant selects. If they try a different job and cancel the change, the review should still use the original one.",
          "I’d write two acceptance criteria here. The screen should still show the original job, and starting the review should send that same job to the AI. Check only the first and the screen could look perfect while the applicant gets advice for the wrong role.",
          "Finally, I ask a colleague who missed the discussion to read the document and tell me what they’d accept, what they’d send back, and what still needs an answer. If we disagree, I check whether I left something out or we never settled the question. **I fill in the gaps I missed. For open decisions, I go to the person who can make the call and record the reasoning along with the answer.**",
        ],
      ],
    ]
  },
  wire: {
    title: ["規劃商品組合，我從買家最難做的選擇開始","How I decide what to bundle"],
    summary: ["容易搭錯的商品，我會替買家配成套組。每群人需要的東西不同，我會按用途拆開賣。","I bundle items that are easy to mismatch. When different buyers need different parts of the range, I group products by what people plan to do."],
    toc: [["bundle","初購與回購","Repeat buyers"],["scenes","使用習慣","Use cases"],["characters","組合取捨","Bundling"],["sales","選購測試","Testing"]],
    reading: [["https://store.dji.com/product/dji-mic-mini-tx-rx","DJI｜Mic Mini 收音組合","DJI Mic Mini recording kits"],["https://www.shopify.com/ie/blog/price-bundling","Shopify｜商品組合與定價","Shopify on bundling and pricing"]],
    content: [
      [
        [
          "假如一批商品可以分成三款，也可以全部放在一起賣，我通常會先想，拆成三款之後，買家會更容易選，還是得多做兩次功課？",
          "我會從買家準備掏錢的那一刻往回想。他今天為了什麼來買？手邊已經有什麼？哪一樣東西選錯，回去就沒辦法開工？",
          "自己搭配很容易買錯，我傾向替他配好。要是為了買到需要的那一件，得連帶買回好幾件用不到的東西，我就會考慮拆開。如果兩群買家都不少，套組和單品也可以並存。",
        ],
        [
          "第一次買和第二次買，適合的組合常常不同",
          "以充電電鑽為例。第一次買的人如果還得自己查電池規格、挑充電器，買回家才發現少了一樣，今天要裝的層架就得再等一天。我會考慮提供一個含電池和充電器的套組，替他省下確認相容性的麻煩。",
          "換成手邊已經有相容電池和充電器的人，同一套組就可能讓他重複花錢。這時保留單機的選項，對他可能比整套打折更有吸引力。",
          "**電鑽每次用都得有電池，買下一台時卻未必得再買一顆。** 所以看到兩樣東西經常一起被買走，我會把第一次購買和回購的紀錄分開看。只看整體銷量，很難發現是哪一群人在買整套。",
        ],
        [
          "讓買家憑自己的使用習慣就能選",
          "把商品分成入門、進階和專業，對熟悉產品的人很方便。可是，假如我拍了十年影片，一直都只有自己對著鏡頭說話，我買麥克風就一定要挑專業版嗎？",
          "我很喜歡 DJI 介紹 Mic Mini 無線麥克風的方式。它把一支發射器搭一支接收器的組合對應到單人收音，兩支發射器搭一支接收器的組合則可以錄兩個人。",
          "「你通常會有幾個人一起錄音？」這題，第一次買麥克風的人也答得出來。選好大方向，再去核對相機能不能接、電池可以撐多久，規格表就有用了。",
          "我也會算算多一款商品要增加多少備貨、說明和售後工作。若兩款服務的是同一群人，差別只在偶爾才會用到的配件，我更願意把配件留給需要的人加購。",
        ],
        [
          "銷售資料讓我重新考慮大套組，用途決定怎麼拆",
          "我在甲尚參與規劃 Wire Stunts 時，賣的是可以套用到 3D 角色身上的特技動作。這批動作性質相近，最初我們考慮做成一個大套組。和營運經理討論時，得知商城近期大套組的銷售表現較弱，我們才進一步考慮拆成單價較低的商品，讓創作者按需要購買。",
          "如果把動作平均分成三份，買家還是得看完三張清單，才知道自己該買哪一包。後來我們依照創作者要拍的場景，分成格鬥、特勤和爆炸三款。我負責規劃收錄內容、命名和展示方式，定價由營運經理決定。",
        ],
        [
          "我會拿商品頁做最後一次檢查",
          "我會先遮住價格和「推薦款」的標籤，請目標買家挑一款，聽聽他怎麼選。再把價格放回來，看他會不會改變主意。",
          "**一開始就分不出差別，我會重看商品怎麼分、怎麼介紹。看得懂差別，看到價格才換一款，我會追問多出來的內容，對他值多少錢。** 前者讓我回頭檢查商品差異，後者則值得跟負責定價的同事討論。",
        ],
      ],
      [
        [
          "Say we could sell a collection as one big bundle or as three smaller ones. Would three options make the choice easier, or would buyers have to research three products instead of one?",
          "I work back from the moment someone is ready to pay. What brought them here today? What do they already own? Which wrong choice would keep them from getting started when they got home?",
          "If it’s easy to pick parts that don’t work together, I lean toward putting a kit together. If getting one item means paying for several others that will sit unused, I’d consider selling them separately. When both groups are sizable, there’s room for both kits and individual items.",
        ],
        [
          "A first purchase and a repeat purchase call for different options",
          "Take a cordless drill. A first-time buyer has to check battery specs and pick a charger. If they get home and realize something’s missing, the shelves they wanted to put up today will have to wait. I’d consider offering a kit with a battery and charger so they don’t have to sort out compatibility themselves.",
          "Someone who already owns a compatible battery and charger might end up paying for the same equipment twice. The option to buy the drill on its own could be worth more to them than a discount on the kit.",
          "**You need a battery every time you use the drill. You might not need another one when you buy your next drill.** When two items often sell together, I look at first purchases and repeat purchases separately. Overall sales hide who’s buying the full kit.",
        ],
        [
          "Let people choose based on how they work",
          "Labels like beginner, advanced, and professional make sense when you know a product line well. But if I’ve spent ten years filming myself talking to a camera, does that mean I need the professional microphone kit?",
          "I like how DJI presents its Mic Mini wireless microphones. One transmitter and one receiver work for a solo speaker. Two transmitters and one receiver let you record two people.",
          "“How many people do you usually record at once?” Even a first-time buyer can answer that. Once they’ve narrowed the options, the spec sheet helps them check camera compatibility and battery life.",
          "I also consider the extra inventory, product information, and support each option would require. If two kits serve the same people and differ only by an accessory they’d rarely use, I’d offer that accessory as an add-on.",
        ],
        [
          "Sales made me rethink the bundle. Buyers’ plans guided the split.",
          "At Reallusion, I helped plan Wire Stunts, a collection of stunt motions creators can apply to 3D characters. The motions were similar enough that we initially considered a single large pack. When the operations manager told me large bundles had been selling poorly in our store lately, we explored smaller, lower-priced packs that creators could pick as needed.",
          "Dividing the motions into three equal groups would still leave buyers reading three lists to figure out which pack to get. We grouped them by the scenes creators wanted to shoot, with one pack each for fights, tactical operations, and explosions. I planned the contents, names, and presentation. The operations manager set the prices.",
        ],
        [
          "One last check on the product page",
          "I’d hide the prices and “recommended” badges, ask potential buyers to pick a product, and listen to how they chose. Then I’d reveal the prices and see who changed their mind.",
          "**If buyers can’t tell the options apart, I’ll revisit how we group and describe them. If they see the difference but switch once they see the price, I’ll ask what the extras are worth to them.** The first response sends me back to the products themselves. The second gives me something specific to discuss with the person setting prices.",
        ],
      ],
    ]
  },
  summer: {
    title: ["從數據到產品決策，我規劃產品策略的過程","How I use data to set product priorities"],
    summary: ["排開發順序時，我會先看延後一個月，誰會錯過什麼機會，再和團隊估算哪些改動還趕得上。","Before prioritizing a project, I ask who would lose out if we waited a month and which changes the team can deliver in time."],
    toc: [["signals","驗證原因","Evidence"],["priorities","延後的代價","Cost of delay"],["summer-plan","暑期策略","Summer plan"],["decision","重啟條件","Revisit"]],
    reading: [["https://baymard.com/research-articles/ecommerce-checkout-usability-report-and-benchmark","Baymard｜結帳流程研究","Baymard on checkout usability"],["https://baymard.com/blog/cart-abandonment-rate","Baymard｜放棄購物車的原因","Baymard on cart abandonment"]],
    content: [
      [
        [
          "每個提案都有數據支持，開會時卻還是很難選出下一季要做的事。我覺得有個原因很容易被忽略。大家拿出來的數字，可能各自在回答不同的問題。",
          "碰到這種情況，我會在清單最上面補一句話。**這一季結束時，我希望哪一群人，能比現在更容易完成哪一件事？** 寫完這句話，我才知道哪些數字值得放在一起討論。",
          "如果目標是讓第一次來的顧客順利買到合用的商品，我會特別看新客。熟客回來多買幾次，就能讓整體訂單看起來很好。要評估新客的購買體驗，我會先比較不同月份第一次來的訪客，有多少比例完成了第一筆訂單。",
        ],
        [
          "先想兩個都說得通、做法卻不同的原因",
          "我會刻意想一個理由，挑戰自己最想做的提案。假如我很想把結帳流程縮短，我會先想，有什麼原因會讓我花了兩週改完，訂單還是跟原來一樣少？",
          "Baymard 的電商研究就提到，顧客把商品放進購物車卻沒結帳，有好幾種原因。有些人把商品放進去時還在逛，有些人嫌額外費用太高，也有人真的被繁瑣的結帳流程勸退。",
          "報表上，這幾種人看起來一模一樣。商品放進購物車，最後都沒買。",
          "如果顧客在看見運費時離開，我會先了解他原來預期付多少。若他在意的是太晚才知道總價，可以試著提早顯示。要是連運費一起算就超出預算，提前告知可能只是讓他早點離開。這時我會找營運討論有沒有運費較低的取貨方式。",
          "如果已經確認總價的人，反覆填寫同一欄還是送不出去，我就會優先處理那一欄。兩個提案都能引用「訂單減少」當理由。知道顧客在哪一步遇到困難，我才有辦法選。",
        ],
        [
          "兩件事都值得做，我會比較晚一個月的代價",
          "找出問題後，我會把幾個方案放回日曆上看。",
          "如果一項改動能趕上旺季，錯過就得等明年，而另一項晚一個月影響很小，我會讓前者先做。反過來，若旺季只剩兩週，團隊估計最快也得一個月，我會先看能不能用現有資源幫上忙，把開發時間留給每天都有人遇到的問題。",
        ],
        [
          "我曾把「查明原因」排進暑期計畫",
          "在 1111 人力銀行規劃求職 App 的暑期方向時，我比較了前一年七、八月的紀錄。八月成功投遞履歷的次數，比職缺瀏覽和點擊次數降得更快。",
          "當時的數字還看不出來，究竟是比較少人開始應徵，還是有人開始填了卻沒送出。我會先確認紀錄有沒有缺漏，再比對開始填寫和成功送出的次數。如果開始的次數變少，我想先查他們有沒有看到合適的工作。開始的次數沒變，完成的比例卻變低，我才會往填寫和送出的過程查。",
          "所以我建議七月先讓學生容易找到短期打工，八月上旬查清楚應徵在哪一步減少，接近開學再配合課表調整推薦的班別。主管採用這份分析作為暑期規劃依據，也調整了後續功能開發的優先順序。",
        ],
        [
          "暫緩的提案，寫下什麼時候值得再談",
          "還有一個提案是把「立即上工」的入口放得更顯眼。當時我無法確認有多少職缺能讓求職者在幾天內報到，所以建議先核對職缺。",
          "把這件事放進下一次討論，我會多寫一行。**附近有工作，學生卻找不到，我會優先改搜尋。符合條件的工作本來就少，我會先和業務討論能不能邀請更多企業提供短期職缺。**",
          "下次有人帶著新資料來，我希望大家能直接討論，原先暫緩的理由還成不成立。",
        ],
      ],
      [
        [
          "Every proposal on the table can have numbers behind it and we can still struggle to pick next quarter’s priorities. One reason is easy to miss. The numbers may be answering different questions.",
          "When that happens, I add a question at the top of the list. **By the end of this quarter, what should be easier to do, and for whom?** That gives me a way to decide which numbers belong in the same conversation.",
          "If we want first-time visitors to find and buy something that fits their needs, I focus on those visitors. A few more purchases from regulars could make total orders look great. I’d compare the percentage of first-time visitors who placed their first order each month.",
        ],
        [
          "I look for two plausible explanations that lead to different decisions",
          "I try to challenge my favorite proposal. If I’m eager to shorten checkout, I ask what might leave us with just as few orders after two weeks of work.",
          "Baymard’s e-commerce research gives several reasons people leave things in their carts. Some are still browsing. Others find the extra fees too high. Some really do give up because checkout is too complicated.",
          "In a cart abandonment report, all three can look the same. They put something in their cart and left without buying it.",
          "If shoppers leave when they see the shipping fee, I’d ask what they expected to pay. If the surprise came too late, we could try showing the total earlier. If shipping puts the order over budget, showing it sooner might just make them leave sooner. I’d talk to operations about a cheaper pickup option.",
          "If shoppers already know the total and keep trying to submit the same field without success, I’d fix that field first. A drop in orders could justify either proposal. Seeing where people run into trouble helps me choose.",
        ],
        [
          "When both ideas have merit, I compare the cost of waiting a month",
          "Once I’ve identified the problem, I put the options on a calendar.",
          "If one change can still make peak season and missing it means waiting a year, I’ll put it first if the other can wait a month with little impact. If the season ends in two weeks and the team needs at least a month, I’ll look for a way to help with what we have and save development time for a problem people face every day.",
        ],
        [
          "Why I put an investigation on the summer schedule",
          "While planning summer priorities for the 1111 Job Bank app, I compared July and August of the previous year. Completed applications fell faster in August than job views and clicks did.",
          "The numbers couldn’t tell us whether fewer people started an application or more people left one unfinished. I’d check for missing records first, then compare starts and submissions. Fewer starts would lead me to look at whether students were seeing suitable jobs. If starts held steady but the completion rate fell, I’d look at the form and the submission process.",
          "I recommended making short-term jobs easier for students to find in July, investigating where applications dropped off in early August, then adjusting shift recommendations around class schedules as school approached. My manager used the analysis to plan the summer and adjusted development priorities.",
        ],
        [
          "I write down what would bring a deferred idea back",
          "Another proposal was to give “Start right away” a more prominent spot. I couldn’t confirm how many jobs would actually let applicants start within a few days, so I recommended checking the listings first.",
          "For the next discussion, I’d add one line. **If suitable jobs are nearby and students can’t find them, I’d improve search. If there are few suitable jobs to begin with, I’d ask our sales team about bringing in more employers with short-term openings.**",
          "When someone brings new data to the next meeting, I want us to be able to ask whether the reason we held off still stands.",
        ],
      ],
    ]
  },
  campaign: {
    title: ["面對跨部門急件，我怎麼談交期和範圍","How I negotiate scope and deadlines on a rush request"],
    summary: ["收到急件，我先問誰在等、晚一天會耽誤什麼，再談哪些工作可以分批交、原本的計畫要怎麼調。","I ask who’s waiting and what a day’s delay would cost them. Then we can talk about what to deliver in stages and what to move on the original schedule."],
    toc: [["brief","倒推交期","Timing"],["stages","分批交付","Phasing"],["scope","方案取捨","Trade-offs"],["lesson","排程衝突","Conflicts"]],
    reading: [["https://medium.com/how-gipi-learn/how-to-face-a-unreasonable-deadline-9a5f53cb1c22","游舒帆｜如何面對不合理的專案時程","Gipi on unrealistic project deadlines"],["https://subscribe.soking.cc/posts/soking-iffSItcV","Soking｜釐清需求","Soking on clarifying a request"]],
    content: [
      [
        [
          "有人問我「下週五之前能不能做好」，我會想請他從下週五那天開始講。東西交到誰手上？他拿到之後，接著要做什麼？",
          "我喜歡這樣問，因為對方通常比我更清楚那天的安排。直接問「真的有這麼急嗎」，他得先花時間說服我。聊起當天的工作，我們倒是很快就能一起找出哪裡還有調整的空間。",
        ],
        [
          "從對方要用的那一刻，往回算真正的交期",
          "我會把工作從交件那天往前倒推。每一段要花多久、誰要先拿到東西，哪一步過了今天就約不到人，都值得提早問。",
          "假設對方星期五要拿樣品去展覽，我會接著問誰負責運送、什麼時候進場、現場有沒有時間測試。算到最後，可能星期三下午就得把樣品交出去。",
          "也有相反的情況。游舒帆分享過一次專案經驗。主管原本希望整個版本趕快上線，追問下去，近期要用的其實只有其中一項功能。",
          "一個讓我把時間往前抓，另一個讓我有機會把部分工作往後排。光看最初收到的日期，很難分辨是哪一種。",
        ],
        [
          "能分批交的前提，是晚一點還補得回來",
          "我會把每項工作都往後挪一次，看看會發生什麼事。有人會停下來等嗎？有沒有東西一旦錯過，事後就再也拿不到了？",
          "假設活動結束後才要交成效報告，圖表可以下週再做。可是如果報告要比較不同通路帶來的訂單，就得先確認每筆訂單能不能認出來源。等活動結束才發現從來沒留下紀錄，多找幾個人來做報表也補不回來。",
          "**如果同事說「先給我一版就好」，我會把這一版能拿來做什麼、還不能拿來做什麼，一起寫進交接資料。** 這樣即使對方轉手交給另一個部門，接手的人也知道哪些事可以先開始，哪些得等下一次交付。",
        ],
        [
          "提出替代方案時，我會把對方少了什麼也說清楚",
          "在甲尚負責商品化時，營運同事希望兩週內在商城多做一個活動頁，替一批 3D 素材增加曝光。工程團隊手上已經有優先順序更高的專案。",
          "和營運確認後，我知道他們最在意的是趕上這次曝光檔期。我再和工程確認做新頁會影響哪些工作，也把預計刊登的商品、圖片和文案逐一對照既有頁面的欄位。",
          "新做一頁，可以照這次的商品安排版面，代價是得調整開發排程。沿用現有頁面，原專案可以照常進行，營運則得接受既有版面的限制。",
          "我帶著這兩個方案和相關主管討論。營運同意沿用現有頁面，商品在兩週內如期曝光，原專案也沒有延誤。",
        ],
        [
          "兩邊都不能等，我會說明建議誰先做、誰得等",
          "我會先找原專案的負責人，確認少了這幾天，他能不能先做別的部分。可以的話，我會把調整後的交接時間寫清楚。如果對方整組人都得停下來等，這個代價就得讓決定優先順序的人知道。",
          "如果原計畫延一天，客戶就得重新排一週的安裝人力，我傾向保留原交期。反過來，如果原計畫換個順序就能趕上，新需求卻只剩一次曝光機會，我會建議先支援急件。兩邊的負責人仍談不攏，我就把影響和最晚決定時間一起帶給主管。",
          "我現在接急件，最怕自己太快回一句「可以，我來處理」。有時候這句話說出口，就等於替另一個還沒被問過的人答應了延期。",
        ],
      ],
      [
        [
          "When someone asks, “Can you have this ready by next Friday?” I ask them to start with Friday. Who gets it, and what will they do with it next?",
          "I like asking this because they usually know the day’s plans better than I do. If I ask, “Is it really that urgent?” they have to spend time convincing me. Talking through the day helps us find room to adjust the plan together.",
        ],
        [
          "I work backward from when someone needs to use it",
          "I trace the steps back from delivery. How long does each step take? Who needs the first handoff? Is there anyone we have to book today or risk missing altogether?",
          "Suppose a colleague needs a sample for a trade show on Friday. I’d ask who’s shipping it, when setup starts, and whether there’s time to test it on site. We might find we need to hand it over by Wednesday afternoon.",
          "Sometimes we find extra time. Gipi once wrote about a manager who wanted an entire release to go live as soon as possible. A few more questions revealed that only one feature was needed right away.",
          "One conversation moves the handoff earlier. The other lets us move some work later. The original due date alone tells me very little about which way it’ll go.",
        ],
        [
          "I only defer work we can still do later",
          "I imagine pushing each task back and see what would happen. Would someone have to stop and wait? Would we lose something we could never get back?",
          "If a campaign report is due after the campaign ends, the charts can wait until next week. But if the report compares orders by channel, we need to check that we can trace each order to its source. If we discover afterward that we never recorded it, extra hands on the report won’t bring that information back.",
          "**When a colleague says, “Just send me a first version,” I include a note about what they can use it for and what it can’t do yet.** Even if they pass it to another department, the next person knows what can start now and what has to wait.",
        ],
        [
          "I spell out what the other team would give up",
          "At Reallusion, I worked on bringing products to market. Our operations team wanted a new store page within two weeks to promote a collection of 3D assets. Engineering already had a higher-priority project underway.",
          "I checked with operations and learned that hitting the campaign window mattered most. I asked engineering what a new page would displace and checked the proposed products, images, and copy against the fields on an existing page.",
          "A new page would let us design the layout around these products, at the cost of changing the development schedule. Reusing the existing page would keep the original project on track, provided operations could work within the layout.",
          "I took both options to the managers involved. Operations agreed to reuse the page. The products got their planned exposure within two weeks, and the original project stayed on schedule.",
        ],
        [
          "When both teams are in a hurry, I recommend who goes first",
          "I ask the lead on the original project whether the team could work on something else for those few days. If so, I document the revised handoff times. If the whole team would be waiting, whoever sets priorities needs to know that cost.",
          "If a one-day delay would force a client to reschedule a week of installation work, I’d protect the original date. If we can still deliver by changing the order of tasks and the new campaign has just one shot at reaching its audience, I’d support the rush request first. If the two leads still disagree, I tell my manager what’s at stake and when we need a decision.",
          "The answer I’m most careful about giving too quickly is “Sure, I’ll take care of it.” Sometimes I’ve just agreed to a delay on behalf of someone nobody’s asked yet.",
        ],
      ],
    ]
  },
  ai: {
    title: ["用 AI 協助工作，我先想好怎麼查錯","Before I use AI, I decide how to check its work"],
    summary: ["能對照原始資料的工作，我會請 AI 先整理。牽涉到別人答應了什麼，我會回頭找當事人確認。","If I can check the result against a source, I’ll ask AI to organize the material. When someone’s commitment is at stake, I go back to that person."],
    toc: [["commitments","確認承諾","Commitments"],["research","準備訪談","Interviews"],["checking","檢查成本","Review time"]],
    reading: [["https://www.nngroup.com/articles/synthetic-users/","NN/g｜AI 模擬使用者的限制","NN/g on the limits of synthetic users"],["https://www.anthropic.com/research/demystifying-evals-for-ai-agents","Anthropic｜AI 的評估方法","Anthropic on evaluating AI agents"]],
    content: [
      [
        [
          "決定要不要把一件事交給 AI 之前，我會先想像它已經寫完了，現在輪到我簽名。我會打開哪一份資料，確認它寫得對不對？",
          "如果我很快就能答出來，這件事通常值得一試。反過來，如果光是查清楚一段話怎麼來的，就得重聽兩個小時的錄音，我會先請它把每個結論對應到錄音裡的時間。",
          "我也會估一下，萬一它寫錯，有誰會照著這份資料做事。只是我自己明天要看的閱讀摘要，發現問題可以回去翻原文。要讓別人據此排人力、答應交期，我會把每一項承諾核對清楚才交出去。",
        ],
        [
          "先分清楚，哪些只是期待，哪些已經答應了",
          "整理會議紀錄，我特別在意「希望」、「預計」和「確認」這幾個字。把一段十分鐘的討論縮成一句話，很容易順手就把這些字省掉。",
          "假設會議上談的是「業務希望週五出貨，工廠週三回覆能否配合」。如果最後只記下「週五出貨」，客戶可能就會照這個日期去約安裝師傅。",
          "所以我會請 AI 把已經決定的事、仍在等回覆的事分開，每一項附上發言人和對應的原句或時間。**這場會議結束後，能排進行事曆的，是週三找工廠確認。** 等工廠答應，才輪到安排出貨。",
          "如果要反覆用同一套方式整理會議紀錄，我還會多做一次測試。把「工廠週三回覆能否配合」換成「工廠已回覆，可以週五出貨」，看看它能不能把第二句正確歸到已確認。",
          "我會把兩種錯誤都列進檢查項目。把還在談的事當成承諾會出問題，已經定案的事一直掛在待確認，也會拖住下一個要做事的人。",
        ],
        [
          "手上沒有答案時，我讓 AI 幫忙準備問題",
          "我讀過 Nielsen Norman Group 一篇比較 AI 模擬回答與真人訪談的文章。談到線上課程時，AI 認為討論區很有幫助，實際受訪者對討論區的反應卻冷淡得多。",
          "我覺得這是做陌生產品時特別容易踩到的坑。我對這個產業知道得越少，越難聽出一段講得頭頭是道的回答，漏掉了哪些現實條件。",
          "如果是我在規劃課程，我會請 AI 幫我列出學員卡關時可能採取的做法，再請一位真的修過課的人，帶我走一遍上次卡住的經過。當時你先做了什麼？過了多久？最後怎麼解決的？",
          "假如他身邊就坐著一位願意教他的同事，我會接著問，同事不在的那幾天，他怎麼辦？多聽幾個人講自己求助的過程，我才能分辨，他們缺的是一個提問的地方，還是能及時回覆的人。",
        ],
        [
          "我把檢查和重做的時間也算進去",
          "我在 1111 人力銀行寫開發工單時，主管提供了共用的文件架構。我另外提議做兩套 AI 工具，一套把規格畫成流程圖，另一套做出可以實際操作的原型。我整理了產出規則和格式，也分享給其他產品經理參考。",
          "這裡有個麻煩。規格、流程圖和原型都出自同一段文字。原稿寫錯的地方，三份可能錯得一模一樣。我會先對照團隊最後的決議，寫下幾個操作後應該出現的結果，再去試原型，特別看中途取消和失敗重試。",
          "以一份中型工單來說，我估算自己從分析需求、撰寫到檢查，原本約需三天，用了這套做法後約需一天。",
          "現在評估一個新工具，我會算到同事拿到東西、可以接著做事的那一刻。如果我省下兩小時，卻讓接手的人得花半天查哪些內容能信，我會先改交付方式。",
        ],
      ],
      [
        [
          "Before I hand a task to AI, I imagine the draft is done and it’s my turn to sign off. What would I open to check whether it’s accurate?",
          "If I can answer quickly, the task is usually worth trying. If checking one sentence would mean replaying a two-hour recording, I’ll ask for a timestamp with every conclusion.",
          "I also think about who will act on a mistake. For a reading summary I’ll use tomorrow, I can always reopen the original. If people will use the output to schedule staff or promise delivery dates, I verify each commitment before I share it.",
        ],
        [
          "I separate requests from commitments",
          "When summarizing meetings, I pay particular attention to words like “hoping,” “expecting,” and “confirmed.” They’re easy to drop when ten minutes of discussion become one sentence.",
          "Suppose the discussion was “Sales wants to ship on Friday. The factory will let us know on Wednesday whether it can.” If the notes just say “Ships Friday,” the customer might book an installer around that date.",
          "I ask AI to separate decisions from open questions and include the speaker and a quote or timestamp for each. **The calendar entry we can make after this meeting is a Wednesday check-in with the factory.** Scheduling the shipment comes after the factory agrees.",
          "Before reusing this approach for every meeting, I’d run one more test. I’d change “The factory will let us know on Wednesday” to “The factory has confirmed it can ship on Friday” and see whether the second version lands under confirmed decisions.",
          "I check for errors in both directions. Treating a request as a promise can cause trouble. Leaving a settled decision on the open list can hold up the next person, too.",
        ],
        [
          "When I don’t know the answer, I use AI to prepare questions",
          "I read a Nielsen Norman Group article comparing AI-generated responses with interviews with real people. On the subject of online courses, the AI was enthusiastic about discussion forums. The learners the researchers interviewed were far less convinced.",
          "That’s an easy trap to fall into when working on an unfamiliar product. The less I know about an industry, the harder it is to hear what a polished answer leaves out.",
          "If I were planning a course, I’d ask AI to list ways learners might look for help. Then I’d ask someone who took the course to walk me through the last time they got stuck. What did you try first? How long did it take? How did you resolve it?",
          "If a helpful colleague sat next to them, I’d ask what they did on days that colleague was away. After listening to several learners, I’d have a better sense of whether they needed a place to ask questions or someone who could answer in time.",
        ],
        [
          "I count the time spent checking and redoing work",
          "At 1111 Job Bank, my manager provided a shared template for development tickets. I proposed two AI tools, one to turn specifications into flowcharts and another to build interactive prototypes. I defined the generation rules and output formats and shared them with other product managers.",
          "There’s a catch. The spec, the flowchart, and the prototype all start with the same text. All three can be wrong in exactly the same way. I check the team’s latest decisions and write down the results I expect before trying the prototype. I pay particular attention to canceling partway through and retrying after a failure.",
          "For a medium-sized ticket, I estimate that my own time for analysis, writing, and review went from about three days to one.",
          "When I evaluate a new tool, I keep counting until my colleague has what they need to start work. If I save two hours and they spend half a day figuring out what to trust, I’ll change how I hand things over.",
        ],
      ],
    ]
  },
}
