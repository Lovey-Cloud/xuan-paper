// Hit areas use a 780 × 542 reference drawing. The artwork and its controls scale together.
const chapters = [
  ['cover','宣纸','Xuan Paper','1'],
  ['paper','纸性','Paper & Ink','2'],
  ['materials','识材','The Materials','3'],
  ['harvest','采料','The Harvest','4'],
  ['bark','浸皮','Soaking the Bark','6','#e1d3f0'],
  ['bark-sieve','晒皮','Drying the Bark','8','#e1d3f0'],
  ['straw','浸草','Soaking the Straw','10','#cce7df'],
  ['straw-sieve','晒草','Drying the Straw','13','#cce7df'],
  ['pot','蒸煮','At the Cauldron','IMG_0532'],
  ['hillside','摊晒','On the Hillside','IMG_0544']
];
function action(label, target, box, motion) { return {label,target,box,motion}; }
function frame(hint,...actions) { return {hint,actions}; }
const closePaper = action('收起纸样','2',[305,418,176,64]);
const addWater = (next) => action('注入山泉水',next,[463,300,272,180],'water');
const scenes = {
  '1':frame('从一滴墨开始，翻开青檀皮与稻草的手绘工艺册。',action('翻开绘本','#paper',[218,225,345,201])),
  '2':frame('点一点三张纸上的墨迹，看看同一滴墨在不同纸面上留下什么。',
    action('生宣','2-1',[38,169,278,284]),action('半生宣','2-2',[322,190,195,226]),action('熟宣','2-3',[522,152,237,245])),
  '2-1':frame('生宣上的墨色向外晕开，留下浓淡层次。图中配笔为羊毫。',closePaper),
  '2-2':frame('半生宣上的墨迹边缘有细小的毛刺。图中配笔为兼毫。',closePaper),
  '2-3':frame('熟宣上的墨线边缘清楚。图中配笔为狼毫。',closePaper),
  '3':frame('点开树枝和草束，认识做宣纸的两种原料。',action('青檀树枝','3-1',[63,85,305,441]),action('沙田稻草','3-2',[450,174,297,353])),
  '3-1':frame('树枝上的青檀皮，是画中所说的宣纸的“筋骨”。',action('收起树皮图','3',[106,477,178,58])),
  '3-2':frame('看看田里的草垛，再跟着画中的工匠采料。',action('收起稻草图','3',[478,477,178,58])),
  '4':frame('画中两组工匠各取一种原料。选一边开始，再去另一边。',action('取树皮','4-1',[12,83,390,372]),action('收稻草','4-4',[420,100,347,354])),
  '4-1':frame('点亮处，沿着青檀树干向下刮开外皮。',action('刮开树皮','4-2',[75,165,123,245],'peel')),
  '4-2':frame('树皮已经翘起。再点剥开的皮条，把它取下来。',action('取下皮条','4-3',[94,256,124,164],'strip')),
  '4-3':frame('皮条取好了。',action('收好皮料','harvest-bark',[48,90,290,338])),
  '4-4':frame('点稻草根部，将散开的草茎收成一束。',action('束起稻草','4-5',[473,164,146,219],'bundle')),
  '4-5':frame('稻草已经束好。',action('收好草料','harvest-straw',[455,94,290,330])),
  '5':frame('两份原料都备好了。选择皮料或草料，进入对应工序。',action('加工皮料','#bark',[119,447,160,50]),action('加工草料','#straw',[527,447,160,50])),
  '6':frame('先把青檀树皮放入碗中。',action('放入树皮','7',[490,92,153,193],'barkIn')),
  '7':frame('皮料已经入碗，点山泉水浸润树皮。',addWater('7-1')),
  '7-1':frame('水漫过树皮，点碗看看画里的山泉水注记。',action('查看注记','7-2',[28,162,384,350])),
  '7-2':frame('皮料已经浸透，可以移到竹筛上。',action('去晒皮','#bark-sieve',[28,162,384,350])),
  '8':frame('点碗中的湿皮料，将它移上竹筛。',action('皮料上筛','9',[60,245,236,216],'barkDry')),
  '9':frame('皮料已摊开。接下来轮到草料。',action('去浸草','#straw',[615,475,121,58])),
  '10':frame('点沙田稻草，把它放入碗中。',action('放入稻草','11',[489,75,166,220],'strawIn')),
  '11':frame('草料已入碗，再点山泉水。',addWater('12')),
  '12':frame('稻草浸好了，下一步是上筛。',action('去晒草','#straw-sieve',[26,160,390,348])),
  '13':frame('点碗里的稻草，将它摊到竹筛上。',action('草料上筛','15',[56,285,252,190],'strawDry')),
  '15':frame('皮料与草料都已备好，接下来一起入锅。',action('去蒸煮','#pot',[614,475,130,61])),
  'IMG_0532':frame('点锅边的三种材料，逐一放进锅里。',action('投皮料','ingredient-0',[65,334,125,152]),action('投草料','ingredient-1',[190,336,132,151]),action('加碱','ingredient-2',[328,345,137,140])),
  'IMG_0536':frame('三样材料齐了，点锅盖开始蒸煮。',action('合上锅盖','IMG_0537',[207,106,247,122],'steam')),
  'IMG_0537':frame('锅里的材料正在蒸煮。',action('查看火候','IMG_0538',[343,405,127,58])),
  'IMG_0538':frame('揭开这一页，把蒸煮过的皮草带到山坡。',action('去摊晒','#hillside',[343,405,127,58])),
  'IMG_0544':frame('把右侧的皮草摊在山坡上，让日光和雨露接手。',action('摊开皮草','IMG_0546',[448,57,252,171],'spread'),action('铺到山坡','IMG_0546',[0,319,413,217],'spread')),
  'IMG_0546':frame('皮草铺满山坡。这本手绘工艺册在这里收卷。',action('回到封面','#cover',[523,354,124,60]))
};
