const M=[
{id:"sql",n:"01",t:"数据库与 SQL",d:"从查询基础到多表分析、数据质量和性能。",a:[
["SQL 执行思路","SQL 是描述“要什么结果”的语言。SELECT 选择输出列，FROM 指定数据来源，WHERE 筛选行，GROUP BY 分组，HAVING 筛选分组，ORDER BY 排序。先理解数据集如何变化，不要只背语法。","SELECT CUST_NO, CUST_NM\nFROM LEO_NEW.FDS_CI_LON_COR_CUST_INFO\nWHERE DATA_DT = '20260921';","先确认字段类型、数据范围和结果行数。DATA_DT 若是字符型，和 DATE 类型的比较方式不同。","WHERE 的主要作用？",["筛选行","创建用户","修改表结构","启动服务"],0,"WHERE 在查询阶段筛选符合条件的记录。"],
["JOIN 多表关联","JOIN 把两个数据集按关联条件组合。银行数据常通过客户号、合同号、借据号关联客户、证件、合同、借据和产品表。","SELECT A.CUST_NO, A.CUST_NM, B.CERT_NO\nFROM FDS_CI_LON_COR_CUST_INFO A\nLEFT JOIN FDS_CI_LON_CST_CERT_INFO B\n ON A.CUST_NO=B.CUST_NO;","先确认表粒度、关联键是否唯一、是否一对多。关联后行数变多不一定是 SQL 错，可能是右表一对多。","LEFT JOIN 的特点？",["只保留两表匹配行","保留左表全部行，右表无匹配时为 NULL","自动去重","保证键唯一"],1,"LEFT JOIN 保留左表符合条件的记录。"],
["NULL、COALESCE 与 CASE","NULL 表示未知或缺失，不等于 0 或字符串 NULL。IS NULL 判断空值；COALESCE 从左到右取第一个非空值；CASE WHEN 实现条件分类。","SELECT CUST_NO,\n COALESCE(HOST_CUST_NO,FND_CUST_NO) AS CORE_CUST_CODE,\n CASE WHEN CUST_TYP='1' THEN '个人'\n      WHEN CUST_TYP='2' THEN '企业'\n      ELSE '其他' END AS CUST_TYP_NM\nFROM VIRGO.APP_CUST_BASE_INF;","字段优先级是业务规则，必须确认哪个客户号优先、是否存在冲突，不能只看 SQL 写法。","判断字段为空的正确方式？",["COL = NULL","COL IS NULL","COL = 'NULL'","COL == NULL"],1,"SQL 用 IS NULL 判断空值。"],
["GROUP BY 与数据核对","GROUP BY 按日期、法人、客户、产品等维度汇总。COUNT、SUM 等聚合函数用于核对记录数、客户数和金额。","SELECT DATA_DT, CORPORATION, COUNT(*) AS ROW_CNT\nFROM UNFD_FCT_TMP\nGROUP BY DATA_DT,CORPORATION;","数量一致不代表数据正确，还要核对金额、重复业务键、空值、关键字段和抽样明细。","筛选聚合后的分组使用？",["WHERE","HAVING","FROM","JOIN"],1,"WHERE 先筛选行，HAVING 筛选聚合后的分组。"],
["事务与 DML","INSERT 新增、UPDATE 修改、DELETE 删除。事务将多条操作作为一个工作单元，COMMIT 提交，ROLLBACK 回滚。","-- 练习环境：先检查范围\nSELECT COUNT(*) FROM DEMO_TABLE WHERE DATA_DT='20260921';\n-- 确认后才讨论 UPDATE/DELETE","生产环境修改前必须确认环境、WHERE 命中范围、审批、备份、事务和回退方案。","UPDATE 前最重要的第一步？",["直接提交","先用相同条件查询确认范围","先删表","重启数据库"],1,"先验证影响范围，防止条件错误导致大面积修改。"],
["窗口函数、CTE 与执行计划","进阶 SQL 需要理解 ROW_NUMBER、SUM OVER、WITH 公共表表达式和执行计划。窗口函数可在保留明细行的同时计算排名或分组统计。","WITH X AS (\n SELECT CUST_NO, DATA_DT,\n ROW_NUMBER() OVER(PARTITION BY CUST_NO ORDER BY DATA_DT DESC) RN\n FROM DEMO_TABLE\n)\nSELECT * FROM X WHERE RN=1;","窗口函数的 PARTITION BY 是分组范围，ORDER BY 决定组内排序。性能分析要结合索引、数据量和执行计划。","ROW_NUMBER 常用于？",["生成分组内序号","创建数据库","启动进程","修改权限"],0,"ROW_NUMBER 可对分区内行按指定顺序编号。"]]},
{id:"bank",n:"02",t:"银行业务与数据模型",d:"先理解一行数据代表什么，再理解字段和指标。",a:[
["客户、客户号与证件","客户是业务主体，但一个客户可能在不同系统拥有不同编号，也可能有多个证件或历史记录。核心客户号、信贷客户号、资金系统客户号不能仅凭字段名认为相同。","SELECT CUST_NO, COUNT(*) CNT\nFROM FDS_CI_LON_COR_CUST_INFO\nGROUP BY CUST_NO HAVING COUNT(*)>1;","先查数据字典、来源系统和映射规则，再核对唯一性、空值和历史变化。","两个系统的 CUST_NO 相同就一定是同一客户吗？",["一定","不一定，需确认编号体系和映射规则","长度相同就行","类型相同就行"],1,"不同系统编号空间可能不同，必须有明确映射关系。"],
["账户、合同、借据与余额","账户是资金载体；合同描述约定；借据通常对应一笔贷款发放/债权记录；余额是特定时点和口径下的金额。一份合同可能关联多笔借据。","SELECT DATA_DT, COUNT(*) LOAN_CNT, SUM(LCURR_BAL) BAL_SUM\nFROM UNFD_FCT_TMP GROUP BY DATA_DT;","必须先确定表粒度：一行代表客户、合同、借据还是日期快照。合同金额、借据金额、发放金额和当前余额不能混为一谈。","一份合同是否一定只有一笔借据？",["一定","不一定，可能一份合同多笔借据","借据就是客户号","可随意互换"],1,"合同和借据是不同业务对象，具体关系以业务规则为准。"],
["数据日期与批次日期","业务日期、数据日期/快照日期、任务实际运行日期可能不同。补数和重跑时必须明确处理的是哪一天的数据。","SELECT DATA_DT, COUNT(*) FROM UNFD_FCT_TMP GROUP BY DATA_DT ORDER BY DATA_DT;","DATA_DT 可能是字符、数字或 DATE。确认字段类型和项目批次参数，不能看到 YYYYMMDD 就默认它是日期类型。","批次在 9 月 22 日运行，DATA_DT 为 9 月 21 日一定错吗？",["一定错","不一定，可能处理前一日业务数据","数据库时间错","字段损坏"],1,"运行日期与数据归属日期可能不同。"],
["ODS、明细层、汇总层","数据仓库通常有接入层、明细层、汇总层和应用层。ODS 接近源系统，明细层统一口径，汇总层按主题维度聚合，应用层服务报表或数据产品。","源系统 → ODS → 明细模型 → 汇总/指标 → 报表/数据服务","不同企业分层命名不完全一致，以本项目架构规范为准。追踪一张表时，找它的上游来源和下游使用方。","ODS 通常更接近什么？",["源系统接入数据","最终报表图片","中间件安装包","权限清单"],0,"ODS 通常保存相对贴近源系统的接入数据。"]]},
{id:"dm",n:"03",t:"达梦 DM8 与迁移开发",d:"DB2 迁移、存储过程、临时表、日期转换和 dmfldr。",a:[
["DB2 到达梦：迁移验证","迁移不只是替换函数，还要验证语法、类型、NULL 语义、异常处理、事务、权限和执行结果。编译成功只代表部分检查通过。","迁移核对：参数 → 源表 → 字段映射 → 转换规则 → 目标表 → 日志/异常 → 结果比对","同一输入条件下对比新旧库记录数、金额、空值、重复键和边界日期。","过程编译成功就代表迁移完成吗？",["是","不是，还要验证业务结果和异常分支","只需看文件名","只需看注释"],1,"编译不代表业务逻辑和结果一致。"],
["存储过程阅读方法","存储过程是数据库内的程序单元。阅读陌生过程，先看参数、目标表、源表，再按初始化、取数、转换、写入、日志、异常分段。","输入参数 → 源表 → 转换 SQL → 目标表 → 执行日志/异常","你正在按批量流程学习 72 个过程，可先画数据流图，再逐段解释每条 INSERT/UPDATE 的目的。","读陌生过程最先关注？",["所有变量名","参数、源表、目标表和主流程","先改格式","删除异常处理"],1,"先建立全局结构，再深入 SQL。"],
["日期类型与异常值","'20260921' 这样的文本并不天然是 DATE。TO_DATE 是解析字符日期；非法月份、长度、空格或混合格式都可能导致转换失败。","-- 先查字段类型、长度和样例\nSELECT DATA_DT, LENGTH(DATA_DT)\nFROM SOME_TABLE WHERE DATA_DT IS NOT NULL;","排查你遇到的日期转换问题时，先确认字段真实类型、异常值、客户端显示转换，再决定是否转换。","日期转换报错首先做什么？",["强制全表转日期","确认字段类型并检查实际值","删空值","重装客户端"],1,"先确认类型与数据格式，定位异常值。"],
["全局临时表","临时表定义可供多个会话识别，但数据通常按事务或会话隔离。ON COMMIT DELETE ROWS 在提交时清行；PRESERVE ROWS 通常保留当前会话数据。","CREATE GLOBAL TEMPORARY TABLE TMP_DEMO(CUST_NO VARCHAR(30))\nON COMMIT PRESERVE ROWS;","连接池、DBeaver 多连接和会话切换会影响你能否看到之前插入的数据。","PRESERVE ROWS 表示？",["提交清空","提交后保留当前会话行","永久表","复制到其他会话"],1,"它控制提交后的临时数据保留行为。"],
["dmfldr 文件装载","dmfldr 用于数据装载。常见文件包括目标表 DDL、数据文件 DEL、控制文件 CTL 和执行日志/结果文件。","检查 DDL → 检查 DEL → 检查 CTL\n→ 执行装载 → 查看日志/返回码\n→ SQL 核对目标表","空 DEL 不一定是工具失败，但要确认业务是否允许零条数据。不能只凭 OK 文件判断数据正确。","dmfldr 显示成功后还要做什么？",["不再检查","查日志、装载数并核对目标表","删日志","重启数据库"],1,"工具成功不等于业务数据完整正确。"]]},
{id:"etl",n:"04",t:"ETL、调度与跑批",d:"流程、任务、动作、依赖、日志、失败处理和重跑。",a:[
["ETL 数据链路","ETL 是抽取、转换、加载。抽取确定来源和范围；转换处理字段映射、关联、去重和代码转换；加载写入目标。","源系统/文件 → ODS → 明细模型 → 汇总模型 → 报表/数据服务","每个阶段都要说清输入、输出、处理规则和校验方法。","ETL 的 T 是什么？",["Transfer","Transform","Terminal","Trigger"],1,"T 表示 Transform，即转换。"],
["调度：流程、任务、动作","流程组织执行链路，任务代表工作单元，动作是具体执行内容。动作可能是 Shell、SQL、文件操作或存储过程。不同调度平台术语略有差异。","流程 → 任务 → 动作\n动作执行 → 返回码/日志 → 成功或失败分支","你梳理 FLOWA/FLOWB/FLOWRA 时，要确认触发方式、任务依赖、动作内容、参数和失败策略。不要只凭 FTP_GET_FILE 名称判断动作真实行为。","看跑批任务还应检查？",["颜色","动作、依赖、参数、日志和失败策略","创建人","图标"],1,"名称不能说明执行细节，需要追踪实际动作和依赖。"],
["日志定位与安全重跑","失败定位从批次实例、失败任务、失败动作和第一条有效错误开始，再向上游检查输入和依赖。重跑前确认幂等性和重复写入风险。","批次 → 失败任务 → 失败动作 → 日志根因\n→ 上游输入 → 修复 → 评估重跑范围 → 核对","不要看到失败就直接重跑。若过程不是幂等的，可能造成重复数据或重复业务处理。","重跑前最需要确认？",["窗口是否关闭","幂等性、重复写入风险和影响范围","电脑是否联网","任务名称"],1,"先评估重跑是否安全。"]]},
{id:"linux",n:"05",t:"Linux、Xshell 与服务器",d:"SSH 连接、路径、文件、权限、进程、日志和网络。",a:[
["Xshell 与 Linux 的关系","Xshell 是 SSH/终端客户端；Linux 是服务器操作系统。使用 Xshell 连接远程主机后，输入的 Shell 命令通常在远程服务器执行。","ssh username@server-host\n# 仅为格式示意；请使用管理员提供的地址和账号","你目前没有项目服务器 IP 和可用连接信息，不要猜地址或尝试未知账号。Xshell 不是服务器，也不会自动提供权限。","Xshell 连接后命令通常在哪里执行？",["本地浏览器","远程服务器","GitHub","DBeaver"],1,"SSH 会话中的命令由远程主机 Shell 执行。"],
["目录与文件查看","Linux 以目录树组织文件。pwd 看当前位置，ls 看目录内容，cd 切换目录。绝对路径从 / 开始，相对路径依赖当前目录。","pwd\nls -lah\ncd /opt/app\nls -l","先确认当前目录再操作。不要在目录不明时运行 rm、mv 或覆盖命令。","pwd 的作用？",["显示当前目录","删除文件","看端口","看密码"],0,"pwd 输出当前工作目录。"],
["日志阅读","less 分页查看，head 查看开头，tail 查看末尾，tail -f 跟踪追加日志，grep 搜索关键词。","grep -n -i 'error\\|failed\\|exception' batch.log\ntail -n 100 batch.log","第一条 ERROR 不一定是根因，要结合时间、任务上下文和前后日志。先读日志，不要直接修改或删除。","持续查看新追加日志使用？",["tail -f","pwd","mkdir","chmod"],0,"tail -f 持续显示文件新增内容。"],
["权限、进程与资源","whoami/id 查看当前用户；ls -l 查看权限；chmod 修改权限；ps/top 查看进程；df/free 查看磁盘和内存。","whoami\nid\nps -ef | grep java\ntop\ndf -h\nfree -h","学习阶段先掌握只读检查。chmod 777、停止进程、重启服务都不是随手尝试的操作。","检查磁盘空间使用 df 的哪个参数？",["df -h","chmod","cd","whoami"],0,"df -h 以易读单位显示文件系统空间。"],
["网络和端口","连接问题可能来自 DNS、路由、防火墙、端口监听、服务进程或应用配置。端口可连接不代表应用功能正常。","ss -lntp\ncurl -I http://127.0.0.1:8080","只检查授权范围内的主机。ping 不通也不一定代表业务端口不可达。","端口可连接代表应用一定健康吗？",["是","不是，还要检查协议响应和应用日志","端口越大越好","只要 ping 通"],1,"网络连通只是其中一层。"]]},
{id:"mw",n:"06",t:"中间件与部署（逐步扩展）",d:"先建立架构概念，再学习安装、配置、启动、监控和排错。",a:[
["中间件是什么","中间件为应用提供通用支撑能力，例如请求转发、应用运行容器、消息传递、缓存和服务治理。它通常位于操作系统与业务应用之间。","浏览器 → Nginx → Java 应用/Tomcat\n                   ↓\n            达梦数据库 / Redis / 消息队列","这是常见架构示意，不代表你的项目一定使用这些组件。以项目架构图和软件清单为准。","中间件主要提供什么？",["只存 Excel","应用通用运行或通信能力","替代所有业务代码","自动修复数据库"],1,"中间件提供应用运行、请求转发、消息传递、缓存等支撑能力。"],
["JDK 与 Java 运行环境","Java 应用需要匹配的 Java 版本、环境变量、启动参数和依赖包。同一服务器可能安装多个版本。","java -version\necho $JAVA_HOME\nwhich java","部署前核对应用要求的版本、启动脚本实际使用路径和 JVM 参数。","部署 Java 应用先确认什么？",["桌面壁纸","应用要求的 Java 版本和运行环境","浏览器收藏夹","鼠标型号"],1,"版本和实际运行路径必须符合应用要求。"],
["Nginx 与 Tomcat","Nginx 常用于反向代理、静态资源和负载均衡；Tomcat 常用于运行 Java Web 应用。请求可能先到 Nginx，再转发到 Tomcat。","浏览器 → Nginx :443 → Tomcat :8080 → Java 应用","端口仅为示意。后续学习要覆盖配置文件、启动脚本、日志、健康检查、证书和回退流程。","Nginx 反向代理通常做什么？",["把请求转发给后端服务","替代 Java 业务逻辑","创建数据库表","替代 Linux 内核"],0,"反向代理接收请求并按配置转发给后端服务。"],
["部署流程与变更控制","部署不只是复制安装包。要确认版本、依赖、配置、端口、权限、启动顺序、健康检查、日志位置、监控和回退方案。","检查环境 → 准备安装包/配置 → 备份 → 部署 → 启动 → 健康检查 → 验证 → 记录","未来会按你实际接触的中间件逐个增加实操实验。未确认项目组件前，不预设具体产品。","部署前必须准备什么？",["只要安装包","版本/配置/依赖/备份/验证和回退方案","只要端口","只要管理员密码"],1,"可靠部署需要完整准备、验证和回退方案。"]]}
];
const words=[["Schema","数据库对象的命名空间/模式，用于组织表、视图、存储过程等对象。"],["表粒度","一行数据代表的业务层级，例如一个客户、一笔借据或某日快照。"],["NULL","表示未知或缺失，不等于 0、空字符串或文本 NULL。"],["主键","唯一标识表中每一行的列或列组合。"],["ETL","抽取、转换、加载的数据处理过程。"],["ODS","通常用于接入和保存接近源系统的数据，实际以项目规范为准。"],["幂等","同一操作重复执行，结果仍保持预期一致；重跑设计中很重要。"],["批次日期","批处理所对应的数据归属日期，需与任务实际运行日期区分。"],["SSH","安全远程登录协议，Xshell/MobaXterm 可通过 SSH 连接服务器。"],["Shell","用户与操作系统交互的命令解释环境，也可编写自动化脚本。"],["进程","正在运行的程序实例。"],["端口","主机上区分网络服务入口的逻辑编号。"],["中间件","为应用提供通用支撑能力的软件，如 Web 服务器、应用容器、消息队列和缓存。"],["反向代理","接收客户端请求并将其转发给后端服务。"],["数据映射","定义源字段如何对应目标字段，包括转换规则、默认值和代码转换。"]];
const all=M.flatMap(m=>m.a.map((x,i)=>({id:m.id+"-"+i,m,t:x})));
const key="journeyV3";let st=JSON.parse(localStorage.getItem(key)||"{}");
const $=s=>document.querySelector(s);const safe=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
function status(x){return st[x]||"未学习"}function save(){localStorage.setItem(key,JSON.stringify(st));renderProgress();renderModules();renderTopics();renderPractice()}
function renderProgress(){let n=all.filter(x=>status(x.id)==="已掌握").length,p=Math.round(n/all.length*100);$("#percent").textContent=p+"%";$("#bar").style.width=p+"%";$("#count").textContent=`已掌握 ${n}/${all.length} 个知识点；学习中 ${all.filter(x=>status(x.id)==="学习中").length} 个。`}
function view(id){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===id));document.querySelectorAll("aside button").forEach(x=>x.classList.toggle("active",x.dataset.view===id||(id==="detail"&&x.dataset.view==="topics")))}
document.querySelectorAll(".sidebar button[data-view]").forEach(b=>b.onclick=()=>{
  view(b.dataset.view);
  document.querySelectorAll(".sidebar button[data-view]").forEach(x=>x.classList.toggle("active",x===b));
  if(b.dataset.contentType){
    $("#contentType").value=b.dataset.contentType;
    $("#libraryHeading").textContent=b.dataset.contentType==="article"?"技术博客":"学习笔记";
    $("#libraryDescription").textContent=b.dataset.contentType==="article"?"集中浏览技术文章、项目实践和问题解决记录。":"按知识分类整理学习过程、概念解释和实操笔记。";
    $("#contentSearch").value="";
    activeTag="all";
    loadContentLibrary();
  }
});
document.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{view(b.dataset.jump);document.querySelectorAll(".sidebar button[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===b.dataset.jump))});
function renderModules(){$("#modules").innerHTML=M.map(m=>`<article class="module" data-m="${m.id}"><small>MODULE ${m.n}</small><h3>${m.t}</h3><p>${m.d}</p><p>${m.a.filter((x,i)=>status(m.id+"-"+i)==="已掌握").length}/${m.a.length} 已掌握 · ${m.a.length} 个主题</p></article>`).join("");document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{$("#filter").value=b.dataset.m;renderTopics();view("topics")})}
function renderTopics(){let q=($("#search")?.value||"").toLowerCase(),f=$("#filter")?.value||"all";let a=all.filter(x=>(f==="all"||x.m.id===f)&&(x.t[0]+x.t[1]+x.m.t).toLowerCase().includes(q));$("#topicList").innerHTML=a.map(x=>`<article class="topic" data-open="${x.id}"><div><b>${x.t[0]}</b><p>${x.m.t}</p></div><span class="status ${status(x.id)==="已掌握"?"done":status(x.id)==="学习中"?"learning":""}">${status(x.id)}</span></article>`).join("")||"<p>没有找到匹配内容。</p>";document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>open(b.dataset.open))}
function open(id){let x=all.find(y=>y.id===id),t=x.t;$("#detailBody").innerHTML=`<article class="detail"><div class="kicker">MODULE ${x.m.n} · ${x.m.t}</div><h2>${t[0]}</h2><p class="intro">${t[1]}</p><section class="part"><h3>为什么要学</h3><p>${t[3]}</p></section><section class="part"><h3>示例与理解</h3><pre class="code">${safe(t[2])}</pre></section><section class="part"><h3>关键提醒</h3><div class="callout">${t[3]}</div></section><div class="quiz"><b>随堂练习</b><p>${t[4]}</p>${t[5].map((o,i)=>`<label class="opt"><input type="radio" name="q" value="${i}"> ${o}</label>`).join("")}<button id="check">提交答案</button><p id="result" class="result"></p></div><div class="actions"><b>学习状态：</b>${["未学习","学习中","已掌握"].map(s=>`<button data-state="${s}" class="${status(id)===s?"sel":""}">${s}</button>`).join("")}</div></article>`;view("detail");$("#check").onclick=()=>{let v=document.querySelector('input[name="q"]:checked');$("#result").textContent=!v?"请先选择答案。":Number(v.value)===t[6]?"回答正确！"+t[7]:"再想一想。"+t[7];$("#result").style.color=v&&Number(v.value)===t[6]?"#16845b":"#a56512"};document.querySelectorAll("[data-state]").forEach(b=>b.onclick=()=>{st[id]=b.dataset.state;save();open(id)})}
function renderPractice(){$("#practiceList").innerHTML=all.map(x=>`<article class="practice"><div><b>${x.t[0]}</b><small>${x.m.t}</small></div><button data-go="${x.id}">开始练习</button></article>`).join("");document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>open(b.dataset.go))}
function renderWords(){let q=($("#wordSearch").value||"").toLowerCase();$("#wordList").innerHTML=words.filter(w=>(w[0]+w[1]).toLowerCase().includes(q)).map(w=>`<article class="word"><b>${w[0]}</b><p>${w[1]}</p></article>`).join("")}
$("#search").oninput=renderTopics;$("#filter").innerHTML+=[...M].map(m=>`<option value="${m.id}">${m.t}</option>`).join("");$("#filter").onchange=renderTopics;$("#back").onclick=()=>view("topics");$("#wordSearch").oninput=renderWords;renderProgress();renderModules();renderTopics();renderPractice();renderWords();

// ===== CMS Markdown content library =====
let cmsItems = [];
let activeTag = "all";
const escapeHTML = value => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
function renderMarkdown(source) {
  const lines = String(source || "").split(/\r?\n/);
  let html = "", inCode = false, code = [], list = [];
  const inline = s => escapeHTML(s)
    .replace(/\x60([^\x60]+)\x60/g,"<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g,"<em>$1</em>");
  const closeList = () => { if (list.length) { html += "<ul>" + list.map(x=>"<li>"+inline(x)+"</li>").join("") + "</ul>"; list=[]; } };
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      closeList();
      if (inCode) { html += "<pre><code>"+escapeHTML(code.join("\n"))+"</code></pre>"; code=[]; inCode=false; }
      else inCode=true;
      continue;
    }
    if (inCode) { code.push(line); continue; }
    const s=line.trim();
    if (!s) { closeList(); continue; }
    if (/^[-*]\s+/.test(s)) { list.push(s.replace(/^[-*]\s+/,"")); continue; }
    closeList();
    const h=s.match(/^(#{1,4})\s+(.+)$/);
    if (h) { const n=h[1].length; html += "<h"+n+">"+inline(h[2])+"</h"+n+">"; }
    else if (/^---+$/.test(s)) html += "<hr>";
    else html += "<p>"+inline(s)+"</p>";
  }
  closeList();
  if (inCode) html += "<pre><code>"+escapeHTML(code.join("\n"))+"</code></pre>";
  return html;
}
function renderContentLibrary() {
  const query = ($("#contentSearch")?.value || "").trim().toLowerCase();
  const type = $("#contentType")?.value || "all";
  const category = $("#contentCategory")?.value || "all";
  const filtered = cmsItems.filter(item =>
    (type==="all" || item.type===type) &&
    (category==="all" || item.category===category) &&
    (activeTag==="all" || (item.tags||[]).includes(activeTag)) &&
    [item.title,item.summary,item.category,item.body,(item.tags||[]).join(" ")].join(" ").toLowerCase().includes(query)
  );
  $("#contentList").innerHTML = filtered.length ? filtered.map((item,index)=>`
    <article class="content-card" data-content-index="${cmsItems.indexOf(item)}">
      <div class="content-meta">${item.type==="note"?"学习笔记":"技术博客"} · ${escapeHTML(item.category||"未分类")} · ${escapeHTML(item.date||"")}</div>
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.summary||"暂无摘要")}</p>
      <div class="content-tags">${(item.tags||[]).map(tag=>'<span>'+escapeHTML(tag)+'</span>').join("")}</div>
      <small>打开全文 →</small>
    </article>`).join("") : "<p>没有找到匹配的笔记或文章。</p>";
  document.querySelectorAll("[data-content-index]").forEach(card=>card.onclick=()=>{const item=cmsItems[Number(card.dataset.contentIndex)];if(item)location.href="article.html?slug="+encodeURIComponent(item.slug||item.path||item.title)});
  const tags=[...new Set(cmsItems.flatMap(x=>x.tags||[]))].sort();
  $("#contentTags").innerHTML = ['all',...tags].map(tag=>'<button class="'+(activeTag===tag?'active':'')+'" data-tag="'+escapeHTML(tag)+'">'+(tag==="all"?"全部标签":escapeHTML(tag))+'</button>').join("");
  document.querySelectorAll("[data-tag]").forEach(b=>b.onclick=()=>{activeTag=b.dataset.tag;renderContentLibrary()});
}
function showContent(index) {
  const item=cmsItems[index]; if(!item) return;
  $("#contentList").hidden=true; $("#contentTags").hidden=true;
  $("#contentSearch").parentElement.hidden=true; $("#contentDetail").hidden=false;
  $("#contentBody").innerHTML='<div class="content-meta">'+(item.type==="note"?"学习笔记":"技术博客")+' · '+escapeHTML(item.category||"未分类")+' · '+escapeHTML(item.date||"")+'</div><h2>'+escapeHTML(item.title)+'</h2><p class="content-summary">'+escapeHTML(item.summary||"")+'</p><div class="content-tags">'+(item.tags||[]).map(t=>'<span>'+escapeHTML(t)+'</span>').join("")+'</div><div class="markdown-body">'+renderMarkdown(item.body)+'</div>';
  $("#contentBack").onclick=()=>{$("#contentDetail").hidden=true;$("#contentList").hidden=false;$("#contentTags").hidden=false;$("#contentSearch").parentElement.hidden=false};
}
async function loadContentLibrary() {
  const list=$("#contentList");
  try {
    const response=await fetch("content-index.json?v="+Date.now(),{cache:"no-store"});
    if(!response.ok) throw new Error("HTTP "+response.status);
    cmsItems=await response.json();
    let taxonomyCategories=[];
    try {
      const taxonomyResponse=await fetch("knowledge-categories.json?v="+Date.now(),{cache:"no-store"});
      if(taxonomyResponse.ok) {
        const taxonomy=await taxonomyResponse.json();
        taxonomyCategories=(taxonomy.categories||[]).flatMap(group=>[
          group.name,
          ...(group.children||[]).map(child=>child.name)
        ]);
      }
    } catch(taxonomyError) {
      console.warn("知识分类配置暂时不可用，使用内容中已有分类。",taxonomyError);
    }
    const existingCategories=cmsItems.map(x=>x.category).filter(Boolean);
    const categories=[...new Set([...taxonomyCategories,...existingCategories])];
    $("#contentCategory").innerHTML='<option value="all">全部分类</option>'+categories.map(c=>'<option value="'+escapeHTML(c)+'">'+escapeHTML(c)+'</option>').join("");
    list.innerHTML=cmsItems.length?"":"<p>目前还没有发布笔记或文章。</p>";
    renderContentLibrary();
  } catch(error) {
    list.innerHTML='<p class="load-error">暂时无法读取内容索引。请稍后刷新；如果刚新增笔记，GitHub Actions 可能还在生成索引。</p>';
  }
}
$("#contentSearch")?.addEventListener("input",renderContentLibrary);
$("#contentType")?.addEventListener("change",renderContentLibrary);
$("#contentCategory")?.addEventListener("change",renderContentLibrary);

