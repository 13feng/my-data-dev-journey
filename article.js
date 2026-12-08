const root=document.getElementById("articleRoot");
const params=new URLSearchParams(location.search);
const slug=params.get("slug");
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
function inline(s){return esc(s).replace(/\x60([^\x60]+)\x60/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>");}
function markdown(src){
 const lines=String(src||"").split(/\r?\n/);let out="",code=[],inCode=false,ul=[],ol=[],quote=[];
 const closeLists=()=>{if(ul.length){out+="<ul>"+ul.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ul>";ul=[];}if(ol.length){out+="<ol>"+ol.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ol>";ol=[];}};
 const closeQuote=()=>{if(quote.length){out+="<blockquote>"+quote.map(x=>"<p>"+inline(x)+"</p>").join("")+"</blockquote>";quote=[];}};
 for(const line of lines){
  const s=line.trim();
  if(s.startsWith("```")){closeLists();closeQuote();if(inCode){out+="<pre><code>"+esc(code.join("\n"))+"</code></pre>";code=[];inCode=false;}else inCode=true;continue;}
  if(inCode){code.push(line);continue;}
  if(!s){closeLists();closeQuote();continue;}
  if(/^[-*]\s+/.test(s)){closeQuote();if(ol.length){out+="<ol>"+ol.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ol>";ol=[];}ul.push(s.replace(/^[-*]\s+/,""));continue;}
  if(/^\d+\.\s+/.test(s)){closeQuote();if(ul.length){out+="<ul>"+ul.map(x=>"<li>"+inline(x)+"</li>").join("")+"</ul>";ul=[];}ol.push(s.replace(/^\d+\.\s+/,""));continue;}
  if(/^>\s?/.test(s)){closeLists();quote.push(s.replace(/^>\s?/,""));continue;}
  closeLists();closeQuote();
  const h=s.match(/^(#{1,4})\s+(.+)$/);
  if(h){const level=h[1].length;const id="section-"+(out.match(/id="section-/g)||[]).length;out+="<h"+level+' id="'+id+'">'+inline(h[2])+"</h"+level+">";}
  else if(/^---+$/.test(s))out+="<hr>";
  else out+="<p>"+inline(s)+"</p>";
 }
 closeLists();closeQuote();if(inCode)out+="<pre><code>"+esc(code.join("\n"))+"</code></pre>";
 return out;
}
async function load(){
 if(!slug){root.innerHTML='<div class="article-error">没有指定文章。<a href="index.html">返回笔记列表</a></div>';return;}
 try{
  const res=await fetch("content-index.json?v="+Date.now(),{cache:"no-store"});
  if(!res.ok)throw new Error("索引读取失败");
  const items=await res.json();
  const item=items.find(x=>x.slug===slug||x.path===slug||x.title===slug);
  if(!item){root.innerHTML='<div class="article-error">没有找到这篇文章。<a href="index.html">返回笔记列表</a></div>';return;}
  document.title=item.title+" - 个人学习博客";
  const body=markdown(item.body);
  const temp=document.createElement("div");temp.innerHTML=body;
  const headings=[...temp.querySelectorAll("h1,h2,h3")];
  const toc=headings.length?'<nav class="article-toc"><h3>文章目录</h3>'+headings.map((h,i)=>{const id="section-"+i;h.id=id;return '<a href="#'+id+'">'+esc(h.textContent)+'</a>';}).join("")+'</nav>':'';
  root.innerHTML='<div class="article-kicker">'+(item.type==="note"?"学习笔记":"技术博客")+' · '+esc(item.category||"未分类")+' · '+esc(item.date||"")+'</div><h1 class="article-title">'+esc(item.title)+'</h1><p class="article-summary">'+esc(item.summary||"")+'</p><div class="article-tags">'+(item.tags||[]).map(t=>"<span>"+esc(t)+"</span>").join("")+'</div><div class="article-layout">'+toc+'<article class="article-content">'+temp.innerHTML+'</article></div>';
 }catch(e){root.innerHTML='<div class="article-error">文章暂时无法加载，请稍后刷新。<a href="index.html">返回笔记列表</a></div>';}
}
load();