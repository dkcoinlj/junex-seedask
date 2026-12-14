/* SeedAsk 逻辑：七轮引擎 + 画布渲染 + 导出 */
/* ========== 数据：31 张真卡（kb.json 节选） ========== */
var CARDS=[
 {n:"26",cat:"01",t:"推荐算法到底怎么推的",one:"不是偷听，是「跟你像的人」买了什么。",tags:["逻辑","算法"]},
 {n:"22",cat:"01",t:"省钱的真实算法",one:"顶配模型当统帅，便宜模型当牛马。",tags:["成本","模型"]},
 {n:"45",cat:"01",t:"遇事翻一页：症状对工具",one:"先认症状，再挑工具，别反着来。",tags:["工具","对照"]},
 {n:"29",cat:"01",t:"插件别乱装：三层顺序",one:"安全护栏第一，省钱第二，提效第三。",tags:["Skill","顺序"]},
 {n:"36",cat:"01",t:"什么活该让几个 AI 组队",one:"附分工判据：没有全能模型。",tags:["组队","判据"]},
 {n:"23",cat:"01",t:"多 Agent 编排：顶配定方案",one:"顶配拆任务，便宜模型并行干活。",tags:["编排","成本"]},
 {n:"34",cat:"01",t:"用文件夹当总线串起几个 Agent",one:"别给 AI 当传令兵，验收换人做。",tags:["协作","总线"]},
 {n:"61",cat:"01",t:"多 Agent 工作原理：四个 AI 组队",one:"谁定方案、谁执行、谁验收，先写死。",tags:["协作","分工"]},
 {n:"w04",cat:"01",t:"工业级知识库的分水岭",one:"先把知识沉淀和检索分开，再谈 RAG。",tags:["知识库","架构"]},
 {n:"w18",cat:"01",t:"砍掉入库前预处理",one:"不切块不向量化，检索时打分。",tags:["知识库","检索"]},
 {n:"21",cat:"02",t:"AI 视频总穿帮",one:"三视图锁脸、多角度看景、物理参数代替形容词。",tags:["视频","穿帮"]},
 {n:"51",cat:"02",t:"四个创意镜头提示词",one:"推镜、变焦、环绕、仰拍，各给一条。",tags:["视频","提示词"]},
 {n:"64",cat:"02",t:"文生视频全流程 SOP",one:"脚本→分镜→首帧→视频→剪辑，每步可重做。",tags:["SOP","流水线"]},
 {n:"65",cat:"02",t:"一个月 90 条的剪辑流水线",one:"素材入库→识别→切片→套模板→批量导出。",tags:["批量","剪辑"]},
 {n:"25",cat:"02",t:"零成本拍一支短剧",one:"给想法、选模式、选免费模型，三步。",tags:["短剧","零成本"]},
 {n:"62",cat:"02",t:"ComfyUI 本地部署第一课",one:"先装好环境，再谈出图。",tags:["ComfyUI","部署"]},
 {n:"1",cat:"04",t:"三个 AI 做 PPT 的工具",one:"做内容、上台讲、交付，各用一个。",tags:["PPT","工具"]},
 {n:"4",cat:"04",t:"AI 做 PPT 的八步顺序",one:"顺序反了，怎么修都像模板。",tags:["PPT","流程"]},
 {n:"74",cat:"04",t:"PPT 的最后一页",one:"结论、行动、联系方式，一次说完。",tags:["PPT","收尾"]},
 {n:"9",cat:"05",t:"搭一个自用工作台",one:"审美、适配、数据、部署、入口五个坑。",tags:["工作台","坑"]},
 {n:"13",cat:"05",t:"自建工作台 V3：一个入口",one:"切换成本才是成本。",tags:["工作台","入口"]},
 {n:"15",cat:"05",t:"审美积累就该存成库",one:"高级感 UI 灵感按风格归档，别靠记忆。",tags:["审美","UI"]},
 {n:"19",cat:"05",t:"八个动效描述词",one:"让 AI 做的 App 有质感，不靠堆特效。",tags:["动效","UI"]},
 {n:"37",cat:"05",t:"上线只是开始",one:"更新、备份、故障，三件事自己接住。",tags:["运维","上线"]},
 {n:"68",cat:"05",t:"薅免费云服务器",one:"建站与部署的零成本起步。",tags:["部署","成本"]},
 {n:"43",cat:"05",t:"一个想法分发到十几个平台",one:"再从评论区挑出商单。",tags:["分发","获客"]},
 {n:"83",cat:"06",t:"OPC 获客环",one:"私域的入口、承接、养熟。",tags:["OPC","获客"]},
 {n:"84",cat:"06",t:"OPC 成交环",one:"报价、合同、收款、边界。",tags:["OPC","成交"]},
 {n:"50",cat:"06",t:"企业 AI 转型四个阶段",one:"人是中台 → Agent 是中台 → 组织提效。",tags:["转型","企业"]},
 {n:"57",cat:"08",t:"私域玩法骨架：42 个行业",one:"人设→内容→引流→变现，四段套。",tags:["私域","骨架"]},
 {n:"58",cat:"08",t:"私域创富箱：完整链路",one:"从「有人看」到「有人买」，分四段搭。",tags:["私域","链路"]}
];
var CAT={"01":"AI 与逻辑","02":"做视频","04":"PPT","05":"UI 与自动化","06":"理念与赚钱","08":"私域与会员"};
var SHORT={"01":"逻辑","02":"视频","04":"PPT","05":"UI","06":"变现","08":"私域"};
var FIT={
 video:["21","51","64","65","25","62","43","36","34","22"],
 ui:["9","13","19","37","68","43","15","29","74","22"],
 priv:["83","84","57","58","50","43","22","23","34","45"]
};

/* ========== 七轮规则（三意图） ========== */
var INTENTS={
 video:{name:"视频生产",title:"一周做 5 条不穿帮的口播视频",rounds:[
  {q:"这支视频服务谁、只解决一件事。",o:[
   {l:"口播知识分享",d:"一个人出镜讲一件事，靠信息密度留人。",i:"首屏定位成「讲清一件事」。",p:{sub:"讲清一件事，别讲十件。"}},
   {l:"剧情带产品",d:"两三个镜头演场景，产品在场景里出现。",i:"首屏挂剧情钩子，卡片偏场景。",p:{sub:"先有场景，再放产品。"}},
   {l:"纯视觉气氛",d:"不露脸，靠画面和音效撑完播。",i:"首屏变作品墙，参数优先。",p:{sub:"画面先立住，文案只做注脚。"}}]},
  {q:"五条视频的骨架按哪种排？",o:[
   {l:"单列细看",d:"一条条往下走，每条给足三步拆解。",i:"卡片切单列。",p:{cols:1}},
   {l:"双列对照",d:"左卡点、右做法，两两对齐。",i:"切双列。",p:{cols:2}},
   {l:"三列货架",d:"一次看全，选题会扫一遍。",i:"切三列。",p:{cols:3}}]},
  {q:"穿帮这件事，先动哪一刀？",o:[
   {l:"三视图 + 物理参数",d:"锁脸、锁景、锁质感，一次治三病。",i:"提示条换成「三视图锁脸」。",p:{sub:"三视图锁脸，物理参数代替形容词。"}},
   {l:"只加形容词",d:"靠「电影感」这类词硬碰。",i:"画布标红：形容词不治穿帮。",p:{sub:"形容词救不了穿帮，这是已知的坑。",warn:"形容词越多，穿帮越明显。"}},
   {l:"换更强模型",d:"不调流程，升级模型。",i:"提示：换模型只是换运气。",p:{sub:"换模型是换运气，不是换方法。"}}]},
  {q:"批量靠什么？",o:[
   {l:"一条流水线",d:"素材入库→识别→切片→套模板→导出，人只选题和终审。",i:"长出 5 步清单。",p:{steps:true}},
   {l:"每条手工精修",d:"五条都当作品做，产能锁死。",i:"清单 3 步，标产能上限。",p:{steps:true,cap:"产能上限：一周 2 条"}},
   {l:"外包剪辑",d:"自己只出脚本素材，按条结算。",i:"长出费用与验收。",p:{steps:true,form:true}}]},
  {q:"最后交付什么？",o:[
   {l:"SOP + 素材清单",d:"别人照着能跑。",i:"主行动变「导出 SOP」。",p:{cta:"导出 SOP 与素材清单"}},
   {l:"只存提示词",d:"攒提示词，下次再拼。",i:"提示：提示词是答案不是解法。",p:{cta:"导出提示词（不推荐）"}},
   {l:"直接开剪",d:"不写文档，边剪边改。",i:"清单缩到 3 行。",p:{cta:"导出 3 行速记"}}]},
  {q:"挂一个什么部件？",o:[
   {l:"镜头速查",d:"四个镜头配方，拍前看一眼。",i:"长出「镜头配方」。",p:{widget:"lens"}},
   {l:"爆款拆解",d:"把对手视频拆成结构表。",i:"长出「拆解表」。",p:{widget:"teardown"}},
   {l:"先不挂",d:"画布干净点。",i:"维持四块。",p:{widget:null}}]},
  {q:"交付边界定在哪？",o:[
   {l:"网页 + 手机都能看",d:"桌面做方案，手机看清单。",i:"进入可导出态。",p:{final:true}},
   {l:"只做桌面",d:"工作台里用，不分发。",i:"标「仅桌面」。",p:{final:true}},
   {l:"只做手机",d:"拍的时候拿手机看。",i:"切单列，字放大。",p:{final:true,cols:1}}]}
 ]},
 ui:{name:"落地页",title:"给客户做一个能收单的落地页",rounds:[
  {q:"这页只干一件事，是哪件？",o:[
   {l:"收单",d:"留资或下单，其他让路。",i:"首屏 CTA 指向表单。",p:{sub:"一屏说清，一个动作收单。"}},
   {l:"展示作品",d:"先让人信，再谈钱。",i:"卡片流变案例墙。",p:{sub:"先让人信，再让人买。"}},
   {l:"预约服务",d:"按时间卖，先锁档期。",i:"长出可预约部件。",p:{sub:"先锁档期，再谈细节。"}}]},
  {q:"骨架怎么排？",o:[
   {l:"单列讲故事",d:"一屏一屏推，适合冷流量。",i:"单列，每屏一个论点。",p:{cols:1}},
   {l:"双列：左证右单",d:"左证据右表单，同屏转化。",i:"双列，表单常驻。",p:{cols:2,form:true}},
   {l:"侧栏导航",d:"信息多，靠导航分流。",i:"三列 + 侧栏。",p:{cols:3}}]},
  {q:"先补哪块信任？",o:[
   {l:"案例 + 报价边界",d:"写清做过什么、多少钱、不接什么。",i:"长出案例卡与费用说明。",p:{stats:true,sub:"案例与边界先摆出来。"}},
   {l:"只放漂亮图",d:"图好看就行。",i:"提示：好看不解决信任。",p:{sub:"漂亮图不解决信任问题。",warn:"没有案例页，转化会掉一半。"}},
   {l:"只放表单",d:"少废话，直接填。",i:"表单前置，其余压缩。",p:{form:true,sub:"只留表单，风险是没人填。"}}]},
  {q:"还差哪块细节？",o:[
   {l:"指标 + 客户名",d:"用可核对的数字替形容词。",i:"长出四格指标。",p:{stats:true}},
   {l:"FAQ",d:"把反复被问的五个问题写死。",i:"长出问答部件。",p:{widget:"faq"}},
   {l:"费用透明",d:"报价拆三档，写清不含什么。",i:"长出三档套餐。",p:{widget:"price"}}]},
  {q:"上线之后谁接？",o:[
   {l:"三件事：更新、备份、监控",d:"上线只是开始。",i:"清单补运维三步。",p:{steps:true}},
   {l:"先上线再说",d:"能打开就行。",i:"标红：无备份。",p:{steps:true,warn:"没有备份，出事只能重做。"}},
   {l:"只本地跑",d:"给客户看截图。",i:"清单只留 2 步。",p:{steps:true}}]},
  {q:"挂一个转化部件？",o:[
   {l:"名额倒计时",d:"真倒计时，到期就停。",i:"长出倒计时（示例）。",p:{widget:"countdown"}},
   {l:"收益计算器",d:"让客户自己算省了多少。",i:"长出计算器。",p:{widget:"calc"}},
   {l:"不挂",d:"少一个干扰。",i:"维持四块。",p:{widget:null}}]},
  {q:"先交哪一版？",o:[
   {l:"网页版先跑",d:"一周上线，先收一波单。",i:"进入可导出态。",p:{final:true}},
   {l:"加小程序",d:"微信里直接打开。",i:"清单加「小程序适配」。",p:{final:true,extra:"小程序适配（P1）"}},
   {l:"直接做 App",d:"一次做到位。",i:"标风险：周期翻三倍。",p:{final:true,warn:"App 周期通常是网页的三倍。"}}]}
 ]},
 priv:{name:"私域",title:"把私域从「有人看」做到「有人买」",rounds:[
  {q:"人从哪来？",o:[
   {l:"朋友圈起",d:"熟人先动，信任成本最低。",i:"首屏定位「熟人生意」。",p:{sub:"先把熟人变成第一批客户。"}},
   {l:"短视频起",d:"公域捞人，靠内容筛。",i:"卡片偏选题与钩子。",p:{sub:"公域捞人，内容先筛一遍。"}},
   {l:"社群起",d:"已有群，先激活再转化。",i:"长出群运营步骤。",p:{sub:"先激活群，再谈成交。"}}]},
  {q:"链路按几段搭？",o:[
   {l:"四段：入口→承接→养熟→成交",d:"每段一个动作，别混着做。",i:"长出四段清单。",p:{steps:true,sub:"四段分开做，别一锅炖。"}},
   {l:"只做引流",d:"先把人弄进来。",i:"只剩入口一段。",p:{steps:true,sub:"只有入口，人会漏在承接。"}},
   {l:"只做成交话术",d:"靠话术硬收。",i:"只剩成交一段。",p:{steps:true,sub:"没养熟就硬收，掉客。"}}]},
  {q:"拿什么当骨架？",o:[
   {l:"42 行业骨架",d:"人设→内容→引流→变现，套现成的。",i:"卡片按四段分组。",p:{sub:"套现成骨架，少走半年弯路。"}},
   {l:"自创话术",d:"按自己行业重写。",i:"提示：先套再改。",p:{sub:"先套骨架，再改话术。"}},
   {l:"抄同行",d:"看谁卖得好照着来。",i:"提示：抄动作别抄文案。",p:{sub:"抄动作，别抄文案。"}}]},
  {q:"信任怎么攒？",o:[
   {l:"案例 + 过程公开",d:"把交付过程摊开。",i:"长出案例与过程。",p:{stats:true}},
   {l:"只发好评截图",d:"见效快，但容易假。",i:"提示：截图要能核对。",p:{stats:true,warn:"好评截图必须能核对，否则反噬。"}},
   {l:"靠人设",d:"日更日常，慢慢养。",i:"长出人设卡。",p:{stats:true,sub:"人设靠日更，慢但稳。"}}]},
  {q:"卖什么？",o:[
   {l:"分层：免费内容 + 低价工具 + 高价陪跑",d:"三层各接一种人。",i:"长出三档套餐。",p:{widget:"price"}},
   {l:"全部免费",d:"先攒人再想钱。",i:"提示：免费也要有下一步。",p:{widget:null,warn:"全免费会养出只白嫖的人。"}},
   {l:"只卖高价课",d:"客单高，量小。",i:"长出高客单卡。",p:{widget:"price"}}]},
  {q:"挂一个什么部件？",o:[
   {l:"接单台账",d:"谁、多少钱、到哪步，一屏看清。",i:"长出接单台账。",p:{widget:"ledger"}},
   {l:"回访提醒",d:"三天没动静提醒一次。",i:"长出回访部件。",p:{widget:"follow"}},
   {l:"不挂",d:"先跑通再说。",i:"维持四块。",p:{widget:null}}]},
  {q:"先跑多久再扩？",o:[
   {l:"30 天小样本",d:"跑通一个闭环再加人。",i:"进入可导出态。",p:{final:true}},
   {l:"一次铺满",d:"四个渠道一起上。",i:"标风险：精力分散。",p:{final:true,warn:"四个渠道一起上，通常一个都跑不通。"}},
   {l:"只做一对一",d:"不铺量，靠口碑转介。",i:"清单改单客模型。",p:{final:true}}]}
 ]}
};
var STAGES=["定调子","排骨架","治关键病","定批量","定交付","挂部件","定边界"];

/* ========== 状态 ========== */
var S={intent:null,round:0,answers:[],skin:"cream",cols:1,filter:"all",q:"",
 stats:false,steps:false,form:false,widget:null,cta:"导出执行清单",sub:"",done:[],warn:null,extra:null,cap:null,started:false,curCard:null};
var VIEW="home";

/* ========== 视图 ========== */
function show(v){
  VIEW=v;
  home.style.display=v==="home"?"flex":"none";
  studio.classList.toggle("on",v==="studio");
  about.classList.toggle("on",v==="about");
  if(v==="studio"&&!S.started)startFromIdea();
}
function seed(t){idea.value=t;idea.focus();}
function startFromIdea(){
  var txt=(idea.value||"").trim();
  var k="video";
  if(/落地页|网站|收单|页面|官网/.test(txt))k="ui";
  else if(/私域|成交|会员|客户|变现/.test(txt))k="priv";
  else if(/视频|口播|剪辑|短剧|镜头/.test(txt))k="video";
  S.intent=k;S.round=0;S.answers=[];S.done=[];
  S.stats=false;S.steps=false;S.form=false;S.widget=null;S.warn=null;S.extra=null;S.cap=null;S.cols=1;
  S.sub=INTENTS[k].rounds[0].o[0].p.sub||"";S.cta="导出执行清单";S.started=true;
  document.getElementById("mIntent").textContent="意图 · "+INTENTS[k].name;
  feed.innerHTML="";
  say("m","<b>先复述你的话：</b>"+(txt||"（没写，先按示例走）")+"<br>七轮定方案，每轮只问一个取舍。第一轮——"+INTENTS[k].rounds[0].q);
  show("studio");render();renderMentor();
}
function say(who,html){
  var d=document.createElement("div");
  d.className=who==="u"?"muser":"mmsg";
  d.innerHTML=html;
  feed.appendChild(d);feed.scrollTop=feed.scrollHeight;
}

/* ========== 导师 ========== */
function renderMentor(){
  var I=INTENTS[S.intent];if(!I)return;
  var r=I.rounds[S.round], doneAll=S.round>=7;
  mRound.textContent=doneAll?"7/7":((S.round+1)+"/7");
  var tr="";
  for(var i=0;i<7;i++){
    var c=doneAll?"dot done":(i<S.round?"dot done":(i===S.round?"dot now":"dot"));
    tr+='<span class="'+c+'">'+(i+1)+'</span>'+(i<6?'<span class="pline '+((doneAll||i<S.round)?"done":"")+'"></span>':"");
  }
  track.innerHTML=tr;
  var old=feed.querySelector(".opts");if(old)old.remove();
  if(!r)return;
  var box=document.createElement("div");box.className="opts";
  r.o.forEach(function(o,k){
    var b=document.createElement("button");b.className="opt";
    b.innerHTML='<div class="l">'+o.l+'</div><div class="d">'+o.d+'</div><div class="i">'+o.i+'</div>';
    b.onclick=function(){choose(k,o.l)};
    box.appendChild(b);
  });
  feed.appendChild(box);feed.scrollTop=feed.scrollHeight;
  mfootInput(true);
}
function mfootInput(on){document.querySelector(".mfoot").style.display=on?"flex":"none";}
function choose(k,label){
  var I=INTENTS[S.intent];var o=I.rounds[S.round].o[k];
  S.answers[S.round]=label;apply(o.p);
  say("u","选了 · "+label);S.round++;
  if(S.round>=7){
    say("m","<b>七轮走完。</b>画布定版。点画布顶部「"+S.cta+"」，拿走能开工那份。");
    renderMentor();render();return;
  }
  say("m","记下了。下一轮——"+I.rounds[S.round].q);
  renderMentor();render();
}
function customAnswer(){
  var t=(custom.value||"").trim();if(!t||!S.intent)return;
  if(S.round>=7){toast("七轮已走完，直接改画布或重新开始");custom.value="";return;}
  custom.value="";
  apply(INTENTS[S.intent].rounds[S.round].o[0].p);
  S.answers[S.round]="自定义："+t;
  say("u","补充："+t);S.round++;
  if(S.round>=7){say("m","<b>七轮走完。</b>最后这句按默认值落地，要改直接点画布。");renderMentor();render();return;}
  say("m","记在决策里。下一轮——"+INTENTS[S.intent].rounds[S.round].q);
  renderMentor();render();
}
function apply(p){
  if(!p)return;
  ["sub","cols","stats","steps","form","widget","cta","warn","extra","cap"].forEach(function(k){
    if(k in p)S[k]=p[k];
  });
}

/* ========== 画布 ========== */
function list(){
  var fit=S.intent?FIT[S.intent]:[];
  return CARDS.filter(function(c){
    var okc=(S.filter==="all"||c.cat===S.filter);
    var okq=!S.q||(c.t+c.one+c.tags.join("")).toLowerCase().indexOf(S.q.toLowerCase())>=0;
    return okc&&okq;
  }).sort(function(a,b){
    var ia=fit.indexOf(a.n),ib=fit.indexOf(b.n);
    if(ia<0)ia=99;if(ib<0)ib=99;return ia-ib;
  });
}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function render(){
  var L=list();
  canvas.setAttribute("data-pv",S.skin);
  var h="";
  h+='<div class="blk hero-b"><div class="eb">'+(INTENTS[S.intent]?INTENTS[S.intent].name:"工作台")+' · 本次任务</div>'+
     '<h2>'+(INTENTS[S.intent]?esc(INTENTS[S.intent].title):"先说你要干什么")+'</h2>'+
     '<p>'+esc(S.sub||"答七轮，画布当场长出来；选完导出开工清单。")+'</p>'+
     '<div class="search"><input id="q" placeholder="搜卡：穿帮、收单、私域…" value="'+esc(S.q)+'"><span class="n">'+L.length+' 张</span></div>'+
     '<div class="actbar"><button class="bp'+(S.round<7?' ghost':'')+'" onclick="openExport()">'+(S.round>=7?esc(S.cta):'走完 7 轮再导出')+'</button>'+
     '<button class="bg" onclick="openSheet(\'wg\')">挂件</button></div></div>';
  h+='<div class="blk pills">';
  h+='<button class="pill"'+(S.filter==="all"?' data-on':'')+' onclick="setFilter(\'all\')">全部</button>';
  Object.keys(CAT).forEach(function(k){h+='<button class="pill"'+(S.filter===k?' data-on':'')+' onclick="setFilter(\''+k+'\')">'+SHORT[k]+'</button>';});
  h+='</div>';
  if(S.stats||S.round>=4){
    h+='<div class="blk stats">'+
      '<div class="stat"><div class="v">115</div><div class="l">卡片</div></div>'+
      '<div class="stat"><div class="v">9</div><div class="l">分类</div></div>'+
      '<div class="stat"><div class="v">183</div><div class="l">资源条</div></div>'+
      '<div class="stat"><div class="v">112</div><div class="l">已上站</div></div></div>';
  }
  h+='<div class="blk">';
  if(!L.length)h+='<div style="padding:22px;text-align:center;color:var(--pv-3);border:1px dashed var(--pv-line);border-radius:var(--pv-r)">这两条筛选叠一起，库里没有对应的卡。清一个条件试试。</div>';
  L.slice(0,10).forEach(function(c){
    h+='<button class="card" onclick="openCard(\''+c.n+'\')">'+
       '<div class="ctop"><span class="cn">#'+c.n+'</span><span class="cc">'+c.cat+' · '+SHORT[c.cat]+'</span></div>'+
       '<div class="ct">'+esc(c.t)+'</div><div class="co">'+esc(c.one)+'</div>'+
       '<div class="cf"><span>'+c.tags.join(" / ")+'</span><span>打开 →</span></div></button>';
  });
  h+='</div>';
  if(S.steps||S.round>=4){
    var st=stepsFor(),d=st.filter(function(x){return x.on}).length;
    h+='<div class="blk steps"><h4>先做这几步</h4><div class="bar"><i style="width:'+(st.length?Math.round(d/st.length*100):0)+'%"></i></div>';
    st.forEach(function(x,i){h+='<div class="step'+(x.on?" done":"")+'"><input type="checkbox" '+(x.on?"checked":"")+' onchange="toggleStep('+i+')"><span>'+esc(x.t)+'</span></div>';});
    h+='</div>';
  }
  if(S.form){
    h+='<div class="blk form"><h4>补一张卡进库</h4>'+
       '<input class="fin" id="fN" placeholder="卡号，如 116">'+
       '<input class="fin" id="fT" placeholder="标题：一句话说清解决什么">'+
       '<input class="fin" id="fO" placeholder="一句话：留给下次的自己">'+
       '<button class="pill" style="background:var(--pv-brand);color:var(--pv-on);border-color:var(--pv-brand)" onclick="submitCard()">存进待补区</button>'+
       '<div id="fMsg" style="font-size:11.5px;color:var(--pv-brand);margin-top:7px;min-height:14px"></div></div>';
  }
  if(S.widget)h+=widgetHTML(S.widget);
  if(S.warn)h+='<div class="blk" style="border:1px solid color-mix(in srgb,var(--pv-brand) 40%,transparent);border-radius:var(--pv-r);padding:10px 12px;font-size:12px;color:var(--pv-brand)">风险：'+esc(S.warn)+'</div>';
  if(S.cap)h+='<div class="blk" style="font-size:11.5px;color:var(--pv-3)">'+esc(S.cap)+'</div>';
  canvas.innerHTML=h;
  var q=canvas.querySelector("#q");
  if(q)q.oninput=function(){S.q=q.value;render();var n=canvas.querySelector("#q");if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length);}};
}
function setFilter(k){S.filter=k;render();}
function stepsFor(){
  var base=S.intent==="video"?["定选题与口播稿（3 条备选）","三视图锁脸 + 物理参数替换形容词","按 SOP 出分镜与首帧","流水线切片、套模板","终审：只看前三秒和结尾"]:
   S.intent==="ui"?["写清一屏一句主张与一个动作","搭骨架（左证右单）","补案例与报价边界","接表单与回执","上线三件事：更新、备份、监控"]:
   ["入口：一个明确钩子","承接：私信话术与资料","养熟：案例与过程公开","成交：报价与边界","回访：三天没动静就提醒"];
  return base.map(function(t,i){return {t:t,on:!!(S.done&&S.done[i])}});
}
function toggleStep(i){var st=stepsFor();st[i].on=!st[i].on;S.done=st.map(function(x){return x.on});render();}
function submitCard(){
  var n=(document.getElementById("fN").value||"").trim(),t=(document.getElementById("fT").value||"").trim();
  var m=document.getElementById("fMsg");
  if(!n||!t){m.textContent="卡号和标题必填，一句话可后补。";return;}
  if(!/^[0-9wlt]{1,4}$/i.test(n)){m.textContent="卡号只收数字或 w/l/t 前缀，别带 #。";return;}
  m.textContent="已进待补区（本地不落库）：#"+n+" · "+t;
}
function widgetHTML(w){
  if(w==="countdown")return '<div class="blk wg"><div class="wh"><span>名额倒计时（示例）</span><span>DEMO</span></div><div class="big" id="cd">03:00</div><div class="sub">真倒计时，到期停；不伪造报名人数。</div></div>';
  if(w==="calc")return '<div class="blk wg"><div class="wh"><span>省了多少时间</span><span>可改数</span></div><div class="big"><span id="calcV">12</span> 小时 / 月</div><div class="sub">按每周 3 次手工剪辑、每次 1 小时估算；数是你自己填的。</div></div>';
  if(w==="price")return '<div class="blk wg"><div class="wh"><span>三档报价（示例）</span><span>DEMO</span></div><div class="big">¥1,980 / ¥4,980 / 面谈</div><div class="sub">每档写清含什么、不含什么；没接支付就不露支付按钮。</div></div>';
  if(w==="ledger")return '<div class="blk wg"><div class="wh"><span>接单台账</span><span>原型</span></div><div class="big">0 单</div><div class="sub">真台账在总黑板，这里只做界面占位。</div></div>';
  if(w==="follow")return '<div class="blk wg"><div class="wh"><span>回访提醒</span><span>规则</span></div><div class="big">3 天</div><div class="sub">没动静提醒一次；两次不回就停，不骚扰。</div></div>';
  if(w==="faq")return '<div class="blk wg"><div class="wh"><span>FAQ 手风琴</span><span>5 问</span></div><div class="big">多少钱 / 多久 / 要准备什么 / 改几次 / 不做什么</div><div class="sub">真展开，不装样子。</div></div>';
  if(w==="lens")return '<div class="blk wg"><div class="wh"><span>镜头配方</span><span>4 条</span></div><div class="sub">推镜拉近情绪 / 变焦交代环境 / 环绕立空间 / 仰拍压气势。</div></div>';
  if(w==="teardown")return '<div class="blk wg"><div class="wh"><span>爆款拆解</span><span>结构表</span></div><div class="sub">前三秒钩子 / 中段一个反转 / 结尾一句行动。</div></div>';
  return "";
}

/* ========== 抽屉/弹层 ========== */
function openSheet(which){
  mask.classList.add("on");
  if(which==="card"){sheetCard.classList.add("on");return;}
  if(which==="wg"){fillWg();sheetWg.classList.add("on");return;}
  if(which==="md"){mdOut.textContent=buildMd();sheetMd.classList.add("on");return;}
}
function closeSheets(){
  mask.classList.remove("on");
  [sheetCard,sheetWg,sheetMd].forEach(function(x){x.classList.remove("on")});
}
function openCard(n){
  var c=CARDS.filter(function(x){return x.n===n})[0];if(!c)return;
  S.curCard=c;
  cNum.textContent="#"+c.n;cTitle.textContent=c.t;
  cBody.innerHTML='<p class="lead">'+esc(c.one)+'</p>'+
    '<h4>字段</h4><div class="kv"><b>分类</b><span>'+c.cat+' · '+CAT[c.cat]+'</span><b>标签</b><span>'+c.tags.join(" / ")+'</span><b>来源</b><span>kb.json（正文在卡片里）</span><b>回写</b><span>未接（这块留空是有意的）</span></div>'+
    '<h4>怎么用</h4><p class="lead">先看一句话判断是不是这一路；要动手就取正文步骤，别只抄标题。</p>';
  openSheet("card");
}
function useCard(){closeSheets();toast("已标记「今天用它」（原型不落库）");}
function fillWg(){
  var items=[["countdown","名额倒计时","真倒计时"],["price","三档报价","示例价格"],["calc","收益计算器","可改数"],["ledger","接单台账","占位"],["follow","回访提醒","3 天规则"],["faq","FAQ 手风琴","真展开"],
    ["lens","镜头配方","4 条"],["teardown","爆款拆解","结构表"],["reserve","可预约日期","未接"],["badge","认证微标","未接"],["quote","客户口碑","未接"],["promo","干货资料","未接"],["plan","三档套餐","未接"],["map","路线地图","未接"],["video","45 秒演示","未接"]];
  wgList.innerHTML="";
  items.forEach(function(it){
    var b=document.createElement("button");
    b.className="wgi"+(it[2]==="未接"?" off":"");
    b.innerHTML="<b>"+it[1]+"</b><span>"+it[2]+"</span>";
    if(it[2]!=="未接")b.onclick=function(){S.widget=it[0];closeSheets();render();toast("已挂上："+it[1]);};
    wgList.appendChild(b);
  });
}

/* ========== 导出 ========== */
function buildMd(){
  if(!S.intent)return "# 还没开工";
  var I=INTENTS[S.intent],L=[];
  L.push("# 执行清单 · "+I.title,"");
  L.push("- 生成："+new Date().toLocaleString("zh-CN",{hour12:false}));
  L.push("- 意图："+I.name+"（七轮答完）");
  L.push("- 数据：JuneX 知识库 kb.json（115 张，此处节选）","");
  L.push("## 1. 七轮决策");
  S.answers.forEach(function(a,i){L.push((i+1)+". "+STAGES[i]+"："+(a||"未答"));});
  L.push("","## 2. 主行动","- "+S.cta);
  if(S.warn)L.push("- 风险："+S.warn);
  if(S.extra)L.push("- 追加："+S.extra);
  L.push("","## 3. 要用的卡");
  list().slice(0,8).forEach(function(c){L.push("- #"+c.n+" ["+c.cat+"] "+c.t+" —— "+c.one);});
  if(S.steps){L.push("","## 4. 步骤（可勾选）");stepsFor().forEach(function(s,i){L.push("- [ ] "+(i+1)+". "+s.t);});}
  L.push("","## 5. 边界","- 未接模型：标本地规则引擎；未接回写：卡片留空；未接支付：不露支付。","- 下一步：清单投总黑板 A 区 → 领活 → 干完 note 回写。");
  return L.join("\n");
}
function openExport(){
  if(S.round<7){toast("还有 "+(7-S.round)+" 轮没答，别急着导出");return;}
  openSheet("md");
}
function copyMd(){
  var t=mdOut.textContent;
  try{
    var ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();
    toast("已复制到剪贴板");
  }catch(e){toast("复制失败，长按选中再复制");}
}
function saveMd(){
  try{
    var b=new Blob([mdOut.textContent],{type:"text/markdown;charset=utf-8"});
    var a=document.createElement("a");a.href=URL.createObjectURL(b);
    a.download="执行清单_"+(S.intent||"task")+".md";document.body.appendChild(a);a.click();a.remove();
    toast("已存到下载目录");
  }catch(e){toast("这个壳不支持直接下载，先复制");}
}

/* ========== 皮肤 / 说明 / toast ========== */
function setSkin(s){
  S.skin=s;
  document.querySelectorAll(".sw").forEach(function(x){x.classList.toggle("on",x.getAttribute("data-s")===s)});
  render();
}
function toggleAbout(){
  if(VIEW==="about"){show(S.started?"studio":"home");}
  else{show("about");}
}
function toast(t){var e=document.getElementById("toast");e.textContent=t;e.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){e.classList.remove("on")},1800);}

/* 倒计时 */
setInterval(function(){
  var cd=document.getElementById("cd");if(!cd)return;
  var p=cd.textContent.split(":"),s=(+p[0])*60+(+p[1]);if(s<=0){cd.textContent="00:00";return;}
  s--;cd.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
},1000);

/* 版本显示：热更新链接带 ?v= 时显示版本号 */
(function(){
  var m=location.search.match(/v=([\w.\-]+)/);
  if(m&&m[1])document.getElementById("ver").textContent="v"+m[1];
})();
