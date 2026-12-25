import {setupLetter} from './letter.js'
const request=window.fetch.bind(window)
const result=document.querySelector('#result')
const code=location.hash.slice(1)
window.addEventListener('hashchange',()=>location.reload())
async function unpack(name,key){
  const r=await request('./'+name+'.bin')
  if(!r.ok)throw Error('network')
  const packet=new Uint8Array(await r.arrayBuffer())
  return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12)},key,packet.subarray(12)))
}
function album(items){
  const btn=document.querySelector('#album')
  const viewer=document.createElement('dialog')
  viewer.id='memories'
  viewer.setAttribute('aria-label','照片相册')
  viewer.innerHTML='<button aria-label="关闭相册" id="hide-album">×</button><img alt="圣诞回忆"><div><button id="prev">上一张</button><output></output><button id="next">下一张</button></div>'
  document.body.append(viewer)
  const photo=viewer.querySelector('img')
  let i=0,x
  function change(n){
    i=(i+n+items.length)%items.length
    photo.src=items[i]
    viewer.querySelector('output').value=(i+1)+' / '+items.length
  }
  viewer.querySelector('#prev').onclick=()=>change(-1)
  viewer.querySelector('#next').onclick=()=>change(1)
  const close=viewer.querySelector('#hide-album')
  close.onclick=()=>viewer.close()
  close.addEventListener('touchend',event=>{
    const touch=event.changedTouches[0]
    if(touch && document.elementFromPoint(touch.clientX,touch.clientY)===close){
      event.preventDefault()
      viewer.close()
    }
  },{passive:false})
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
  viewer.onkeydown=e=>{
    e.stopPropagation()
    if(e.key==='ArrowLeft')change(-1)
    if(e.key==='ArrowRight')change(1)
  }
  photo.ontouchstart=e=>x=e.touches[0].clientX
  photo.ontouchend=e=>{const d=x-e.changedTouches[0].clientX;if(Math.abs(d)>40)change(Math.sign(d))}
  btn.onclick=()=>{change(0);viewer.showModal()}
}
async function openGift(){
  if(!/^[a-f0-9]{64}$/i.test(code)){
    result.textContent='这是一封私人来信，请用包含 # 和后面字符的完整链接打开。'
    return
  }
  if(!window.crypto?.subtle){result.textContent='请复制完整链接到 Safari 或 Chrome 打开。';return}
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(code.match(/../g),s=>parseInt(s,16)),'AES-GCM',false,['decrypt'])
  const {config,body,lengths}=JSON.parse(new TextDecoder().decode(await unpack('snow',key)))
  const packet=unpack('stars',key)
  document.body.innerHTML=body
  document.title=config.pageTitle
  document.querySelector('.brand').onclick=e=>e.preventDefault()
  setupLetter()
  const btn=document.querySelector('#album')
  btn.disabled=true
  btn.textContent='相册加载中…'
  const pictures=packet.then(data=>{
    let offset=0
    const files=lengths.map(n=>{
      const jpg=new Blob([data.subarray(offset,offset+n)],{type:'image/jpeg'})
      offset+=n
      return jpg
    })
    album(files.map(f=>URL.createObjectURL(f)))
    btn.disabled=false
    btn.textContent='相册 · 21 张'
    return files
  }).catch(()=>{btn.textContent='重新加载相册';btn.disabled=false;btn.onclick=()=>location.reload();return []})
  window.fetch=async(resource,opts)=>{
    const url=new URL(resource instanceof Request?resource.url:resource,location.href)
    if(url.origin===location.origin){
      const base=new URL('.',location.href).pathname
      if(url.pathname.startsWith(base))url.pathname='/'+url.pathname.slice(base.length)
      if(url.pathname==='/custom-config.json')return new Response(JSON.stringify(config),{headers:{'Content-Type':'application/json'}})
      const index=config.photos.findIndex(p=>p.src===url.pathname)
      if(index>=0){
        const blob=(await pictures)[index]
        return blob?new Response(blob,{headers:{'Content-Type':'image/jpeg'}}):new Response(null,{status:503})
      }
    }
    return request(resource,opts)
  }
  const fallback=()=>{
    document.body.classList.add('simple')
    document.querySelector('#loading')?.remove()
    document.querySelector('h1').innerHTML=config.headline.replace('\n','<br>')
    document.querySelector('.brand span').textContent=config.brandTitle
  }
  try{
    if(!window.WebGL2RenderingContext)throw Error('WebGL2')
    await import('./app.bundle.js')
    setTimeout(()=>{if(document.querySelector('#loading')?.offsetHeight)fallback()},15000)
  }catch{fallback()}
}
openGift().catch(e=>{result.textContent=e.name==='OperationError'?'链接有误，请复制完整的专属链接再试。':'加载失败，请检查网络后刷新页面。'})

