/* Native 1536 × 1024 mask geometry; original photographs are never mutated.
   Template-level protected paths are reserved before any paintable layer.
   Regions retain independent geometric descriptions. P0 manual masks. */
const rect=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h-${w}Z`;
const poly=(...p)=>'M'+p.map(v=>v.join(' ')).join('L')+'Z';
const ellipse=(x,y,rx,ry)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 -${rx*2} 0Z`;
const region=(id,name,substrate,paths,holes=[],sample)=>({id,name,substrate,paths,holes,sample});
const rightShrub=poly([977,681],[993,666],[1010,650],[1030,641],[1048,644],[1069,635],[1088,638],[1105,643],[1121,650],[1144,655],[1166,668],[1190,681],[1204,698],[1216,742],[977,754]);
const stoneColumns=[poly([454,608],[524,609],[524,735],[454,735]),poly([667,607],[743,607],[743,735],[667,735]),poly([980,605],[1056,605],[1056,736],[980,736])];
const doorOuter=poly([530,456],[643,458],[643,676],[532,676]);
const winL=poly([190,425],[395,429],[395,618],[194,618]);
const winR=poly([736,454],[909,458],[909,617],[740,617]);
const garageOuter=poly([1046,490],[1416,491],[1416,687],[1048,688]);
const postL=poly([470,420],[505,424],[505,610],[471,610]);
const postC=poly([687,433],[723,434],[724,607],[685,607]);
const postR=poly([998,438],[1040,440],[1040,605],[999,605]);
const doorWindow=poly([555,486],[614,486],[614,526],[555,526]);
const garageGlass=[rect(1068,515,66,23),rect(1151,516,70,22),rect(1235,516,69,22),rect(1320,516,64,22)];
const kitchenWindow=rect(585,293,440,266);
const beams=[poly([55,48],[1536,47],[1536,113],[80,114],[55,99]),poly([220,175],[1387,175],[1387,196],[1348,215],[234,215],[220,208])];
const plantHole=poly([1010,568],[1049,568],[1057,577],[1058,649],[1003,655],[1003,598]);
const islandTop=poly([423,673],[490,629],[1137,630],[1234,666],[1234,688],[423,686]);
const islandObjects=[poly([900,628],[907,619],[920,615],[939,612],[951,609],[962,611],[976,614],[990,621],[1001,629],[994,650],[914,653]),poly([1001,580],[1049,575],[1058,601],[1058,648],[1048,655],[1011,655],[1003,648])];
// Hardware belongs to the protected layer, never to a lower-priority paint region.
const kitchenKnobs=[
 [19,468],[29,468],[244,480],[250,482],[382,483],[464,483],[477,483],
 [1152,484],[1165,484],[1252,484],[1394,331],[1402,330],
 [117,745],[122,744],[292,640],[322,631],[313,666],[584,627],[1060,630],[1314,633]
];
const kitchenPulls=[[75,703],[145,683],[458,627],[653,628],[1181,629]];
const kitchenHandles=[
 ...kitchenKnobs.map(([x,y])=>ellipse(x,y,6,5)),
 ...kitchenPulls.map(([x,y])=>ellipse(x,y,12,6))
];
const kitchenLights=[ellipse(328,142,23,12),ellipse(1220,143,21,11),ellipse(399,229,18,7),
 ellipse(670,229,14,7),ellipse(800,229,18,8),ellipse(920,230,14,7),ellipse(1048,230,17,8)];
const exteriorGlass=[poly([210,442],[378,445],[378,600],[210,601]),poly([752,474],[894,475],[894,602],[752,602]),doorWindow,...garageGlass];
const templates={
 exterior:{
  id:'exterior',name:'Exterior',subtitle:'Exterior paint & timber finishes',image:'assets/coastal-craftsman.webp',
  protected:[...exteriorGlass,...stoneColumns,rect(618,565,9,45)],
  regions:[
   region('body','Main siding','Paint',[
    poly([321,297],[462,232],[684,352],[409,345]),
    poly([116,406],[293,316],[458,410],[458,648],[116,648]),
    poly([504,443],[996,448],[996,676],[504,675]),
    poly([1039,480],[1439,481],[1439,685],[1039,685])
   ],[winL,winR,doorOuter,garageOuter,postL,postC,postR,rightShrub,...stoneColumns,poly([455,405],[470,404],[470,609],[455,609]),poly([211,345],[289,338],[289,313],[299,313],[300,341],[374,349],[374,357],[300,353],[299,398],[289,398],[289,353],[211,352]),poly([452,230],[466,230],[461,309],[451,309]),poly([973,469],[1000,467],[1000,609],[980,609],[980,482],[973,483])],[164,568]),
   region('fascia','Fascia & eaves','Paint',[
    poly([35,400],[294,282],[525,411],[526,432],[294,304],[45,422],[35,408]),
    poly([302,282],[461,205],[737,364],[699,361],[462,223],[319,293]),
    poly([525,410],[1096,423],[1096,436],[525,424]),
    poly([1040,467],[1496,469],[1496,480],[1040,478]),
    poly([45,422],[104,400],[104,471],[73,458],[57,440]),
    poly([1039,444],[1087,437],[1040,462])
   ],[],[549,418]),
   region('trim','Window & door trim','Paint',[
    winL,winR,doorOuter,garageOuter,
    poly([103,398],[116,393],[119,648],[105,651]),
    poly([456,402],[468,403],[469,609],[456,609]),
    poly([1440,480],[1450,480],[1450,685],[1439,685]),
    poly([115,649],[458,648],[458,660],[116,660]),
    poly([973,470],[1000,466],[1000,609],[982,608],[982,482],[973,483])
   ],[
    poly([210,442],[378,445],[378,600],[210,601]),
    poly([752,474],[894,475],[894,602],[752,602]),
    poly([543,474],[631,474],[631,672],[543,672]),
    poly([1058,506],[1395,507],[1395,686],[1058,686]),rightShrub,...stoneColumns
   ],[199,434]),
   region('garage','Garage door','Paint',[poly([1060,507],[1395,508],[1395,686],[1060,687])],[...garageGlass],[1300,600]),
   region('door','Front door','Wood',[poly([544,473],[629,473],[629,669],[544,669])],[doorWindow,rect(618,565,9,45)],[575,591]),
   region('timber','Timber','Wood',[postL,postC,postR,
    poly([505,426],[687,430],[687,442],[505,437]),
    poly([723,430],[998,436],[998,447],[723,442]),
    poly([452,231],[465,229],[461,309],[451,309]),
    poly([211,342],[289,338],[289,313],[299,313],[300,342],[374,349],[374,357],[300,353],[299,398],[289,398],[289,352],[211,351])
   ],[],[490,518])
  ],
  presets:[{name:'Coastal Sage',values:{body:'#82917C',fascia:'#F2EEE3',trim:'#F2EEE3',garage:'#CDD0BE',door:'#815237',timber:'#94623C'}},{name:'Ocean Fog',values:{body:'#A5ACAF',fascia:'#F3F2EB',trim:'#F3F2EB',garage:'#6F818C',door:'#3E5355',timber:'#855537'}},{name:'Wine Country',values:{body:'#C5B49A',fascia:'#EFE6D4',trim:'#EFE6D4',garage:'#B09B80',door:'#684832',timber:'#8C5B37'}}]
 },
 kitchen:{
  id:'kitchen',name:'Kitchen',subtitle:'Cabinetry, interior paint & timber',image:'assets/coastal-kitchen.webp',
  protected:[...kitchenHandles,...kitchenLights,rect(608,325,389,212),islandTop,...islandObjects,plantHole],
  regions:[
   region('walls','Walls','Paint',[
    poly([206,230],[292,254],[1320,253],[1320,282],[1066,282],[1048,292],[1048,502],[1025,502],[1025,293],[585,293],[585,502],[566,502],[566,301],[575,293],[566,282],[292,282])
   ],[kitchenWindow,plantHole],[732,272]),
   region('ceiling','Ceiling','Paint',[
    poly([0,0],[1536,0],[1536,147],[1480,147],[1320,230],[1320,253],[292,254],[206,229],[0,111])
   ],[...beams,...kitchenLights],[769,135]),
   region('upper','Upper cabinets','Paint',[
    poly([0,112],[96,180],[94,495],[0,495]),
    poly([172,229],[204,229],[283,278],[283,501],[200,498],[201,419],[255,420],[255,405],[172,351]),
    poly([282,277],[293,281],[566,282],[575,293],[566,301],[566,502],[282,501]),
    poly([1048,292],[1066,282],[1320,282],[1320,501],[1049,501]),
    poly([1319,229],[1479,150],[1536,148],[1536,310],[1330,369],[1320,367]),
    poly([1482,179],[1536,176],[1536,905],[1497,905],[1497,180])
   ],[...kitchenHandles,plantHole,poly([95,181],[172,228],[172,327],[254,406],[254,420],[95,420])],[430,370]),
   region('lower','Lower cabinets','Paint',[
    poly([0,677],[182,632],[182,882],[0,1016]),
    poly([278,619],[340,604],[340,779],[279,816]),
    poly([340,604],[483,604],[483,784],[340,784]),
    poly([403,605],[725,605],[725,631],[493,631],[404,689]),
    poly([797,605],[1315,604],[1317,789],[1228,786],[1228,665],[1130,632],[798,631]),
    poly([1292,604],[1320,615],[1320,786],[1293,772])
   ],[...kitchenHandles,islandTop,...islandObjects,poly([350,746],[381,732],[448,730],[491,743],[492,757],[351,766]),poly([749,596],[794,596],[794,631],[749,631]),poly([484,686],[1230,683],[1230,993],[484,992])],[53,835]),
   region('island','Kitchen island','Paint',[
    poly([485,688],[1157,688],[1157,990],[485,990]),
    poly([1157,688],[1228,679],[1228,956],[1157,993])
   ],[],[802,826]),
   region('trim','Window casing','Paint',[kitchenWindow],[rect(608,325,389,212),plantHole],[595,335]),
   region('beams','Timber beams','Wood',beams,[],[770,81])
  ],
  presets:[{name:'Coastal Classic',values:{walls:'#F0E9DA',ceiling:'#F8F5EC',upper:'#EFECE4',lower:'#A8A99A',island:'#647C75',trim:'#F2EEE3',beams:'#94623C'}},{name:'Blue & Linen',values:{walls:'#E4DDCF',ceiling:'#F8F4EA',upper:'#F2EEE3',lower:'#647987',island:'#364E60',trim:'#F3F0E7',beams:'#A87543'}},{name:'Warm Woodland',values:{walls:'#D8CEB9',ceiling:'#F5F0E4',upper:'#DDD6C5',lower:'#A5A38A',island:'#626A51',trim:'#F5F0E4',beams:'#684832'}}]
 }
};
const paintColors=[
 ['Soft White','#F8F5EC'],['Warm White','#F2EEE3'],['Linen','#E4DDCF'],['Sand','#C5B49A'],['Stone','#A5A39C'],['Fog','#A5ACAF'],
 ['Coastal Sage','#82917C'],['Olive Grove','#626A51'],['Deep Forest','#3F5148'],['Sea Glass','#A4B9B5'],['Harbor','#647987'],['Midnight Blue','#364E60'],
 ['Terracotta','#A76249'],['Clay','#CE9A81'],['Blush','#D8B4A7'],['Ochre','#C1A05C'],['Warm Taupe','#A08B76'],['Charcoal','#3E4241'],
 ['Soft Ivory','#EDE9DE'],['Cream','#F2E4C9'],['Pewter','#777B76'],['Espresso','#523C32'],['Soft Lavender','#B4A9BA'],['Slate','#53646C']
];
const stainColors=[['Natural Cedar','#C18D57'],['Honey','#B98143'],['Redwood','#A05A37'],['Warm Brown','#94623C'],['Teak','#895D39'],['Walnut','#684832'],['Weathered Gray','#88837B'],['Dark Oak','#513C2E']];

/* Local, illustrative discovery catalog. Names/HEX are original sample labels,
   not manufacturer's formulas. Family is explicit; tags are suggestions. */
const colorFamilies=['White','Neutral','Gray','Blue','Green','Brown','Pink','Purple','Yellow','Red','Orange','Black'];
const projectFilters=['Interior','Exterior','Kitchen','Cabinet','Living Room','Bedroom','Bathroom','Front Door','Ceiling','Office','Stucco'];
const styleFilters=['Boho','Coastal','Cottage','Farmhouse','Modern Farmhouse','French Country','Mid-Century Modern','Modern Exterior','Modern Interior','Vintage','Art Deco'];
const toneFilters=['Calming','Dark','Light','Moody','Pale','Soft'];
const legacyFamilies=['White','White','Neutral','Neutral','Gray','Gray','Green','Green','Green','Green','Blue','Blue','Orange','Orange','Pink','Yellow','Neutral','Black','White','White','Gray','Brown','Purple','Blue'];
const expandedColors={
 White:[['Porcelain','#FAF8F3'],['Cotton','#F6F5EF'],['Chalk','#F0F1EC'],['Shell','#F9F0E3'],['Snowdrift','#F1F4F2'],['Paper White','#E8E9E6'],['Soft Alabaster','#F0EDE3'],['Moonlight','#E8ECEB']],
 Neutral:[['Oat','#DAD0B9'],['Biscuit','#D2C0A7'],['Pebble','#C8C4B8'],['Wheat','#DCC7A3'],['Mushroom','#B4A899'],['Putty','#A89F91'],['Driftwood','#9C9183'],['Cashmere','#D4C9BE']],
 Gray:[['Silver Mist','#D9DDDC'],['Ash','#BFC4C3'],['Rain Cloud','#9BA4A7'],['Cement','#B1B0AD'],['Graphite','#535A5C'],['Pigeon','#858B8D'],['Smoke','#747B80'],['Storm Gray','#636C70']],
 Blue:[['Glacier','#D2E3E7'],['Morning Bay','#B8CCD5'],['Denim','#6D829A'],['Pacific Blue','#466B86'],['Deep Ocean','#29485F'],['Ink Blue','#263749'],['Periwinkle Blue','#8799BC'],['Sky Wash','#B7D7E7']],
 Green:[['Eucalyptus','#A9BBAB'],['Meadow Mist','#D4DDCB'],['Fern','#78916E'],['Juniper','#577867'],['Moss','#777B52'],['Cypress','#445A43'],['Malachite','#366B5B'],['Pistachio','#B9C7A5']],
 Brown:[['Cocoa','#796052'],['Chestnut','#805A46'],['Toffee','#A17C57'],['Mocha','#947A6C'],['Bark','#66584D'],['Coffee','#4D4038'],['Saddle','#99694D'],['Hazelnut','#B49B7F']],
 Pink:[['Petal','#ECD9DC'],['Rosewater','#E0C2C4'],['Dusty Rose','#B77F89'],['Mauve Pink','#A87B8B'],['Coral Bloom','#D19A98'],['Berry Pink','#9D576B'],['Peony','#E6B0BD'],['Faded Rose','#C6A0A5']],
 Purple:[['Lilac Mist','#D8D0E4'],['Wisteria','#B9ADCE'],['Heather','#92849D'],['Plum','#684C68'],['Aubergine','#483849'],['Orchid','#AD8DB4'],['Mulberry','#7D526A'],['Violet Haze','#C9C2D9']],
 Yellow:[['Buttercream','#F4E5AE'],['Sunwashed','#E9D69F'],['Golden Honey','#CFB36A'],['Saffron','#C89D3E'],['Vanilla','#F3EACB'],['Mustard Seed','#AF8D3B'],['Straw','#D7C28B'],['Lemon Wash','#EEE5A0']],
 Red:[['Brick','#A45D50'],['Barn Red','#98463F'],['Cranberry','#8D414D'],['Merlot','#653B43'],['Rust Red','#A35A46'],['Poppy','#BD5653'],['Rosewood','#754B4B'],['Deep Garnet','#633237']],
 Orange:[['Peach Wash','#F0D4BE'],['Apricot','#E5AF86'],['Copper','#B97851'],['Cinnamon','#A67452'],['Pumpkin','#BB713E'],['Burnt Orange','#A75C36'],['Adobe','#C28B72'],['Desert Bloom','#E6BCA6']],
 Black:[['Soft Black','#353738'],['Onyx','#242829'],['Black Olive','#343A32'],['Iron','#45494B'],['Nightfall','#252E39'],['Warm Black','#332E2A'],['Blackened Plum','#342D36'],['Obsidian','#202524']]
};
function colorMetrics(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2;
 return {l,s:max===min?0:(max-min)/(1-Math.abs(2*l-1))};
}
function discoveryTags(family,hex){
 const {l,s}=colorMetrics(hex),neutral=['White','Neutral','Gray','Black','Brown'].includes(family),cool=['Blue','Green','Purple'].includes(family);
 const tones=[];
 if(l>=.72)tones.push('Light');if(l>=.82&&s<.65)tones.push('Pale');
 if(l>=.5&&s<=.5)tones.push('Soft');if(l<=.42)tones.push('Dark');
 if(l<=.53&&(!neutral||l<.37))tones.push('Moody');
 if(l>=.55&&s<=.48&&(cool||neutral||family==='Pink'))tones.push('Calming');
 // Ensure every color has at least one descriptive tone.
 if(!tones.length)tones.push(l<.55?'Moody':'Light');
 const projects=['Interior'];
 if((neutral||['Blue','Green','Red','Orange','Yellow'].includes(family))&&s<=.65)projects.push('Exterior');
 if(neutral||cool||family==='Yellow')projects.push('Kitchen','Cabinet');
 if(l>=.43||neutral||cool)projects.push('Living Room','Office');
 if(l>=.48&&(neutral||cool||family==='Pink'))projects.push('Bedroom','Bathroom');
 if(l<.75)projects.push('Front Door');
 if(l>=.82&&s<.65)projects.push('Ceiling');
 if(l>=.44&&(neutral||family==='Yellow'||family==='Orange'||family==='Green')&&s<.6)projects.push('Stucco');
 const styles=[];
 if(['Neutral','Brown','Green','Orange','Yellow','Pink'].includes(family))styles.push('Boho');
 if(['White','Neutral','Gray','Blue','Green'].includes(family)&&l>=.45)styles.push('Coastal');
 if(l>=.55&&(neutral||cool||family==='Pink'||family==='Yellow'))styles.push('Cottage','French Country');
 if(neutral||family==='Green'||family==='Blue'||family==='Red')styles.push('Farmhouse');
 if(neutral||family==='Green'||family==='Blue')styles.push('Modern Farmhouse');
 if(['Brown','Orange','Yellow','Green','Blue','Neutral'].includes(family)&&l<.84)styles.push('Mid-Century Modern');
 if(projects.includes('Exterior')&&(neutral||l<.6))styles.push('Modern Exterior');
 if(neutral||cool||l<.55)styles.push('Modern Interior');
 if(['Pink','Purple','Yellow','Red','Orange','Green','Brown'].includes(family))styles.push('Vintage');
 if(l<.55||['White','Yellow','Pink','Purple'].includes(family))styles.push('Art Deco');
 return {tones,projects,styles};
}
const colorCatalog=[
 ...paintColors.map(([name,hex],i)=>({name,hex,family:legacyFamilies[i],...discoveryTags(legacyFamilies[i],hex)})),
 ...colorFamilies.flatMap(family=>expandedColors[family].map(([name,hex])=>({name,hex,family,...discoveryTags(family,hex)})))
];
// Preserve legacy lookup order and presets while extending the existing palette.
paintColors.push(...colorCatalog.slice(legacyFamilies.length).map(({name,hex})=>[name,hex]));
