const modules = [
 {id:"concept",name:"一、数据库基本概念",items:[
  {id:"database",name:"1. 数据库是什么",status:"done",desc:"数据库可以理解成一个有组织地保存数据的地方。它不只是一个 Excel 文件，而是由数据库管理系统负责保存、查询、维护和保护数据。",example:"例如银行系统会保存客户、账户、贷款、交易等数据。数据库负责管理这些数据，让程序可以按规则读取和处理。",tip:"记住：数据库是存放和管理数据的地方；数据库管理系统（DBMS）是管理数据库的软件，例如达梦 DM、Oracle、MySQL。",q:"数据库最主要的作用是什么？",opts:["只用来写代码","有组织地存储、管理和查询数据","只负责制作报表"],ans:1,why:"数据库的核心作用是保存和管理数据，并支持安全、有效地查询和处理。"},
  {id:"dbms",name:"2. 数据库管理系统 DBMS",status:"done",desc:"DBMS 是管理数据库的软件。我们通过 SQL 或数据库客户端向它发出指令，它负责执行。",example:"达梦数据库（DM）就是一种 DBMS。DBeaver 是数据库客户端工具，帮助我们连接数据库、写 SQL、查看表。",tip:"不要把 DBeaver 和达梦数据库混为一谈：DBeaver 是客户端，达梦是数据库管理系统。",q:"下面哪个是数据库客户端工具？",opts:["DBeaver","达梦 DM 数据库引擎","业务数据表"],ans:0,why:"DBeaver 是客户端工具；达梦 DM 是数据库管理系统。"},
  {id:"user",name:"3. 用户是什么",status:"done",desc:"数据库用户通常用于登录数据库、拥有对象，并通过权限控制可以做什么。不同用户可以负责不同业务或开发任务。",example:"例如 LEO_NEW 用户下面可以创建表、视图、存储过程。用户能不能查询或修改其他用户的表，要看是否获得相应权限。",tip:"用户和表不是一回事。用户是数据库中的身份/对象所有者，表是保存具体数据的对象。",q:"数据库用户最主要关联的是什么？",opts:["登录身份、对象归属和权限","只代表一张表","只代表一条数据"],ans:0,why:"用户用于身份认证、对象管理和权限控制。"},
  {id:"schema",name:"4. Schema 是什么",status:"done",desc:"Schema 可以理解为数据库对象的一个命名空间或集合，用来组织表、视图、存储过程等对象。在达梦中，Schema 通常与用户关联。",example:"LEO_NEW.FDS_CI_LON_GRPMBR_LMTALE_INFO：LEO_NEW 是 Schema/对象所属用户，后面是表名。",tip:"看到 A.TABLE_NAME 这种写法时，点号前面通常是 Schema 或用户名称，后面是对象名称。",q:"LEO_NEW.FDS_CI_LON_GRPMBR_LMTALE_INFO 中，表名是哪一部分？",opts:["LEO_NEW","FDS_CI_LON_GRPMBR_LMTALE_INFO","两部分都是字段"],ans:1,why:"点号后面是表名，点号前面是 Schema/用户名。"},
  {id:"table",name:"5. 表、行、列是什么",status:"done",desc:"表是数据库中最常见的数据对象。表由行和列组成：一行通常表示一条记录，一列表示一种属性。",example:"客户表中，一行可能代表一个客户；CUST_NO 是客户编号列，CUST_NM 是客户名称列。",tip:"字段和列通常可以理解为同一个概念；记录和行通常也可以对应理解。",q:"客户表中的一行通常代表什么？",opts:["一个字段","一条客户记录","一个数据库用户"],ans:1,why:"一行代表一条记录，例如一个客户的信息。"},
  {id:"field",name:"6. 字段和数据是什么",status:"done",desc:"字段定义了每条记录要保存哪些内容；数据是字段中实际保存的值。",example:"字段：CUST_NM；某一行的数据：张三。字段：DATA_DT；某一行的数据：20261207。",tip:"字段是结构，数据是内容。字段名相同，不代表每一行的数据都相同。",q:"CUST_NM 是“张三”中的哪一个？",opts:["字段名","实际数据值","数据库用户"],ans:0,why:"CUST_NM 是字段名，“张三”才是某条记录中的实际数据值。"}
 ]},
 {id:"objects",name:"二、数据库对象",items:[
  {id:"objecttypes",name:"7. 常见数据库对象",desc:"数据库对象是数据库中可以被创建和管理的结构。常见对象包括表、视图、索引、序列、存储过程、函数等。",example:"表：保存数据；视图：保存查询定义；索引：帮助加快检索；存储过程：保存一组可执行的 SQL/过程逻辑。",tip:"你现在项目里经常接触的是表和存储过程，后面会逐步学习视图、索引等。",q:"哪种对象主要用于保存一组可执行的数据库处理逻辑？",opts:["存储过程","普通字段","数据行"],ans:0,why:"存储过程可以封装一组 SQL 和过程逻辑。"},
  {id:"view",name:"8. 视图是什么",desc:"视图可以理解为保存起来的一条查询定义。查询视图时，数据库通常根据定义读取底层表的数据。",example:"CREATE VIEW V_CUST AS SELECT CUST_NO, CUST_NM FROM CUSTOMER;",tip:"视图看起来像一张表，但它通常不是独立保存一份完整数据的普通表。",q:"普通视图主要保存什么？",opts:["查询定义","数据库服务器文件","用户密码"],ans:0,why:"普通视图主要保存查询定义，数据来自底层对象。"},
  {id:"index",name:"9. 索引是什么",desc:"索引是帮助数据库更快找到数据的结构。可以类比书本目录：先通过目录定位，再读取正文。",example:"CREATE INDEX IDX_CUST_NO ON CUSTOMER(CUST_NO);",tip:"索引不是越多越好，索引会占用空间，也会增加插入、更新、删除时的维护成本。",q:"索引最主要的用途是什么？",opts:["加快符合条件的数据查找","代替所有数据表","自动修复错误数据"],ans:0,why:"索引主要帮助数据库更高效地定位数据。"},
  {id:"procedure",name:"10. 存储过程是什么",desc:"存储过程是保存在数据库中的一段可执行程序，可以包含变量、SQL、判断、循环和异常处理。",example:"CREATE OR REPLACE PROCEDURE P_TEST AS\\nBEGIN\\n  NULL;\\nEND;\\n/",tip:"项目中的 PRC_ 开头对象很多是存储过程。分析时先找 INSERT INTO，再看数据来自哪些 FROM/JOIN。",q:"存储过程通常可以包含什么？",opts:["只有一列数据","SQL、变量、判断和异常处理","只能存放图片"],ans:1,why:"存储过程可以封装完整的数据库处理逻辑。"}
 ]},
 {id:"permissions",name:"三、权限与关系",items:[
  {id:"privilege",name:"11. 权限是什么",desc:"权限决定用户可以对数据库对象做什么，例如查询、插入、更新、删除或执行存储过程。",example:"GRANT SELECT ON LEO_NEW.CUSTOMER TO TEST_USER;",tip:"能连接数据库，不代表能访问所有表；能查询，也不代表能修改。",q:"GRANT SELECT 通常表示授予什么权限？",opts:["查询","删除","建库"],ans:0,why:"SELECT 是查询权限。"},
  {id:"primarykey",name:"12. 主键是什么",desc:"主键用于唯一标识表中的每一行，通常要求唯一且不能为空。",example:"CREATE TABLE CUSTOMER (CUST_NO VARCHAR(20) PRIMARY KEY, CUST_NM VARCHAR(100));",tip:"客户编号、账户编号等字段常被设计为主键或业务唯一标识，但具体以表结构为准。",q:"主键最主要的特点是什么？",opts:["可以重复","唯一标识一行记录","只能保存日期"],ans:1,why:"主键用于唯一标识一行，不能重复且不能为 NULL。"},
  {id:"foreignkey",name:"13. 外键是什么",desc:"外键用于建立表与表之间的引用关系，保证引用的数据符合约束。",example:"订单表中的 CUST_NO 可以引用客户表的 CUST_NO。",tip:"实际银行项目里也会通过业务字段关联表，不一定都建立数据库外键约束。",q:"外键主要用于什么？",opts:["建立表之间的引用关系","给字段改名","自动生成报表"],ans:0,why:"外键用于表达和约束表之间的引用关系。"}
 ]},
 {id:"structure",name:"四、表结构与字段类型",items:[
  {id:"types",name:"14. 常见数据类型",desc:"字段类型决定这个字段适合保存什么内容。常见类型包括字符、整数、小数、日期时间等。",example:"CUST_NO VARCHAR(30)\\nAGE INT\\nBALANCE DECIMAL(18,2)\\nDATA_DT DATE",tip:"金额一般要注意精度，不能随便用浮点数替代；日期字段也要分清 DATE 类型和字符形式的日期。",q:"金额字段通常更适合使用哪种类型？",opts:["DECIMAL","BLOB","CHAR(1)"],ans:0,why:"DECIMAL 可以指定精度和小数位数，适合金额等精确数值。"},
  {id:"constraints",name:"15. 常见约束",desc:"约束用于限制字段或记录的数据规则，例如不能为空、不能重复、必须符合引用关系。",example:"NOT NULL：不能为空\\nUNIQUE：值不能重复\\nPRIMARY KEY：主键\\nDEFAULT：默认值",tip:"看建表语句时，除了字段类型，也要留意 NOT NULL、主键和默认值。",q:"NOT NULL 表示什么？",opts:["字段值不能为空","字段值必须重复","字段只能是数字"],ans:0,why:"NOT NULL 要求该字段不能保存 NULL。"},
  {id:"ddl",name:"16. 查看和修改表结构",desc:"表结构描述表有哪些字段、字段类型、长度、是否允许为空等信息。学习时先学会查看结构，再学习修改结构。",example:"DESC TABLE_NAME;\\nALTER TABLE TABLE_NAME ADD NEW_COL VARCHAR(20);",tip:"先在本地练习环境操作。生产库不要随意执行 ALTER、DROP 等结构修改语句。",q:"想查看一张表有哪些字段，应该先做什么？",opts:["查看表结构","直接删除表","先更新全部数据"],ans:0,why:"先查看表结构，确认字段名称、类型和约束。"}
 ]}
];

const stateKey="dbBasicsLearningV2";
let progress=JSON.parse(localStorage.getItem(stateKey)||"{}");
let current=null;
const allItems=modules.flatMap(m=>m.items);
function save(){localStorage.setItem(stateKey,JSON.stringify(progress));renderStats();renderTree();}
function statusOf(item){return progress[item.id]||item.status||"todo";}
function renderStats(){let done=allItems.filter(x=>statusOf(x)==="done").length;document.getElementById("doneCount").textContent=done;document.getElementById("totalCount").textContent=allItems.length;document.getElementById("progressPercent").textContent=Math.round(done/allItems.length*100)+"%";}
function renderTree(){const root=document.getElementById("treeRoot");root.innerHTML="";modules.forEach((m,idx)=>{let div=document.createElement("div");div.className="branch";let head=document.createElement("button");head.className="branch-head";head.innerHTML=`<span>${m.name}</span><span>⌄</span>`;let items=document.createElement("div");items.className="branch-items";m.items.forEach(it=>{let b=document.createElement("button");b.className="tree-item"+(current===it.id?" active":"");let s=statusOf(it);b.innerHTML=`<span>${it.name}</span><span class="status">${s==="done"?"✓ 已掌握":s==="learning"?"学习中":"未学习"}</span>`;b.onclick=()=>showLesson(it);items.appendChild(b);});head.onclick=()=>items.hidden=!items.hidden;div.append(head,items);root.appendChild(div);});}
function showLesson(it){current=it.id;renderTree();let status=statusOf(it);document.getElementById("lesson").innerHTML=`
 <div class="eyebrow">DATABASE BASICS</div><h3>${it.name}</h3>
 <p class="lead">${it.desc}</p>
 <h4>举个例子</h4><div class="example">${it.example}</div>
 <div class="tip"><b>学习提醒：</b>${it.tip}</div>
 <div class="lesson-actions">
 <button class="btn" onclick="setStatus('${it.id}','done')">标记为已掌握</button>
 <button class="btn secondary" onclick="setStatus('${it.id}','learning')">标记为学习中</button>
 <button class="btn secondary" onclick="setStatus('${it.id}','todo')">重置状态</button>
 </div>
 <div class="quiz"><h4>随堂练习</h4><p>${it.q}</p>
 ${it.opts.map((o,i)=>`<label class="quiz-option"><input type="radio" name="answer" value="${i}">${o}</label>`).join("")}
 <button class="btn" onclick="checkAnswer('${it.id}')">提交答案</button>
 <div id="feedback" class="feedback"></div></div>`;}
function setStatus(id,s){progress[id]=s;save();let it=allItems.find(x=>x.id===id);if(it)showLesson(it);}
function checkAnswer(id){let it=allItems.find(x=>x.id===id);let chosen=document.querySelector('input[name="answer"]:checked');let fb=document.getElementById("feedback");if(!chosen){fb.className="feedback bad";fb.textContent="先选择一个答案再提交哦。";return;}if(Number(chosen.value)===it.ans){fb.className="feedback good";fb.textContent="回答正确！"+it.why;progress[id]="done";save();}else{fb.className="feedback bad";fb.textContent="这次不对，再想一想。解析："+it.why;}}
document.getElementById("reviewBtn").onclick=()=>{let item=allItems.find(x=>statusOf(x)!=="done");if(item){showLesson(item);document.getElementById("database").scrollIntoView({behavior:"smooth"});}else alert("太好了！目前所有知识点都标记为已掌握，可以定期复习。");};
renderStats();renderTree();
