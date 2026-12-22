// 這本書專屬的設定。換目的地時改這一份與 content/ 其他檔案，src/ 的程式不用動。
export default {
title:'埃及旅遊書',desc:'埃及 15 天離線旅遊書',
sitesSub:'31 處神殿、陵墓與荒漠',mapSub:'沿著尼羅河，從三角洲到努比亞',mapKey:'尼羅河（河輪段：亞斯文到路克索）',mapLabel:'埃及路線圖',
allSeen:'31 個景點都看過了。',
exportTitle:'我的埃及旅行筆記',
size:'約 30 MB',
// 今天頁：依時間顯示的文物，[開始時, 圖片鍵, 說明]，由早到晚，最後一筆也用在凌晨
phases:[[5,'m:dawn','清晨，聖甲蟲凱布利推著太陽升起'],[9,'m:sun','白天，展翅的太陽巡行天空'],[16,'m:dusk','黃昏，太陽船駛向西方地平線'],[19,'m:night','夜裡，太陽船正穿過冥界杜阿特']],
sealArt:'m:scarab',headArt:'m:sun',
albumTitle:'紀念冊',albumSub:'走完一站，收進一幅畫',
// 每天的主圖與當日神祇，索引就是第幾天
dayArt:[,'d:1','a:citadel','d:3','a:giza2','d:5','a:giza','a:philae','a:abu-simbel','d:9','a:edfu','a:memnon2','a:karnak2','d:13','a:djoser','d:15'],
patron:[,['khonsu','月神，名字的意思是「旅行者」，陪你飛過夜空。'],['thoth','掌管文字與知識。今天走進開羅兩千年的層層歷史。'],['amun','圖坦卡門名字裡的「阿門」就是祂。'],['seth','沙漠與風暴之神。進入祂的領地，請多穿一件。'],['maat','代表秩序與平衡，滑沙時特別需要。'],['osiris','冥界之王。每位葬進金字塔的國王，都希望成為祂。'],['isis','今天會登上祂的島。'],['ra','每年兩次，陽光會照進阿布辛貝的最深處。'],['sobek','今晚走進鱷魚神的神殿。'],['horus','今天會見到祂保存最完整的家。'],['anubis','西岸是死者之地，由祂看守。'],['hathor','丹德拉的每根柱子上，都是祂的臉。'],['sekhmet','烈日的化身。去海邊，記得防曬。'],['ptah','工匠之神，孟斐斯的主人，沙卡拉就在祂的城旁。'],['khonsu','回家的路上，旅行者之神再次同行。']],
areas:['開羅周邊','西部沙漠','亞斯文一帶','路克索一帶','紅海'],
areaOf:{開羅:0,吉薩:0,沙卡拉:0,達舒爾:0,西部沙漠:1,亞斯文:2,阿布辛貝:2,孔翁波:2,艾德芙:2,伊斯納:3,路克索:3,路克索西岸:3,基納:3,虎加達:4},
// 剖面圖補充的編號：景點 → 編號
extraPins:{giza:[1,2,3,4]},
// 導覽「再深一點」：第 n 篇延伸閱讀放在哪一個看點（0 表示不放）
deep:{'old-cairo':[1,2],'hanging-church':[4,1],citadel:[2,1],'muhammad-ali':[3,5],gem:[4,3,5],'black-desert':[2,0],'crystal-mountain':[2],'white-desert':[5,4,3],'cave-church':[3],giza:[5,1,4,6],'egyptian-museum':[1,2],khan:[2,3],'aswan-dam':[1,3],philae:[1,3],'abu-simbel':[2,5,1],'nubian-village':[3,2],'kom-ombo':[4,2],edfu:[5,6,4],'esna-lock':[1,2],'luxor-temple':[2,1,3],memnon:[4,3],hatshepsut:[2,1,6],'valley-kings':[5,3,1],'medinet-habu':[4,2,1],karnak:[3,2,5,4],dendera:[1,2,5,6],'red-sea':[3,1],djoser:[4,1],bent:[1],'red-pyramid':[2],nmec:[3,1,5]},
// 景點頁額外的入口：[網址, 圖片鍵, 標題, 說明]
siteLinks:{khan:[['#/gods/papyrus','y:light','這張是真的紙莎草嗎','在店裡照著看四個地方'],['#/gods/cup','c:ahwa','喝一杯','怎麼點咖啡，喝完記一筆']],'nubian-village':[['#/gods/cup','c:ahwa','喝一杯','作客時通常會端上洛神花茶']]}
};
