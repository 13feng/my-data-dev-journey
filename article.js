const root=document.getElementById("articleRoot");
const params=new URLSearchParams(location.search);
const slug=params.get("slug");
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");

function inline(s){
 return esc(s)
  .replace(/\x60([^\x60]+)\x60/g,"<code>$1</code>")
  .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
  .replace(/\*([^*]+)\*/g,"<em>$1</em>");
}

const sqlKeywords=new Set("SELECT FROM WHERE AND OR NOT NULL IS IN LIKE BETWEEN ORDER BY ASC DESC GROUP HAVING JOIN LEFT RIGHT INNER OUTER ON AS DISTINCT INSERT INTO VALUES UPDATE SET DELETE CREATE ALTER DROP TABLE VIEW INDEX PRIMARY KEY FOREIGN REFERENCES CASE WHEN THEN ELSE END COUNT SUM AVG MIN MAX COALESCE NVL ROW_NUMBER OVER PARTITION BY UNION ALL WITH COMMIT ROLLBACK".split(" "));
function highlightCode(source,language){
 const lang=(language||"").toLowerCase();
 const isSql=lang==="sql"||(!lang&&/\b(SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|CREATE|JOIN|GROUP BY|ORDER BY)\b/i.test(source));
 if(!isSql)return esc(source);
 const token=/--[^\n]*|'(?:''|[^'])*'|"(?:""|[^"])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_$]*\b|[^\w\s]|\s+/g;
 let result="",match;
 while((match=token.exec(source))!==null){
  const value=match[0],upper=value.toUpperCase();
  if(value.startsWith("--"))result+='<span class="sql-comment">'+esc(value)+'</span>';
  else if(value.startsWith("'")||value.startsWith('"'))result+='<span class="sql-string">'+esc(value)+'</span>';
  else if(/^\d/.test(value))result+='<span class="sql-number">'+esc(value)+'</span>';
  else if(sqlKeywords.has(upper))result+='<span class="sql-keyword">'+esc(value)+'</span>';
  else result+=esc(value);
 }
 return result;
}

function markdown(src){
 const lines=String(src||"").split(/\r?\n/);
 let out="",code=[],inCode=false,codeLang="",ul=[],ol=[],quote=[];
 const closeLists=()=>{
  if(ul.length){out+="<ul>"+ul.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ul>";ul=[];}
  if(ol.length){out+="<ol>"+ol.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ol>";ol=[];}
 };
 const closeQuote=()=>{if(quote.length){out+="<blockquote>"+quote.map(x=>"<p>"+inline(x)+"</p>").join("")+"</blockquote>";quote=[];}};
 for(const line of lines){
  const s=line.trim();
  if(s.startsWith("```")){
   closeLists();closeQuote();
   if(inCode){
    out+='<pre><code class="'+(codeLang==="sql"?"language-sql":"")+'">'+highlightCode(code.join("\n"),codeLang)+'</code></pre>';
    code=[];codeLang="";inCode=false;
   }else{inCode=true;codeLang=s.slice(3).trim().split(/\s+/)[0]||"";}
   continue;
  }
  if(inCode){code.push(line);continue;}
  if(!s){closeLists();closeQuote();continue;}
  if(/^[-*]\s+/.test(s)){
   closeQuote();if(ol.length){out+="<ol>"+ol.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ol>";ol=[];}
   ul.push(s.replace(/^[-*]\s+/,""));continue;
  }
  if(/^\d+\.\s+/.test(s)){
   closeQuote();if(ul.length){out+="<ul>"+ul.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ul>";ul=[];}
   ol.push(s.replace(/^\d+\.\s+/,""));continue;
  }
  if(/^>\s?/.test(s)){closeLists();quote.push(s.replace(/^>\s?/,""));continue;}
  closeLists();closeQuote();
  const h=s.match(/^(#{1,4})\s+(.+)$/);
  if(h){const level=h[1].length;out+="<h"+level+">"+inline(h[2])+"</h"+level+">";}
  else if(/^---+$/.test(s))out+="<hr>";
  else out+="<p>"+inline(s)+"</p>";
 }
 closeLists();closeQuote();
 if(inCode)out+='<pre><code>'+highlightCode(code.join("\n"),codeLang)+'</code></pre>';
 return out;
}

async function load(){
 if(!slug){root.innerHTML='<div class="article-error">没有指定文章。<a href="index.html">返回笔记列表</a></div>';return;}
 try{
  const res=await fetch("content-index.json?v="+Date.now(),{cache:"no-store"});
  if(!res.ok)throw new Error("索引读取失败");
  const items=await res.json();
  const index=items.findIndex(x=>x.slug===slug||x.path===slug||x.title===slug);
  if(index<0){root.innerHTML='<div class="article-error">没有找到这篇文章。<a href="index.html">返回笔记列表</a></div>';return;}
  const item=items[index];
  document.title=item.title+" - 个人学习博客";
  const temp=document.createElement("div");
  temp.innerHTML=markdown(item.body);
  const headings=[...temp.querySelectorAll("h1,h2,h3")];
  const toc=headings.length
   ?'<nav class="article-toc"><h3>文章目录</h3>'+headings.map((h,i)=>{const id="section-"+i;h.id=id;return '<a href="#'+id+'">'+esc(h.textContent)+'</a>';}).join("")+'</nav>'
   :'';
  const previous=items[index-1],next=items[index+1];
  const nav='<nav class="article-navigation">'+
   (previous?'<a class="article-nav-card" href="article.html?slug='+encodeURIComponent(previous.slug||previous.path||previous.title)+'"><small>上一篇</small><strong>← '+esc(previous.title)+'</strong></a>':'<span></span>')+
   (next?'<a class="article-nav-card next" href="article.html?slug='+encodeURIComponent(next.slug||next.path||next.title)+'"><small>下一篇</small><strong>'+esc(next.title)+' →</strong></a>':'<span></span>')+
   '</nav>';
  root.innerHTML='<div class="article-kicker">'+(item.type==="note"?"学习笔记":"技术博客")+' · '+esc(item.category||"未分类")+' · '+esc(item.date||"")+'</div>'+
   '<h1 class="article-title">'+esc(item.title)+'</h1>'+
   '<p class="article-summary">'+esc(item.summary||"")+'</p>'+
   '<div class="article-tags">'+(item.tags||[]).map(t=>"<span>"+esc(t)+"</span>").join("")+'</div>'+
   '<div class="article-layout">'+toc+'<article class="article-content">'+temp.innerHTML+'</article></div>'+nav;
  root.querySelectorAll(".article-toc a").forEach(link=>link.addEventListener("click",event=>{
   event.preventDefault();
   const target=root.querySelector(link.getAttribute("href"));
   if(target){target.scrollIntoView({behavior:"smooth",block:"start"});history.replaceState(null,"",link.getAttribute("href"));}
  }));
 }catch(e){
  root.innerHTML='<div class="article-error">文章暂时无法加载，请稍后刷新。<a href="index.html">返回笔记列表</a></div>';
 }
}
load();