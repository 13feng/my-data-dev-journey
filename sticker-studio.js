const canvas=document.getElementById("stickerCanvas");
const ctx=canvas.getContext("2d");
const $=id=>document.getElementById(id);
let uploadedImage=null;
const defaults={stickerText:"继续学习！",textColor:"#173b73",strokeColor:"#ffffff",bgColor:"#ffe08a",fontSize:"52",fontFamily:"Microsoft YaHei, sans-serif",stickerEmoji:"✨",transparent:false,showBorder:true};
function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function draw(){
  const text=$("stickerText").value.trim()||" ";
  const emoji=$("stickerEmoji").value.trim();
  const size=Number($("fontSize").value);
  const transparent=$("transparent").checked;
  const showBorder=$("showBorder").checked;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(!transparent){
    roundedRect(70,90,884,844,100);
    ctx.fillStyle=$("bgColor").value;ctx.fill();
    if(showBorder){ctx.lineWidth=28;ctx.strokeStyle="#fff";ctx.stroke()}
  }else if(showBorder){
    roundedRect(115,135,794,754,90);
    ctx.lineWidth=24;ctx.strokeStyle="#fff";ctx.stroke();
  }
  if(uploadedImage){
    const maxW=480,maxH=430,ratio=Math.min(maxW/uploadedImage.width,maxH/uploadedImage.height);
    const w=uploadedImage.width*ratio,h=uploadedImage.height*ratio;
    const x=(1024-w)/2,y=emoji?250:220;
    ctx.save();
    if(showBorder){ctx.shadowColor="#fff";ctx.shadowBlur=0;ctx.lineWidth=22;ctx.strokeStyle="#fff";ctx.strokeRect(x-8,y-8,w+16,h+16)}
    ctx.drawImage(uploadedImage,x,y,w,h);ctx.restore();
  }
  if(emoji){
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="112px 'Apple Color Emoji','Segoe UI Emoji',sans-serif";
    ctx.fillText(emoji,512,uploadedImage?190:330);
  }
  const maxWidth=790;
  let fontSize=size;
  ctx.font="900 "+fontSize+"px "+$("fontFamily").value;
  while(ctx.measureText(text).width>maxWidth&&fontSize>22){fontSize-=2;ctx.font="900 "+fontSize+"px "+$("fontFamily").value}
  const textY=uploadedImage?790:(emoji?650:535);
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
  if(showBorder){ctx.lineWidth=Math.max(18,fontSize*.32);ctx.strokeStyle=$("strokeColor").value;ctx.strokeText(text,512,textY,maxWidth+40)}
  ctx.fillStyle=$("textColor").value;ctx.fillText(text,512,textY,maxWidth+40);
}
["stickerText","textColor","strokeColor","bgColor","fontSize","fontFamily","stickerEmoji","transparent","showBorder"].forEach(id=>$(id).addEventListener("input",draw));
$("imageUpload").addEventListener("change",event=>{
  const file=event.target.files&&event.target.files[0];
  if(!file){uploadedImage=null;draw();return}
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)){alert("请选择 PNG、JPG 或 WebP 图片。");event.target.value="";return}
  const reader=new FileReader();
  reader.onload=()=>{
    const img=new Image();
    img.onload=()=>{uploadedImage=img;draw()};
    img.onerror=()=>alert("图片读取失败，请换一张图片。");
    img.src=reader.result;
  };
  reader.readAsDataURL(file);
});
$("downloadBtn").addEventListener("click",()=>{
  draw();
  canvas.toBlob(blob=>{
    if(!blob){alert("导出失败，请重试。");return}
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="我的贴纸.png";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
  },"image/png");
});
$("resetBtn").addEventListener("click",()=>{
  Object.entries(defaults).forEach(([key,value])=>{const el=$(key);if(!el)return;if(el.type==="checkbox")el.checked=value;else el.value=value});
  $("imageUpload").value="";uploadedImage=null;draw();
});
document.querySelectorAll("[data-text]").forEach(button=>button.addEventListener("click",()=>{
  $("stickerText").value=button.dataset.text;$("stickerEmoji").value=button.dataset.emoji||"";
  $("transparent").checked=false;draw();
}));
draw();