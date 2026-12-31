// A line starting with @ places a bilingual, server-rendered figure in the narrative.
export const fieldArticles = {
 interviews: {
  title:['從現場訪談到系統規劃，我如何釐清真正的需求','How field interviews shape the systems I design'],
  summary:['怎麼問才不會暗示答案？我用證件查驗示範，並說明團隊為何在訪談和演練後，把駕車逃逸納入教案。','A roadside ID check illustrates how to avoid leading questions. Interviews and a walkthrough led us to add a fleeing driver to the training plan.'],
  toc:[
   ['prepare','訪談準備','Preparation'],['details','追問細節','Follow-ups'],['neutral','避免誘導','Neutral questions'],
   ['fieldwork','現場演練','Fieldwork'],['changes','系統調整','Design changes'],['reflection','訪談後','Reflection']
  ],
  reading:[
   ['https://www.gov.uk/service-manual/user-research/using-in-depth-interviews','GOV.UK｜如何進行深度訪談','GOV.UK · Using in-depth interviews'],
   ['https://www.gov.uk/service-manual/user-research/contextual-research-and-observation','GOV.UK｜在使用情境中觀察工作流程','GOV.UK · Contextual research and observation']
  ],
  content:[
   [
    [
     '過去在參與不同產業的產品開發時，我經常需要在短時間內理解一個自己並不熟悉的領域。',
     '從警政訓練系統、3D 素材商城，到後來的求職平台，每個產業都有自己的專業知識、使用習慣及工作流程。即使是相同的操作，在不同的使用情境下，也可能有完全不同的考量。',
     '對我來說，最困難的地方在於，當自己對一個領域還不夠熟悉時，甚至很難察覺有哪些問題是自己沒有考慮到的。',
     '這也是為什麼我相當重視產品規劃前期的需求探索。'
    ],
    ['在進行訪談之前，先建立對領域的基本認識',
     '使用者訪談是了解需求的重要方式，但訪談的品質，很大程度也取決於事前做了多少準備。',
     '在接觸陌生的領域時，我習慣先從幾個方向蒐集資料。',
     '@prepare',
     '有了初步的認識之後，便能試著將目前理解的內容整理成流程，進一步找出其中還有疑問的地方。',
     '例如，某項操作為什麼需要經過兩個不同的人員確認？某個步驟看似可以省略，實際上是否還有其他用途？',
     '這些疑問往往能讓後續的訪談更有方向。'
    ],
    ['使用者習以為常的事情，可能正是我們最容易忽略的細節',
     '一個人在熟悉的工作環境中待得越久，越容易將部分操作視為理所當然。',
     '在描述自己的工作流程時，也可能自然地省略一些每天都在執行的細節。對於需要將這些流程轉換成系統功能的產品規劃人員而言，這些細節卻可能直接影響後續的設計。',
     '因此，除了了解一般情況下的操作方式，我也很重視流程中可能發生的例外狀況。',
     '@questions',
     '搭配實際操作與現場觀察，還能進一步確認口頭描述與真實使用情境之間的差異。'
    ],
    ['怎麼問，才能避免誘導受訪者？',
     '訪談前做了功課，心裡多少會有一些想法。整理訪綱時，我會再讀一次每個問題，看看自己有沒有把預想的答案也寫了進去。',
     '以我參與過的警政 XR 訓練系統為例，當時有一段需要規劃的流程，是員警在盤查時如何查驗證件。光是想了解這個過程，就有幾種不同的問法。',
     '@neutral',
     '第一種問法已經把注意力帶到「開車離開」這件事上。即使對方回答「有可能」，我還是不知道當時進行到哪一步、現場發生了什麼事，以及員警接下來怎麼處理。',
     '換個問法，先讓對方照自己的記憶說一遍。聽到他提及某個動作，再沿著那個細節往下問。遇到光靠描述很難理解的地方，也可以一起把當時的動作做一遍。',
     '**等到實際經過談清楚了，再拿原先畫好的流程逐步核對，才看得出哪些地方漏了，哪些只是自己的猜測。**'
    ],
    ['一次訪談，如何改變原本的系統規劃',
     '過去在全球動力擔任產品設計師時，我曾參與警政 XR 訓練系統的規劃，負責教案體驗、操作流程及跨裝置的介面設計。',
     '這套系統讓教官能夠事先編輯訓練情境，並透過電腦或平板控制演練內容，學員則使用 VR 設備及模擬警具進行訓練。',
     '當時在規劃臨檢盤查的訓練情境時，由於開發時程有限，團隊原先考慮沿用既有的武力判斷訓練機制。',
     '然而，在前期蒐集相關公文、訓練影片及實際事件的新聞報導後，我開始思考，臨檢盤查過程中可能發生的狀況，是否都能透過既有的訓練機制呈現？',
     '回到證件查驗這個步驟，從受盤查者交付證件、員警接取、查驗到歸還，原本是一段可以依序完成的操作。',
     '但在實際勤務中，受盤查者的行為可能隨時改變。原先正在進行的操作，也可能因此中斷。',
     '為了進一步釐清這些情況，我主動提議訪談第一線員警，並參與實物演練。經過討論後，團隊將受盤查者駕車逃逸的情境納入系統規劃。'
    ],
    ['從訪談結果，進一步調整開發內容',
     '新增一個駕車逃逸的情境，表面上看起來只是多了一種虛擬人物的行為，實際上卻影響了整套教案的規劃方式。',
     '原先畫到「歸還證件」就能結束的流程，現在還得標出查驗中斷時，演練要如何繼續。往前回推到教官備課的階段，教案裡也得能設定由哪個角色駕駛車輛。',
     '我重新整理訓練過程中的操作流程與介面需求，並與相關團隊確認需要調整的內容。',
     '@changes',
     '由於這些需求在規劃前期就被辨識出來，工程與 3D 團隊也能提早展開相關的開發及製作準備。',
     '這次經驗讓我更加重視訪談結束之後的工作。',
     '一項新需求被提出時，除了記錄使用者希望增加的功能，還需要重新檢視它對既有流程、其他使用者、系統架構和開發資源的影響。'
    ],
    ['我如何看待需求訪談的價值',
     '現在回頭看這段經驗，我認為前期投入時間理解使用者，還有一個很重要的價值，就是讓團隊有機會重新檢視最初的假設。',
     '原本認為可以沿用的流程，經過實際了解後，可能需要調整。原本預計開發的功能，也可能有更簡單的方式達成相同目的。',
     '因此，每當完成一次需求訪談，我都希望能夠回答三個問題。',
     '@reflection',
     '**當我們能夠清楚說明，從使用者身上獲得的資訊如何改變產品，這次訪談的價值也就更具體了。**'
    ]
   ],
   [
    [
     'In several product roles, I’ve had to get up to speed in an unfamiliar field in a short time.',
     'A police training simulator, a marketplace for 3D assets and a job search app each have their own vocabulary and routines. Even a familiar action can serve a different purpose in each setting.',
     'The hardest part is that, while I’m still learning the field, I often don’t know what I’ve overlooked.',
     'That’s why I spend time exploring needs early in a project.'
    ],
    ['What I learn before an interview',
     'An interview is only as useful as the preparation that goes into it. When I’m new to a field, I start with three areas.',
     '@prepare',
     'I sketch the workflow as I understand it, then mark the places where I still have questions.',
     'Why do two people have to confirm the same action? Does a step that looks redundant serve another purpose?',
     'These gaps give the interview a direction.'
    ],
    ['The everyday details that tend to go unspoken',
     'The longer someone has done a job, the easier it is to leave familiar steps out of the story. For the person designing the software, those small details can change how a feature works.',
     'Alongside the usual sequence, I want to understand what happens when something interrupts it.',
     '@questions',
     'Watching someone work also gives me a way to compare the steps they described with what actually happens.'
    ],
    ['How I avoid leading questions',
     'Preparation gives me ideas about what might be happening. When I reread my interview guide, I check whether any of those ideas have already found their way into a question.',
     'One of the workflows I helped design for a police XR training system was an identity check. Here are three ways to ask an officer about that moment.',
     '@neutral',
     'The first question draws attention to a driver leaving. Even a “yes” tells me very little about how far the check had progressed, what changed or what the officer did next.',
     'An open question gives the officer room to recall the events in their own order. I can then follow up on a particular action or walk through it together if words alone are hard to follow.',
     '**Once I understand the sequence, I compare it with my sketch. That’s when I can see what I missed and which assumptions I still need to check.**'
    ],
    ['How fieldwork changed the plan',
     'As a product designer at Global Power Technology, I worked on training scenarios, interaction flows and cross-device interfaces for a police XR system.',
     'Instructors could prepare a scenario and control the exercise from a computer or tablet. Trainees used a VR headset and simulated equipment.',
     'With limited development time, the team initially considered reusing a use-of-force training mechanism for a roadside check.',
     'As I reviewed official documents, training videos and reports of real incidents, I wondered how much of a roadside check the existing mechanism could cover.',
     'On paper, the driver hands over an ID, the officer takes it, checks it and gives it back. In the field, the driver’s behavior can change before the officer finishes.',
     'I proposed interviewing frontline officers and took part in a physical walkthrough. After discussing what we learned, the team added a driver fleeing by car to the scenario plan.'
    ],
    ['What changed in the system',
     'Giving a virtual character a new action affected several parts of the exercise. We needed a branch before the officer returned the ID and a way for instructors to assign the driver while preparing the exercise. I mapped out the revised interactions and interfaces and worked through the implications with the teams involved.',
     '@changes',
     'Identifying the work early gave engineering and the 3D team time to prepare.',
     'Since then, I’ve paid closer attention to what happens after the interview. A single request can affect the existing workflow, other users, system design and the resources needed to build it.'
    ],
    ['Three questions I take back to the team',
     'Fieldwork gave us a chance to revisit our first assumptions. Sometimes a workflow we expect to reuse needs to change. At other times, there’s a simpler way to achieve the same goal.',
     'After an interview, I want to answer three questions.',
     '@reflection',
     '**The value of an interview becomes clear when I can point to a decision that changed because of what someone showed us.**'
    ]
   ]
  ]
 },
 schedule: {
  title:['面對多項任務與有限資源，我安排專案時程的方式','How I schedule overlapping projects with a shared team'],
  summary:['圖片要分兩週製作，前端得等多久？我把版型和圖片分開排程，讓前端先做頁面，圖片則分批審稿、交付。','The artwork would take two weeks. I scheduled the layout separately so developers could start building the page while we reviewed images in batches.'],
  toc:[
   ['deliverables','拆解工作','Breakdown'],['dependencies','相依關係','Dependencies'],['plan','製作 PMP','Project plan'],
   ['review','分批審稿','Reviews'],['resources','人力調整','Shared staff'],['takeaways','排程回顧','Reflection']
  ],
  reading:[
   ['https://asana.com/resources/gantt-chart-basics','Asana｜如何用甘特圖安排工作與時程','Asana · Planning with Gantt charts'],
   ['https://basecamp.com/shapeup/3.2-chapter-11','Basecamp《Shape Up》｜先讓一部分功能運作起來','Basecamp · Shape Up, Get One Piece Done']
  ],
  content:[
   [
    [
     '過去在甲尚擔任商品化經理期間，我通常需要同時跟進三到五個專案，工作內容涵蓋網站功能規劃、商品開發、商城營運及相關的行銷素材製作。',
     '由於不同專案經常需要與相同的設計、工程及行銷人員合作，即使每個專案都有明確的交付日期，實際執行時仍然可能遇到資源重疊的情況。',
     '有些工作只需要一天就能完成，卻可能因為前一個環節尚未確認，遲遲無法開始。有些工作需要兩週的製作時間，其中一部分卻可以提前交付，讓其他團隊同步進行。',
     '這些經驗逐漸影響了我安排專案時程的方式。'
    ],
    ['先確認交付內容，再開始估算工時',
     '在規劃專案時程時，我習慣先將最終需要交付的成果拆解成較小的工作項目。',
     '以網站改版為例，單純將工作分成企劃、設計、開發與測試，很容易忽略各個階段中實際需要處理的細節。',
     '即使只是設計階段，也可能包含版型規劃、素材準備、設計提案、內部審稿、修改及最終交接等工作。這些項目的負責人、所需時間與完成條件都可能不同。',
     '因此，在估算工時之前，我通常會先確認以下幾件事。',
     '@checklist',
     '當工作內容拆解得越清楚，後續與團隊討論工時及交付日期時，也越容易發現可能遺漏的項目。',
     '以我參與過的 ActorCore 主題頁改版來說，光是「完成主題頁設計」這一項，就有兩種不同的交付內容。前端需要版型來安排頁面，還需要每個主題對應的圖片，才能把內容放進去。',
     '@breakdown'
    ],
    ['哪些工作需要等待？哪些工作可以同步進行？',
     '在專案管理中，我特別重視任務之間的相依關係（Dependency）。',
     '有些工作必須等到前一項任務完整結束才能開始，但也有許多工作只需要取得部分資訊，就能提前進行。',
     '以網站開發來說，工程師需要完整的設計素材才能完成最終畫面，但在頁面架構、功能需求及資料呈現方式已經確認的情況下，部分開發工作便有機會提前展開。',
     '相同的概念也能應用在其他專案中。例如，商品介紹頁面尚未完成時，已經確認的商品資訊可以先提供給文案與翻譯人員。影片仍在製作期間，也能先確認網站上的展示位置及播放方式。',
     '不過，安排平行作業時，我也會考慮後續可能產生的修改成本。當某項需求仍在討論，而且一旦變動就會影響多個團隊的工作，過早投入製作反而可能增加重工的風險。',
     '**判斷一項工作能否提前開始，關鍵在於目前已經確認的資訊，是否足以支撐下一個階段的工作。**',
     '@handoff'
    ],
    ['實際案例｜ActorCore 主題頁的改版排程',
     '過去在規劃 ActorCore 的主題分類與瀏覽功能時，我們希望讓創作者能夠依照不同的創作情境，集中瀏覽相關的 3D 角色及動作素材。',
     '這項改版涉及主題分類、商品篩選、頁面設計、圖片製作、前後端開發及後台資料設定，需要多個團隊共同參與。',
     '其中一項需要協調的工作，是主題頁版型與各個主題圖片的製作時程。角色與動作素材分別需要製作對應的主題圖片，前端也需要取得這些素材，才能完成最終的頁面整合。',
     '若等到全部設計素材製作完成後，才開始安排前端開發，工程團隊便需要等待整批素材交付。',
     '因此，我將原本的工作項目進一步拆開，分別確認各個階段需要的交付內容。',
     '@worklist',
     '要把這些工作寫進專案管理計畫（Project Management Plan，簡稱 PMP），可以先從其中一列開始。以「第一批主題圖」為例，設計交出初稿時，我還需要拿圖片套進版型、核對主題名稱，修改後再交給前端。這幾個時間點要分開記，前端才知道哪一天拿得到可用的圖。',
     '@row',
     '接著，我會和設計確認製作與修改各需要多少工時，再對照其他專案已經占用的時間，和行銷、設計及前端確認交期。把每一列排到時間軸上，就能看出哪些工作可以一起開始，哪些交接點需要特別留意。',
     '@gantt',
     '透過這樣的安排，設計與工程團隊能夠在同一週開始工作，主題圖片也能依照製作進度分批完成及交付。'
    ],
    ['為什麼我會將審稿時間獨立安排？',
     '在這次專案中，除了製作時程，我也將不同階段的審稿與修改時間納入排程。',
     '第一階段便安排頁面版型與部分主題圖的確認，同時核對主題名稱。後續再檢查完整畫面的呈現效果，並安排必要的修改及前端交接時間。',
     '這樣安排的原因，在於設計成果放進實際使用情境後，往往才能發現單獨檢視素材時不容易察覺的問題。',
     '例如，主題名稱的長度是否適合目前的版型？圖片放入不同尺寸的區塊後，主要內容是否仍然清楚？使用者能否透過圖片與名稱理解這個分類所包含的商品？',
     '@review',
     '這些問題若能在第一批素材製作期間就被發現，後續尚未完成的素材便能一併調整製作方向。',
     '對於需要大量製作相似內容的專案，提早確認方向，也能降低整批完成後才發現需要重新修改的風險。'
    ],
    ['當不同專案需要相同的人力資源',
     '同時進行多個專案時，即使每個專案都已經完成排程，仍然可能因為臨時需求、製作時間超出預期，或其他專案的優先順序改變，產生人力資源上的衝突。',
     '遇到這些情況時，我通常會先重新檢視受影響的工作。',
     '@resources',
     '過去在甲尚遇到設計人力衝突時，我會先整理受影響的項目及可行的調整方案，與直屬主管確認後，再由設計主管協調相關人力。',
     '這個過程中，我認為很重要的一點，是讓參與決策的人清楚知道每一個選擇所帶來的影響。當我們希望某項工作提前完成時，也需要說明原先安排的哪些工作會受到影響，以及這些影響是否仍在可以接受的範圍內。'
    ],
    ['我現在如何看待專案排程',
     '過去累積的經驗讓我逐漸理解，一份排程表在專案執行期間，本來就有可能隨著需求、資源及實際進度而調整。',
     '因此，除了前期的工作拆解與工時估算，我也會在執行過程中定期確認各個團隊的進度，提早找出可能影響交付的問題，並準備相應的調整方案。',
     '現在回頭看 ActorCore 主題頁的排程，我認為其中很有價值的一項安排，就是將部分素材的確認時間提前。',
     '當第一批圖片完成時，團隊已經可以確認整體的設計方向，工程也能同步進行部分開發。後續即使需要調整，仍然保有一定的處理空間。',
     '**我希望一份好的專案排程，除了讓團隊知道每項工作何時完成，也能讓大家了解彼此正在等待什麼，以及當計畫發生變化時，還有哪些選擇。**'
    ]
   ],
   [
    [
     'As a commercialization manager at Reallusion, I usually had three to five projects in progress. They ranged from website features and new products to store operations and marketing assets.',
     'Several projects often needed the same designers, engineers and marketers. Even with clear deadlines, two teams could be counting on the same person at the same time.',
     'A day of work can sit idle for a week waiting for approval. A two-week design task can produce something useful for a developer halfway through.',
     'Those experiences shaped how I put a schedule together.'
    ],
    ['Define the deliverable before estimating hours',
     'I start by breaking down the final deliverable. Labels like planning, design, development and testing hide a surprising amount of work in a website redesign.',
     'Design alone can include layout, gathering assets, presenting a proposal, internal review, revisions and handoff. Each can have a different owner and a different definition of done.',
     'Before estimating the work, I check five things.',
     '@checklist',
     'With smaller pieces on the table, it’s easier for the team to catch missing work when we discuss effort and dates.',
     'On the ActorCore theme pages, for instance, “finish the design” covered two separate deliveries. Front-end engineers needed the layout to build the page and individual images to fill it.',
     '@breakdown'
    ],
    ['What can run in parallel, and what has to wait?',
     'Dependencies matter because a team may only need part of a deliverable to start.',
     'The final page needs all the artwork. But engineers can start earlier once we agree on the page structure, behavior and how the data will appear.',
     'The same principle applies elsewhere. Writers and translators can use confirmed product details while the page is still in design. We can agree on video placement and playback before the edit is finished.',
     'I also consider the cost of changes. Starting too soon can make several teams redo their work if an open question affects all of them.',
     '**Before moving a task forward, I check whether the next person has enough confirmed information to proceed.**',
     '@handoff'
    ],
    ['Scheduling the ActorCore theme pages',
     'We wanted creators to browse 3D characters and motions by the kind of scene they were making. The work spanned categories, product filters, design, images, front-end and back-end development, and catalog configuration.',
     'One timing question was how to coordinate the page layout and the images for character and motion themes. The front end needed both to finish the page. Waiting for all the artwork to start development would leave engineering on hold.',
     'I split the work into smaller deliveries and agreed on what each would include.',
     '@worklist',
     'When building the schedule in a project management plan (PMP), it helps to fill out one row first. Take the first batch of theme images. Once the drafts arrive, I still need to check them in the layout, review their names and pass the revised files to the front end. Separate dates tell the next person when the images will be ready to use.',
     '@row',
     'I discuss production and revision time with design, check the hours already committed elsewhere and agree on dates with marketing, design and front-end engineering. Plotting those rows on a timeline reveals the handoffs that deserve attention.',
     '@gantt',
     'Design and engineering could start in the same week, with artwork arriving in batches as it was approved.'
    ],
    ['Why I schedule reviews separately',
     'The first review covered the layout, a sample of theme images and their names. Later we checked the full page and allowed time for changes and handoff.',
     'Some issues are hard to spot until the artwork is in context. Does the name fit? Is the subject still visible at different sizes? Do the name and image together suggest what a creator will find in that category?',
     '@review',
     'A problem found in the first batch can guide the work still in progress. That matters when dozens of similar assets could otherwise need the same correction.'
    ],
    ['When two projects need the same people',
     'An urgent request, an overrun or a change in priority can put two projects in competition for the same time. I start by identifying which tasks are affected.',
     '@resources',
     'At Reallusion I summarized the affected tasks and options for my manager. Once we agreed on a direction, the design lead coordinated staffing.',
     'When asking to bring a task forward, I also need to explain which other work would move and whether the team can absorb that change.'
    ],
    ['What I look for in a schedule now',
     'A schedule changes with the scope, the people available and progress on the work. I check in with each team during delivery so we can spot problems early and prepare options.',
     'Looking back, one of the most useful decisions on ActorCore was reviewing a small set of images early. We could check the design direction while engineering got started, with time left to make adjustments.',
     '**I want people to see when work is due, what they are waiting for and which choices they still have when plans change.**'
    ]
   ]
  ]
 }
}
