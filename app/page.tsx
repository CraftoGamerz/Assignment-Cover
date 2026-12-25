'use client'

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react'
import { BookOpen, Users, Palette, LockKeyhole, SlidersHorizontal, Grid2X2, Columns2, Square, FileDown, CheckCheck, X, Layers, Eye, PenLine, ArrowDownUp, Files } from 'lucide-react'
import {defaults, makeCovers, readSettings, storageKey, keywords, shortcuts, isShortcut, normalize, type Settings, type Student} from './model'
import {Subjects, Students, Design, Sheet, SettingsMenu, PrivateForm, two} from './components'
import './covers.css'

const tabs=[['Subjects',BookOpen],['Students',Users],['Design',Palette]] as const

export default function Home(){
  const [draft,setDraft]=useState(defaults)
  const [temporary,setTemporary]=useState<Settings|null>(null)
  const [profiles,setProfiles]=useState<Map<string,Student>|null>(null)
  const [requested,setRequested]=useState('')
  const [panel,setPanel]=useState(0)
  const [mobilePreview,setMobilePreview]=useState(false)
  const [status,setStatus]=useState('Loading…')
  const [popup,setPopup]=useState<'settings'|'private'|null>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const s=temporary || draft
  const covers=makeCovers(s)
  const privateTab=useRef(false)
  useEffect(()=>{
    const origin=location.origin
    const parentTab=window.opener
    const receiving=location.hash==='#private' && parentTab
    function receive(event:MessageEvent) {
      if(event.origin!==origin || event.source!==parentTab || event.data?.type!=='studio-draft')return
      setTemporary(readSettings(event.data.draft))
      setPanel(1)
      privateTab.current=true
      window.opener=null
      history.replaceState(null,'',location.pathname)
      window.removeEventListener('message',receive)
    }
    if(receiving){
      window.addEventListener('message',receive)
      parentTab.postMessage('studio-ready',origin)
    }
    const restore=window.setTimeout(()=>{
      try {
        const raw=localStorage.getItem(storageKey)
        if(raw)setDraft(readSettings(JSON.parse(raw)))
        setStatus('Saved locally')
      } catch {setStatus('Could not load draft')}
    },0)
    return ()=>{
      window.clearTimeout(restore)
      window.removeEventListener('message',receive)
    }
  },[])

  function change(patch:Partial<Settings>){
    const next={...s,...patch}
    if(temporary){setTemporary(next);return}
    setDraft(next)
    try{localStorage.setItem(storageKey,JSON.stringify(next));setStatus('Saved locally')}
    catch{setStatus('Storage full or disabled')}
  }
  function close(){dialog.current?.close();setPopup(null);setRequested('')}
  function open(view:'private'|'settings'){setPopup(view);dialog.current?.showModal()}
  function activate(fields:Student,newTab:boolean) {
    close()
    const copy={...s,...fields}
    if(newTab){
      const child=window.open(location.pathname+'#private','_blank')
      if(child){
        function send(e:MessageEvent){
          if(e.origin!==location.origin || e.source!==child || e.data!=='studio-ready')return
          child?.postMessage({type:'studio-draft',draft:copy},location.origin)
          window.removeEventListener('message',send)
        }
        window.addEventListener('message',send)
        setTimeout(()=>window.removeEventListener('message',send),30000)
        return
      }
    }
    setTemporary(copy)
    setMobilePreview(false)
    setPanel(1)
  }
  function launch(value:string) {
    if(document.activeElement instanceof HTMLInputElement)document.activeElement.blur()
    const code=normalize(value)
    const entry=profiles?.get(code)
    if(entry) return activate(entry,false)
    setRequested(code)
    open('private')
  }
  const onShortcut=useEffectEvent(launch)
  useEffect(()=>{
    if(popup)return
    let prefix=''
    let last=0
    function reset(){prefix=''}
    function keydown(e:KeyboardEvent){
      if(e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey){reset();return}
      if(e.repeat)return
      if(e.altKey){
        reset()
        const code=shortcuts[e.code as keyof typeof shortcuts]
        if(code && !e.shiftKey){e.preventDefault();onShortcut(code)}
        return
      }
      if(e.key==='Shift')return
      if(e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.closest('input,textarea,select,dialog')))return reset()
      if(!/^[a-z]$/i.test(e.key))return reset()
      const letter=e.key.toLowerCase()
      if(e.timeStamp-last>2500)reset()
      last=e.timeStamp
      prefix+=letter
      if(!keywords.some(k=>k.startsWith(prefix)))prefix=letter
      if(isShortcut(prefix)){onShortcut(prefix);reset()}
    }
    window.addEventListener('keydown',keydown)
    window.addEventListener('blur',reset)
    window.addEventListener('pointerdown',reset)
    return ()=>{
      window.removeEventListener('keydown',keydown)
      window.removeEventListener('blur',reset)
      window.removeEventListener('pointerdown',reset)
    }
  },[popup])
  function lock(){
    setProfiles(null)
    setTemporary(null)
    if(privateTab.current)window.close()
  }
  return <main className={mobilePreview?'previewing':''}>
    <header className="top">
      <div className="brand"><span><Layers size={23}/></span><h1>Cover Studio</h1><small>JIS</small></div>
      <div className="actions">
        <span className="status" role="status">{temporary?'Private draft':<><CheckCheck/>{status}</>}</span>
        {(temporary || profiles) && <button className="text" onClick={lock}>{temporary?'Exit private':'End session'}</button>}
        <button title="Private draft · Alt+C / Alt+M / Alt+A" aria-label="Private draft" aria-keyshortcuts="Alt+C Alt+M Alt+A" className="icon" onClick={()=>open('private')}><LockKeyhole/></button>
        {!temporary&&<button title="Preferences" aria-label="Preferences" className="icon" onClick={()=>open('settings')}><SlidersHorizontal/></button>}
        <button className="primary" disabled={!covers.length} onClick={()=>window.print()}><FileDown/> Export PDF</button>
      </div>
    </header>
    <button className="mobile" onClick={()=>setMobilePreview(!mobilePreview)}>{mobilePreview?<><PenLine/> Edit covers</>:<><Eye/> Preview {covers.length} pages</>}</button>
    <div className="workspace">
      <aside>
        <nav aria-label="Cover editor">{tabs.map(([label,Icon],i)=><button key={label} onClick={()=>setPanel(i)} aria-pressed={panel===i}><Icon/>{label}</button>)}</nav>
        <div className="editor" key={panel}>
          {panel===0 && <>
            <div className="row assignments"><h3>Assignments</h3><div className="switch">
              {[[1],[2],[1,2]].map((nums,i)=><button key={i} aria-pressed={s.assignments.length===nums.length && nums.every(n=>s.assignments.includes(n))} onClick={()=>change({assignments:nums})}>{['01','02','Both'][i]}</button>)}
            </div></div>
            <Subjects s={s} change={change} launch={launch} key={s.semester}/>
          </>}
          {panel===1 && <Students s={s} change={change} launch={launch}/>}
          {panel===2 && <Design s={s} change={change}/>}
        </div>
      </aside>
      <section className="workspace-preview" aria-label="Preview">
        <div className="tools">
          <div><Files/> <strong>{covers.length} {covers.length===1?'page':'pages'}</strong><span>A4 · Portrait</span></div>
          <div><label className="sort"><ArrowDownUp/><select value={s.sortMode} aria-label="Arrange PDF" onChange={e=>change({sortMode:e.target.value as Settings['sortMode']})}><option value="student">By student</option><option value="subject">By subject</option></select></label>
          <div className="switch">{([Square,Columns2,Grid2X2]).map((Icon,i)=>{
            const count=2**i
            return <button key={count} title={count+' across'} aria-label={count+' across'} aria-pressed={s.columns===count} onClick={()=>change({columns:count})}><Icon/></button>
          })}</div></div>
        </div>
        <div className="canvas">
          {!covers.length && <div className="empty"><BookOpen size={34}/><h2>Choose a subject</h2><p>Your assignment covers will appear here.</p><button className="outline" onClick={()=>{setPanel(0);setMobilePreview(false)}}>Browse subjects</button></div>}
          <div className="pages" style={{'--columns':s.columns} as CSSProperties}>
            {covers.map((c,i)=><div className="page" key={i}>
              <Sheet s={s} c={c}/>
              <div className="caption"><span>{two(i+1)}</span><b>{c.name}</b> · {c.subject.code || c.subject.name} · {two(c.assignment)}</div>
            </div>)}
          </div>
        </div>
      </section>
    </div>
    <dialog ref={dialog} aria-label={popup==='private'?'Private draft':'Preferences'} onCancel={close}>
      <button className="close" aria-label="Close" onClick={close}><X/></button>
      {popup==='settings' && <SettingsMenu s={s} change={change} close={close}/>}
      {popup==='private' && <PrivateForm initial={requested} profiles={profiles} remember={setProfiles} apply={activate} exit={()=>{close();lock()}}/>}
    </dialog>
  </main>
}
