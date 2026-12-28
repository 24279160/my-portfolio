// Fictional, local examples shared by every job picker.
export const jobs = [
 ['A','產品經理','星橋科技','台北市內湖區','產品企劃','Product Manager','Starbridge','Neihu, Taipei','Product planning'],
 ['B','專案經理','影格數位','新北市汐止區','專案管理','Project Manager','Frame Digital','Xizhi, New Taipei','Project management'],
 ['C','UI／UX 設計師','拾光設計','台北市松山區','UI／UX 設計','UI/UX Designer','Daylight Design','Songshan, Taipei','UI/UX design'],
 ['D','品牌行銷企劃','原色生活','台北市大安區','行銷企劃','Marketing Planner','Palette','Da’an, Taipei','Marketing'],
 ['E','前端軟體工程師','星橋科技','台北市內湖區','軟體工程','Frontend Engineer','Starbridge','Neihu, Taipei','Software'],
 ['F','行政助理','山川文創','台北市中山區','行政助理','Office Assistant','Hill Studio','Zhongshan, Taipei','Administration'],
 ['G','數位產品經理','流光科技','台北市信義區','產品企劃','Digital Product Manager','Luma Tech','Xinyi, Taipei','Product planning'],
].map(([id,title,company,location,category,english,firm,area,group],i)=>({
 id,title,company,location,category,english,firm,area,group,date:'2026-12-'+(24-i*2)
}))
