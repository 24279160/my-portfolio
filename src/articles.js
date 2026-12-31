import {fieldArticles} from './fieldArticles.js'

// Each language opens with an introduction, followed by sections in TOC order.
export const articles = {
  ...fieldArticles,
  prd: {
    "title": [
      "從需求到驗收，我怎麼決定 PRD 要寫多細",
      "How I decide how much detail a PRD needs"
    ],
    "summary": [
      "需求還在討論時，我先寫清楚要改善什麼。到了驗收，連按下「返回」後該保留哪筆資料，都要有答案。",
      "Early in a project, I write down what needs to improve. By the time we test, the spec should tell us exactly which data to keep when someone taps Back."
    ],
    "toc": [
      [
        "scope",
        "範圍與目標",
        "Scope"
      ],
      [
        "handoff",
        "釐清規則",
        "Rules"
      ],
      [
        "acceptance",
        "驗收條件",
        "Acceptance"
      ]
    ],
    "reading": [
      [
        "https://subscribe.soking.cc/posts/soking-prd",
        "Soking｜產品需求文件該寫到什麼程度",
        "Soking on how much detail a PRD needs"
      ],
      [
        "https://subscribe.soking.cc/posts/soking-prd-2",
        "Soking｜PRD 的閱讀體驗",
        "Soking on making PRDs easier to read"
      ]
    ],
    "content": [
      [
        [
          "寫產品需求文件（PRD）時，我常用一個問題決定哪些細節要早點談。**這件事晚一週才決定，誰得重做手上的工作？**",
          "以選擇清單來說，選項旁邊的勾號放左邊還是右邊，可以等設計稿出來再看。但勾選的當下就要儲存，還是等使用者按下確認才儲存，會影響工程怎麼處理資料，也會改變測試的做法。這件事就值得先談。"
        ],
        [
          "先寫清楚，使用者在哪一步做了重複的事",
          "Soking 在談 PRD 的文章裡提醒，寫文件的人自己也是讀者。這點對我很實用。幾輪討論下來，每個部門都有想加的功能。回頭讀第一段，我希望還能說清楚，原來是哪一步讓使用者感到麻煩。",
          "我在 1111 人力銀行負責求職 App 的 AI 履歷健檢流程和規格。這個功能會根據求職者想應徵的工作，提供修改履歷的建議。當時從履歷列表點進健檢，明明已經選好一份履歷，進入下一步卻得再選一次。",
          "我提出直接帶入剛才點的履歷，在視窗內顯示名稱。至於要拿哪份工作來比對，同一份履歷可能有好幾個用途，還是得讓求職者自己決定。因此我也規劃了從「我的收藏」選擇職缺的方式，省去重新搜尋的步驟。",
          "**兩個看起來很像的選擇，一個可以省，一個得留。** 我的判斷依據是，上一步的操作已經告訴我們什麼？還有哪些事只有使用者知道？"
        ],
        [
          "「選了職缺」是勾選，還是已經確認？",
          "Soking 另一篇談文件閱讀體驗的文章，提到同一件事換了幾個動詞，讀者就得猜它們各自代表什麼。整理規格時，我也會反過來檢查，有沒有把兩個不同的動作用同一個詞帶過。",
          "拿收藏清單來說，求職者原本選好「產品經理」，又進去勾了「專案經理」。寫到「使用者選擇新職缺後，更新健檢目標」，還有一個問題沒回答。他現在直接按返回，原來的職缺還在嗎？",
          "這時我會把「選擇」拆成「暫選」和「確認」。勾選只改變清單裡的暫選項目，按下「選擇職缺」才更換健檢目標。確認前返回，原來的目標就留著。",
          "要說明從哪個入口進來、取消後回到哪裡，我會畫流程圖。要釐清資料何時更新，我把操作前後的值並排列出來。至於求職者能不能看懂自己還差一步才完成改選，就要放進原型，觀察他勾選後接著做什麼。"
        ],
        [
          "驗收時，除了看畫面，還要核對送出的資料",
          "下面的示範只改變最後一個動作。先按「返回」，再試一次「選擇職缺」。兩次都勾了專案經理，第一次啟動健檢應該沿用產品經理，第二次才改成專案經理。",
          "我會分開核對兩件事。視窗裡顯示哪份職缺？啟動健檢時，系統實際送出哪份職缺？畫面可能已經恢復成產品經理，送出的資料卻還留著專案經理。求職者收到建議時，才會發現分析的方向不對。",
          "**我判斷規格寫得夠不夠細，會看沒參加討論的人，能不能只靠文件說出這兩次操作各自該得到什麼結果。** 答案有分歧時，先查當初的決議。規則漏寫了就補上，還沒定案的地方則留給團隊確認。"
        ]
      ],
      [
        [
          "When I write a product requirements document (PRD), one question helps me decide which details to settle early. **If we wait a week to decide this, who will have to redo their work?**",
          "Take a list of options. We can look at the design before deciding which side the checkmark belongs on. But should the app save a choice the moment someone checks a box, or wait for confirmation? That affects how engineers handle the data and how QA tests the feature. I want an answer early."
        ],
        [
          "Start with the step people have to repeat",
          "In an essay on PRDs, Soking points out that the writer is also a reader. I find that useful after several rounds of discussion, when every team has a feature to add. I want to be able to reread the first paragraph and remember exactly where people ran into trouble.",
          "At 1111 Job Bank, I worked on the flow and wrote the specs for AI résumé reviews in the job search app. The service suggests changes to a résumé based on the job someone wants. When applicants launched a review from their résumé list, they had to select the same résumé a second time.",
          "I proposed carrying the selected résumé into the review window and showing its name. The job was a different matter. One résumé could suit several roles, so applicants still needed to choose which one to target. I also designed a way to pick a saved job without having to search again.",
          "**Two similar choices, but only one was redundant.** What had the previous action already told us? What could only the applicant know?"
        ],
        [
          "Does “selected” mean checked or confirmed?",
          "In another essay, Soking describes how using different verbs for the same action can confuse a reader. I also check for the reverse problem. Have I used one word for two different actions?",
          "An applicant has confirmed Product Manager, reopens Saved jobs and checks Project Manager. A line like “Update the review target when the applicant selects a new job” leaves an important question open. What happens if they tap Back now?",
          "I distinguish a tentative choice from a confirmed one. Checking a box changes only the selection inside the list. Tapping Select job updates the target. Going back without confirming keeps the original job.",
          "A flowchart shows how applicants reach the list and where they return when they cancel. A side-by-side comparison of values shows when the data changes. To learn whether applicants realize they still need to confirm, I’d watch what they do after checking a box in a prototype."
        ],
        [
          "Check what the service receives as well as what the screen shows",
          "In the example below, change only the last action. Try Back, then Select job. Both times the applicant checked Project Manager. The first review should use Product Manager. Only the second should use Project Manager.",
          "I check two things separately. Which job does the window display? Which job does the app send when the review starts? The screen could switch back to Product Manager while the app still sends Project Manager. The applicant might only notice when the advice comes back for the wrong role.",
          "**The spec has enough detail when someone who missed the discussion can read it and predict both outcomes.** When people disagree, I check what we decided. I fill in any missing rules and bring unresolved questions back to the team."
        ]
      ]
    ]
  },
  wire: {
    "title": [
      "規劃商品組合，我從買家最難做的選擇開始",
      "How I decide what to bundle"
    ],
    "summary": [
      "把商品配成一套，能省下挑選的功夫，也可能讓買家多花錢。我會先看他手上有什麼、接下來要做什麼。",
      "A kit can save buyers time or make them pay for things they already own. I start with what they have and what they want to do next."
    ],
    "toc": [
      [
        "bundle",
        "初購與回購",
        "Repeat buyers"
      ],
      [
        "scenes",
        "使用習慣",
        "Use cases"
      ],
      [
        "characters",
        "組合取捨",
        "Bundling"
      ],
      [
        "sales",
        "選購測試",
        "Testing"
      ]
    ],
    "reading": [
      [
        "https://www.dji.com/support/product/mic-mini",
        "DJI｜Mic Mini 收音組合",
        "DJI Mic Mini recording kits"
      ],
      [
        "https://www.shopify.com/ie/blog/price-bundling",
        "Shopify｜商品組合與定價",
        "Shopify on bundling and pricing"
      ]
    ],
    "content": [
      [
        [
          "一批商品可以整套賣，也可以拆成三款。我最在意的是，拆開之後，買家看一眼就知道哪款適合自己，還是得把三份清單從頭比到尾？",
          "Shopify 在介紹組合定價時提到，搭配得當的套組能省下逐件挑選的時間。這讓我想到兩種很不一樣的麻煩。一種是擔心漏買，回去才發現少了零件。另一種是明明只缺一樣，卻得把整套買回去。"
        ],
        [
          "經常一起使用，有必要每次都一起買嗎？",
          "拿充電電鑽來說，第一次買的人要裝層架，卻得先弄懂電池規格，還要確認充電器能不能用。把這三樣配好，對他最有用的地方可能是回家就能開工。",
          "已經有相容電池和充電器的人，看到同一套組，算的卻是多花多少錢買了兩樣用不到的東西。這時候，即使套組打了折，保留單機選項仍然有價值。",
          "所以看到兩樣商品經常一起賣出，我會再把第一次購買和回購的紀錄分開看。整套主要賣給誰？回來買的人通常補哪一樣？弄清楚這點，才知道新增一個單品選項能幫到多少人。"
        ],
        [
          "用買家答得出來的問題，區分不同組合",
          "知道買家手上有什麼，下一步還要看他準備怎麼用。第一次挑無線麥克風，很難光看「入門」和「進階」就知道該買哪一款。「平常有幾個人一起錄音？」就容易回答得多。",
          "DJI 介紹 Mic Mini 時，把一支發射器搭一支接收器的組合列給單人錄音的創作者，兩支發射器的套組則適合雙人收音。買家先依人數縮小範圍，再去核對相機相容性與續航時間。",
          "**我喜歡這個例子的地方，是買家還不熟悉產品，就已經知道自己該從哪一款看起。** 回頭看我在甲尚參與的 3D 動作商品企劃，也能用同樣的方式檢查。創作者看著手上的分鏡，能找到這一幕要用的動作嗎？"
        ],
        [
          "銷售資料讓我們考慮拆包，拍攝場景決定怎麼拆",
          "Wire Stunts 是一批能套用到 3D 角色身上的特技動作。最初我們考慮做成一個大套組。和營運經理討論時，得知近期商城的大套組銷售表現偏弱，我們才開始評估拆成單價較低的商品。",
          "這項資訊能提醒我們重新考慮大套組，卻沒告訴我們哪些動作該放在一起。光把數量平均分成三份，一位要拍特勤攻堅的創作者，可能還得逐包查看有沒有翻牆和垂降。",
          "團隊最後依格鬥、特勤和爆炸三種場景拆分。我負責規劃各款收錄的內容、命名與商品頁展示，營運經理負責定價。以特勤這款為例，頁面分開展示從地面攀上外牆和從高處垂降的動作，讓創作者依鏡頭需要挑選。三款商品都如期上架。"
        ],
        [
          "買家選錯時，先看他在哪一步猶豫",
          "現在回頭看這三張商品圖，我想用一段分鏡測試買家能不能選對商品。先把價格遮住，讓創作者看這個任務。角色要從屋頂沿繩索降到窗口，他會先打開哪一款？進去之後，哪段示範讓他確定可以用在這個鏡頭？",
          "第一步就選不出來，值得重看名稱和封面。找得到特勤那一款，卻看不出角色從哪裡出發、在哪裡落腳，就該補上完整的垂降示範。看完示範覺得合用，看到價格才改變主意，再追問他還需要套組裡的哪些動作。",
          "這樣每次就只改最讓人猶豫的地方，再讓另一位創作者試一次相同的任務，看看他能不能找到合用的動作，說出選它的理由。"
        ]
      ],
      [
        [
          "We could sell a collection as one large bundle or split it into three packs. My first question is whether buyers could spot the right pack at a glance or would have to compare three lists from top to bottom.",
          "Shopify’s guide to bundle pricing points out that a well-chosen kit saves shoppers the time of picking out individual items. That brings two very different frustrations to mind. One is getting home and finding a part missing. The other is paying for a whole kit when you only need one piece."
        ],
        [
          "Do things we use together always belong in the same purchase?",
          "Take a cordless drill. Someone buying their first one to put up shelves has to work out which battery fits and whether the charger works with it. The best part of a three-piece kit might be getting straight to work when they get home.",
          "A buyer with a compatible battery and charger sees the same kit and starts adding up the cost of two items they already own. Even with a discount on the kit, there’s a case for selling the drill on its own.",
          "When two items often sell together, I’d split the records into first and repeat purchases. Who buys the kit? What do returning customers typically need? The answers help me estimate how many buyers an individual option could serve."
        ],
        [
          "Distinguish the options with a question buyers can answer",
          "Once I know what buyers own, I want to know how they plan to use it. A first-time microphone buyer might struggle to choose between “beginner” and “advanced.” They can probably answer “How many people do you usually record at once?”",
          "DJI describes the Mic Mini kit with one transmitter and one receiver as a fit for solo recording. The two-transmitter kit suits two speakers. Buyers can narrow down the options by headcount before checking camera compatibility and battery life.",
          "**I like that a newcomer to the product already knows where to start.** Looking back at my work on 3D motion packs at Reallusion, I can apply the same test. Can an artist look at a storyboard and find the movements for that scene?"
        ],
        [
          "Sales prompted us to rethink the bundle. Scenes guided the split.",
          "Wire Stunts is a collection of stunt movements that artists can apply to 3D characters. We initially considered one large pack. When the operations manager told me that large bundles had been selling poorly in the store lately, we started exploring smaller packs at lower individual prices.",
          "Sales gave us a reason to reconsider the bundle but little guidance on which movements belonged together. Dividing the collection into thirds could still leave someone animating a tactical entry searching every pack for wall climbs and rappels.",
          "Our team grouped the movements into fights, tactical operations and explosions. I planned the contents, names and product pages. The operations manager set prices. For the tactical pack, the page shows climbing a wall and rappelling from above separately, so artists can match the movement to a shot. All three packs launched on schedule."
        ],
        [
          "Watch where buyers hesitate",
          "Here’s how I’d test the three product images above. I’d hide the prices and give an artist a storyboard showing a character descending by rope from a rooftop to a window. Which pack would they open first? Which preview would convince them the motion fits the shot?",
          "A difficult first choice would lead me to revisit the titles and cover images. If the artist found the tactical pack but couldn’t see where the character started or landed, I’d show the full descent. If the motion looked right and the artist hesitated only after seeing the price, I’d ask which other movements in the pack they needed.",
          "That’s how I’d review the pages today. I’d change the part that caused the most hesitation, then give another artist the same task and see whether they could find a suitable motion and explain their choice."
        ]
      ]
    ]
  },
  summer: {
    "title": [
      "投遞量下滑時，我怎麼安排暑期開發順序",
      "How a drop in applications shaped my summer priorities"
    ],
    "summary": [
      "八月投遞量降得比瀏覽量快。我怎麼判斷該先改善健檢入口，還是讓「立即上工」更顯眼？",
      "Applications fell faster than job views in August. Should we simplify résumé reviews or give “Start right away” more visibility?"
    ],
    "toc": [
      [
        "signals",
        "驗證原因",
        "Evidence"
      ],
      [
        "priorities",
        "延後的代價",
        "Cost of delay"
      ],
      [
        "summer-plan",
        "暑期策略",
        "Summer plan"
      ],
      [
        "decision",
        "開發取捨",
        "Trade-offs"
      ]
    ],
    "reading": [
      [
        "https://baymard.com/research-articles/ecommerce-checkout-usability-report-and-benchmark",
        "Baymard｜結帳流程研究",
        "Baymard on checkout usability"
      ],
      [
        "https://baymard.com/blog/cart-abandonment-rate",
        "Baymard｜放棄購物車的原因",
        "Baymard on cart abandonment"
      ]
    ],
    "content": [
      [
        [
          "在 1111 人力銀行規劃求職 App 的暑期策略時，我注意到一個落差。前一年從七月到八月，職缺瀏覽和點擊都減少了，成功投遞履歷的次數卻降得更快。",
          "學生看到的班別跟自己有空的時段對不上，可能連「我要應徵」都沒點。另一個人選好職缺，卻在送出履歷時遇到錯誤。報表上都少了一次投遞，產品團隊該先改哪裡？"
        ],
        [
          "同一個數字，能不能想出兩種解釋？",
          "這也是我讀 Baymard 購物車研究時特別注意的地方。受訪者把商品放進購物車後沒有結帳，有人還在比價，有人嫌運費太高，也有人覺得結帳太麻煩。",
          "想知道縮短結帳流程有沒有用，得先分清楚這幾種人。對一位加上運費就超出預算的顧客來說，少填兩個欄位，總價還是一樣。",
          "回到求職 App，我想先分清楚的是，**八月開始應徵的次數有沒有減少？已經開始的應徵，有多少比例順利送出？**",
          "要回答這兩個問題，得先確認兩個月的紀錄都完整，重複點擊也用相同方式計算。接著把每次開始應徵和後續的送出結果配對，才能算出完成比例。",
          "開始應徵的次數減少，完成比例卻差不多，值得先查的是學生看到了哪些職缺、班別合不合適。開始的次數相近，完成比例卻下降，就要去看大家停在哪一欄、送出時有沒有出錯。"
        ],
        [
          "這項改動晚一個月，誰會受影響？",
          "暑期打工有個很實際的限制。七月能做滿兩個月的班，到了八月底，學生手上可能只剩一兩週空檔。等到短期職缺更容易找了，工作時段也未必還合適。",
          "排優先順序時，我會把預計能上線的日期，跟使用者還需要這項功能的時間放在一起看。趕不上檔期的改動，可以先評估用既有的推薦位置呈現短期職缺，替開發團隊留時間查清楚投遞減少的原因。"
        ],
        [
          "把暑期打工和畢業求職分開規劃",
          "當時手上的資料有個限制。瀏覽、點擊和成功投遞都能比較七、八月，兼差打工職缺數卻只有八、九月可比。八月和九月的職缺數差不多，無法說明七月到八月之間，學生能選的工作有沒有變少。",
          "暑假也碰上畢業季。學生找打工，在意的是能排幾週班。剛畢業、準備找正職的人，可能已經收藏了幾份工作，卻不確定履歷該強調哪段專案經驗。工作一段時間後回來求職的人，則可能還沒補上這段期間的經歷。",
          "我在暑期提案裡把這些需求分開處理。七月先讓學生找到合適的班別，八月把履歷準備也排進來。至於去年八月的投遞量為什麼下降，光看總數還無法判斷。"
        ],
        [
          "為什麼優先改善健檢入口，暫緩調整「立即上工」？",
          "主管採用這份分析作為暑期規劃的依據。我在安排開發的優先順序時，除了看需求出現的時間，也考量團隊手上有多少證據，能確定改動會解決哪個問題。",
          "以列為 P1 的 AI 履歷健檢入口為例，求職者剛從一份履歷點進健檢，系統又要他選一次履歷。我在 App 裡能直接重現這個問題，也能和工程師確認如何省去這一步。至於求職者看完建議後有沒有修改履歷、投遞職缺，還需要另外追蹤。",
          "另一個提案是把「立即上工」放到更顯眼的位置。當時還不清楚有多少工作能在幾天內報到，所以我建議先核對職缺。",
          "下次討論這個提案，我會挑一個地區，限定學生有空的時段，先找出確實能在幾天內報到的工作，再用相同條件到 App 搜尋。",
          "**明明有合適的工作，搜尋結果卻很難找到，才值得優先調整入口或排序。** 連可選的工作都很少，就得先和業務討論，哪些企業還能提供符合條件的班別。"
        ]
      ],
      [
        [
          "While planning summer priorities for the 1111 Job Bank app, I noticed a gap in the previous year’s figures. Job views and clicks fell from July to August, but completed applications fell more sharply.",
          "A student who can’t work the available shifts might never tap “Apply.” Another applicant might fill out the form and get an error on submission. Both leave without applying. Where should the team start?"
        ],
        [
          "Can two different explanations fit the numbers?",
          "A detail in Baymard’s research on shopping carts caught my attention. Among people who left items in their carts, some were comparing prices, some thought shipping cost too much, and others found checkout too complicated.",
          "It matters which group we’re trying to help. Removing two fields from checkout leaves the total unchanged for someone whose order went over budget once shipping was added.",
          "For our app, that led to two questions. **How did the number of application starts change in August? What share of those applications went through?**",
          "First I’d check for gaps in both months’ records and make sure repeat taps counted the same way. Then I’d match each application start to its outcome to see how many applications went unfinished.",
          "Fewer starts with a steady completion rate would lead me to look at the jobs students saw and whether the shifts fit their schedules. With similar starts and a lower completion rate, I’d look for fields where people stopped and errors they saw when submitting."
        ],
        [
          "Who would lose out if we waited a month?",
          "A student who can work for two full months in July may have just a week or two free by late August. By the time we make a job easier to find, the shift may no longer fit.",
          "I compare the earliest release date with the period when people still need the change. If a new feature would miss the summer hiring window, one option is to highlight short-term roles in an existing section while the team investigates the drop in applications."
        ],
        [
          "Planning for summer jobs and graduate hiring",
          "We had July and August data for views, clicks and submissions. For part-time job listings, we could only compare August and September. A steady number of openings over those two months told us little about how many options students had lost or gained since July.",
          "Students looking for summer jobs in July need to know how many weeks they can work. Recent graduates may already have saved a few full-time openings but be unsure how to describe a project on their résumé. People returning to the app after time in a job may need to add their latest experience.",
          "I proposed making shifts easier to find in July and adding résumé support to the August plan. The total number of applications alone couldn’t tell us why submissions had fallen the previous August."
        ],
        [
          "Why prioritize résumé reviews and wait on “Start right away”?",
          "My manager used this analysis in summer planning. To recommend what to build first, I considered when people needed each change and how clearly we could identify the problem it would solve.",
          "The AI review entry point was a P1 priority. I could reproduce the issue in the app. Applicants tapped a résumé and immediately had to select it again. I could work with engineering to remove that step. Whether applicants edited their résumé and applied after reading the report was a separate question to measure.",
          "Another proposal was to make “Start right away” easier to spot. I recommended checking the listings first because we didn’t know how many jobs let applicants start within days.",
          "To revisit the idea, I’d pick a neighborhood and a time slot that students could work. I’d identify jobs they could actually start within days, then search for those jobs in the app using the same criteria.",
          "**When suitable openings exist but are hard to find, I’d prioritize where they appear and how we rank them.** When few jobs qualify, I’d talk to our sales team about employers who could offer shifts that fit."
        ]
      ]
    ]
  },
  campaign: {
    "title": [
      "面對跨部門急件，我怎麼談交期和範圍",
      "How I negotiate scope and deadlines on a rush request"
    ],
    "summary": [
      "活動頁要在兩週內上線，工程還有更急的專案。我逐一核對商品、圖片和文案，提議沿用舊版型。",
      "We had two weeks to launch a campaign page. I checked that the products, images and copy fit an existing layout so engineering could stay on schedule."
    ],
    "toc": [
      [
        "brief",
        "倒推交期",
        "Timing"
      ],
      [
        "stages",
        "分批交付",
        "Phasing"
      ],
      [
        "scope",
        "方案取捨",
        "Trade-offs"
      ],
      [
        "lesson",
        "排程衝突",
        "Conflicts"
      ]
    ],
    "reading": [
      [
        "https://medium.com/how-gipi-learn/how-to-face-a-unreasonable-deadline-9a5f53cb1c22",
        "游舒帆｜如何面對不合理的專案時程",
        "Gipi on unrealistic project deadlines"
      ],
      [
        "https://subscribe.soking.cc/posts/soking-iffSItcV",
        "Soking｜釐清需求",
        "Soking on clarifying a request"
      ]
    ],
    "content": [
      [
        [
          "「兩週內能不能多做一個活動頁？」我在甲尚負責商品化時，營運同事想趁下一個檔期，讓一批 3D 素材在商城多一些曝光。當時工程團隊手上已經有優先順序更高的專案。",
          "從頭做一頁要花多少時間，工程可以估。另一個問題得先找營運談。**檔期開始那天，顧客在商城裡要能看到什麼、做到什麼？** 這會影響我接下來找工程討論的範圍。"
        ],
        [
          "從活動開始那天，往回找出誰先需要這一頁",
          "游舒帆在談專案時程時舉過一個例子。主管要求整個版本提早上線，真正趕著要用的功能可能只有一項。只要先弄清楚是哪一項，團隊就能重新討論這次要交多少。",
          "我覺得還可以多問一步。就算確認了只要一個頁面，同事說的「兩週後要用」，指的是活動當天要開放瀏覽，還是幾天前就得把連結交給負責宣傳的人？",
          "兩個日期都值得記下來。前者決定顧客何時看得到商品，後者決定同事能不能照計畫把消息發出去。"
        ],
        [
          "第一批交出去的東西，能讓誰開始工作？",
          "拿活動頁的交接來說，準備宣傳文案的人，拿到確定的商品名稱和圖片，就能先寫介紹。負責寄送電子報的人，要測試信裡的按鈕，還需要一個打得開的網址。",
          "所以「頁面先給一版」這句話，我習慣再補上用途和確認時間。交接時可以這樣寫。",
          "**「商品名稱和主圖已確認，可以排版。活動連結還在測試，明天下午三點前回覆測試結果，確認後再發信。」**",
          "判斷能不能分批交付，我看的是下一位同事拿到這批內容後，能獨立完成哪一件事。還得等的部分，也要讓他知道什麼時候能確認。"
        ],
        [
          "沿用活動頁，營運得接受哪些限制？",
          "回到甲尚這次的需求。和營運確認後，我知道最重要的是讓這批商品趕上檔期。我再和工程確認人力安排，以及新做一頁會影響原專案的哪些工作。",
          "我把這次要放的商品、圖片和文案，逐一對照過去用過的活動頁。沿用這一頁就能調整內容，工程也能維持原本的排程。代價是商品怎麼排列、每個位置能放哪些資訊，都受現有版型限制。",
          "我向相關主管提出沿用活動頁的做法，一起討論兩個專案的優先順序。營運接受這個方案，團隊在兩週內讓活動上線，原專案也如期推進。"
        ],
        [
          "什麼情況下，我會重新考慮插單？",
          "這次能沿用舊頁面，有個前提。營運要曝光的商品，都能用現有版型清楚呈現。",
          "再想一種情況。活動主打的商品需要讓顧客比較幾種方案，舊版面卻連差異都放不下。這時即使如期上線，顧客還是很難做選擇。我會先和營運確認，哪些差異一定要在頁面上看得到，再和工程估算只補這一段要花多久。",
          "只要需要挪動其他人的工作，我就會找原專案負責人核對，哪一項交付會延後、誰得停下來等。兩邊仍有衝突時，把各自會錯過的機會、我的建議和最晚決定時間，一起交給主管判斷。",
          "**有時候，回一句「可以，我來處理」，就等於替一個還沒參與討論的人答應了延期。**"
        ]
      ],
      [
        [
          "“Can we add a campaign page within two weeks?” At Reallusion, I worked on bringing products to market. Our operations team wanted more visibility for a collection of 3D assets during an upcoming promotion. Engineering already had a higher-priority project underway.",
          "Engineering could estimate how long a new page would take. I had a question for operations first. **What should customers be able to see and do in the store on launch day?** The answer would shape my conversation with engineering."
        ],
        [
          "Work backward from launch day to the first handoff",
          "In an article on tight deadlines, Gipi describes a manager asking to bring an entire release forward. One feature might be all the manager needs right away. Identifying that feature gives the team room to rethink the scope.",
          "I take that question one step further. Even when everyone agrees on a single page, what does “in two weeks” mean? Does the page need to go live on launch day, or does someone need a working link several days earlier to prepare the announcement?",
          "I keep both dates in view. One determines when customers can see the products. The other determines whether the team can send the announcement on time."
        ],
        [
          "What can the next person do with the first delivery?",
          "Consider two people working on a campaign. A copywriter can start drafting product descriptions with approved names and images. The person testing the buttons in an email also needs a working URL.",
          "That’s why I specify what the next person can do with an early handoff and when they’ll hear back. A handoff note might read like this.",
          "**“Product names and lead images are approved. You can lay out the email now. We’re testing the link and will have the result by 3 p.m. tomorrow. Please wait for confirmation before sending.”**",
          "My test for splitting a delivery is whether the next person can finish a specific task with what they have. They also need to know when to expect confirmation on anything still pending."
        ],
        [
          "What would operations give up by reusing a page?",
          "At Reallusion, I confirmed with operations that the priority was getting the collection in front of customers during the promotion. I checked staffing with engineering and asked which parts of the existing project a new build would affect.",
          "I compared the products, images and copy against the fields on a previous campaign page. We could update the content and keep engineering on schedule. Operations would have to work within the existing layout, including where products sat and how much information each slot could hold.",
          "I proposed reusing the page to the managers involved, and we discussed the priorities of both projects. Operations agreed. The campaign went live within two weeks, and the original project stayed on schedule."
        ],
        [
          "When would I reconsider moving the new work ahead?",
          "Reusing the page worked because the existing layout could present the featured products clearly.",
          "Consider a different campaign where customers need to compare several options and the old layout has no room for the differences. Even an on-time launch would leave customers struggling to choose. I’d identify the essential comparisons with operations and get an estimate for adding just that section.",
          "Before moving anyone else’s work, I’d check with the original project lead to find out which delivery would slip and who would be waiting. If the conflict remained, I’d take both consequences, my recommendation and the latest decision date to the managers involved.",
          "**Sometimes “Sure, I’ll take care of it” amounts to accepting a delay on behalf of someone who hasn’t even joined the conversation.**"
        ]
      ]
    ]
  },
  ai: {
    "title": [
      "用 AI 協助工作，我先想好怎麼查錯",
      "Before I use AI, I decide how to check its work"
    ],
    "summary": [
      "AI 在初稿裡加了一項沒討論過的功能。我依照團隊決議列出每一步的預期結果，再逐項測試原型。",
      "An AI draft added a feature we’d never discussed. I used our team’s decisions to list what should happen at each step, then tested the prototype."
    ],
    "toc": [
      [
        "commitments",
        "確認承諾",
        "Commitments"
      ],
      [
        "research",
        "準備訪談",
        "Interviews"
      ],
      [
        "checking",
        "檢查成本",
        "Review time"
      ]
    ],
    "reading": [
      [
        "https://www.nngroup.com/articles/synthetic-users/",
        "NN/g｜AI 模擬使用者的限制",
        "NN/g on the limits of synthetic users"
      ],
      [
        "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
        "Anthropic｜AI 的評估方法",
        "Anthropic on evaluating AI agents"
      ]
    ],
    "content": [
      [
        [
          "「業務希望週五出貨，工廠週三才會回覆。」這句話出現在會議紀錄裡，你會把哪一天排進行事曆？",
          "拿這句話試寫摘要，很容易看出我在意的地方。寫成「週五出貨」，日期看起來清楚，客服卻可能直接通知客戶安排收貨。工廠連能不能配合都還沒答覆。",
          "我評估一件工作適不適合交給 AI，通常先看兩件事。**手上有什麼資料能核對答案？下一個人拿到答案後會做什麼？** 這兩個問題會影響我要查到多細，也會決定哪些事還得找人談。"
        ],
        [
          "同一場會議，先分清楚誰答應了什麼",
          "回到剛才的示例。週五是業務期待的日期，週三才是工廠預計回覆的時間。此刻能安排的是週三追蹤回覆，出貨日先留在待確認事項。",
          "所以在整理會議紀錄時，我把已決定的事和待確認的事分開，每一項都留著發言人和原句或錄音時間。遇到會牽動排程的決定，先回去聽那段討論。兩邊說法還有落差，就找負責人確認，再把日期交給接手的人。",
          "整理一次可以逐句核對。準備把這個方法做成固定流程時，還要知道規則改完後，有沒有把原本寫對的內容也改壞。",
          "Anthropic 在介紹 AI 評估方法時，建議同時測試某個行為應該發生和不該發生的情況。拿剛才的句子來試，只改工廠的回覆，換成「工廠已確認週五可以出貨」。這次，週五就應該出現在已確定的行程裡。",
          "兩句都列為待確認，表面上很謹慎，卻會讓客服錯過通知客戶的時間。把兩個版本放在一起測，才能知道這套規則能不能分辨承諾。"
        ],
        [
          "沒有原始資料可查，下一步是去問人",
          "會議紀錄還有錄音可以重聽。規劃一個從沒接觸過的產品時，AI 對使用者的描述要拿什麼來核對？",
          "Nielsen Norman Group 用線上課程做過比較。AI 模擬的學員說，參與討論區能加深理解，也能認識其他人。研究中多數真實學員卻很少使用討論區，覺得互動不自然，幫助也有限。",
          "讀到這裡，我想到的是訪談要從哪裡開始。直接問「討論區對你有幫助嗎？」已經把討論區放進對方的答案裡。換成「上次上課碰到聽不懂的地方，你接著做了什麼？」才有機會聽到他真正的做法。",
          "接著追問「你等了多久？」或「最後怎麼解決的？」",
          "有人想找到過去的解答，有人需要當下就有人回覆。前者值得先看看既有內容好不好找，後者還得釐清誰能回覆、多久能回覆。這些都是要帶進訪談確認的方向。"
        ],
        [
          "把核對和重做的時間算進去",
          "在 1111 人力銀行做產品規劃時，我曾遇過 AI 多寫了一項沒討論過的功能。這類錯誤最容易在比對文件時被忽略，因為規格、流程圖和原型可能沿用同一份初稿。",
          "我把核對的順序往前移。先用初稿確認範圍，從團隊決議列出操作後應該發生的結果，再照著這些條件試原型。遇到取消或重試，就多走一步，看看回到原畫面後留下了哪些資料。",
          "**三份文件互相吻合，只能說明它們寫得一致。** 真正要核對的是當初大家答應做什麼。要是每次都得重新翻完整份會議紀錄，我會先把決議的出處補進初稿，再評估這套做法省下多少時間。"
        ]
      ],
      [
        [
          "“Sales wants to ship on Friday. The factory will let us know on Wednesday.” Which date belongs on the calendar?",
          "Consider what happens if an AI summary says “Ship on Friday.” Support might tell the customer to arrange delivery. Nobody at the factory has confirmed that the order can leave on Friday.",
          "Before I delegate a task, I ask two questions. **What can I check the answer against? Who will act on it?** Those answers determine how thoroughly I review the result and when I need to speak to someone."
        ],
        [
          "Separate a requested date from a commitment",
          "In this example, Friday is a request. Wednesday is when the factory expects to respond. I can schedule a follow-up for Wednesday and leave the shipping date open.",
          "I keep decisions and open items separate in meeting notes. Each item retains a speaker and a quote or a timestamp. When a decision affects a schedule, I listen to the relevant passage. If the accounts differ, I check with the owner before passing on a date.",
          "For a one-off summary, I can check each line. To reuse the process, I also need to know whether a new instruction broke something that previously worked.",
          "Anthropic recommends testing situations where an action should occur alongside those where it should not. Change just one detail in the example. “The factory has confirmed it can ship on Friday.” Friday now belongs on the confirmed schedule.",
          "Marking both dates as tentative might seem cautious, but support could miss the chance to notify the customer. Checking both versions tells me whether the instruction distinguishes a request from a commitment."
        ],
        [
          "When the evidence is missing, talk to people",
          "I can replay a meeting recording. What can I use to check a plausible claim about people who use a product I barely know?",
          "Nielsen Norman Group compared a simulated learner with people taking self-paced online courses. The AI described discussion forums as useful for understanding material and meeting others. Most actual participants reported little use for the forums and found the exchanges contrived.",
          "That example changes how I would open an interview. “Was the forum helpful?” puts the forum in the learner’s mind. “What did you do the last time a lesson stopped making sense?” leaves room for their own account.",
          "I can then ask how long they waited and what finally helped. Someone looking for an existing explanation might need better search. Someone who needs an immediate reply raises questions about availability and response times. Those are possibilities to check in interviews."
        ],
        [
          "Count the time it takes to review and redo the work",
          "At 1111 Job Bank, I saw AI add an unrequested feature to a draft. An error like that can survive a comparison of the spec, the flow and the prototype because all three can share the same starting point.",
          "I moved the first check earlier. I confirmed scope from the draft and drew up expected outcomes from team decisions before testing the prototype. After cancellation or retry, I checked which data remained on screen.",
          "**Three matching documents show that they agree with one another.** I still need to compare them with what the team agreed to build. If I have to reread every meeting transcript each time, I add a reference to the original decision before estimating the time saved."
        ]
      ]
    ]
  }
}
