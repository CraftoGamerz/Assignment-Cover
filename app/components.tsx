import { useEffect, useEffectEvent, useState, useRef, type CSSProperties } from 'react'
import { profileKey } from './model'
import { hostedProfiles, browserKey } from './profile-storage'
import { Artwork } from './artwork'
import { designs, registrationSession, controls, controlKeys, fit, maxValue, type Control } from './model'
import { calculate, displayValue, units } from './measurements'
import { Search, Upload, Plus, X, Check, RotateCcw, LockKeyhole, ExternalLink, Download, FileUp } from 'lucide-react'
import { defaults, identity, normalize, openProfiles, readSettings, readSubjects, semesters, split, themes, studentFields, colorPattern, shortcuts, keywords, isShortcut, type Cover, type Settings, type Student, type Subject } from './model'

export const palettes = [
  ['Iris','#313EAD','#A584FF'],['Azure','#1056AE','#39BCD1'],['Forest','#096650','#74C9A1'],
  ['Berry','#962651','#F090A9'],['Ember','#BC4621','#FFB448'],['Graphite','#202634','#8994A7'],
  ['Lagoon','#016881','#5BD6D0'],['Plum','#643190','#DF80BC'],['Olive','#45562D','#B1BE59'],['Clay','#794632','#E9A678']
]
export type Editor = { s:Settings; change:(patch:Partial<Settings>)=>void }
const base=process.env.NEXT_PUBLIC_BASE_PATH || ''
export const two=(n:number)=>String(n).padStart(2,'0')

export function Sheet({s,c}:{s:Settings;c:Cover}) {
  const title=c.subject.name.trim() || 'Untitled subject'
  const number=two(c.assignment)
  const design=designs[s.theme]
  const [red,green,blue]=[1,3,5].map(i=>parseInt(s.accent.slice(i,i+2),16))
  const brightness=red*.299+green*.587+blue*.114
  const properties={
    '--intensity':Math.min(78,9600/Math.max(1,brightness))+'%',
    '--a':s.accent,'--b':s.secondary,'--left':(s.leftMargin/210*100)+'cqw','--scale':s.fontScale/100,
    '--subject':(title.length>55?4.2:title.length>35?4.85:title.length>19?5.7:7.35)*fit(s)+'cqw',
    '--unit':fit(s)+'cqw','--logos':s.logoScale/100,'--title':s.titleScale/100,
    '--top':s.topMargin/2.1+'cqw','--right':s.rightMargin/2.1+'cqw','--bottom':s.bottomMargin/2.1+'cqw',
    '--row':s.rowGap/2.1+'cqw',
  } as CSSProperties
  const rows=[['College ID',c.id],['Roll number',c.roll],['Registration no.',c.registration?<>{c.registration} <small>({registrationSession(s.academicYear)})</small></>:null],['Stream',s.stream],['Section',c.section],['Group',c.group]] as const
  return <article className={'sheet '+s.theme} style={properties} data-layout={design.layout} data-type={design.type} data-details={design.details}>
    <div className="paper-body">
    <header className="logos">
      {/* The vector marks stay sharp when printed. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="JIS College of Engineering" src={base+'/jis-college-logo.svg'}/>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="JIS University" src={base+'/JIS_University.svg'}/>
    </header>
    <section className="hero">
      <Artwork motif={design.motif} size={fit(s)*s.artScale/100} weight={s.artWeight} number={number}/>
      <div className="title">
        <div className="kicker">{s.assignmentLabel || defaults.assignmentLabel} <b className={design.motif==='laurel-wreath'?'sr-only':''}>{number}</b></div>
        <h2>{title.split('/').map((part,i)=>i?<span key={i}>/<wbr/>{part}</span>:part)}</h2>
      </div>
    </section>
    <div className="academic">
      <span className="code">{c.subject.code || '—'}</span><span>{s.year}</span><span>Semester {s.semester}</span>
    </div>
    <section className="identity">
      <div className="kicker">{s.submittedByLabel || defaults.submittedByLabel}</div>
      <h3>{c.name}</h3>
      <dl>{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}</dl>
    </section>
    <footer><strong>{s.collegeName}</strong><span>{s.submissionNote}</span></footer>
    </div>
    <small className="watermark">COCFUN · cover craft</small>
  </article>
}

async function readFile(file:File) {
  if (file.size>2000000) throw Error('File too large')
  return file.text()
}

type ShortcutEditor = Editor & { launch:(value:string)=>void }
export function Subjects({s,change,launch}:ShortcutEditor) {
  const [query,setQuery]=useState('')
  const [list,setList]=useState<Subject[]|null>(null)
  const [error,setError]=useState('')
  const [failed,setFailed]=useState(false)
  const file=useRef<HTMLInputElement>(null)
  const custom=s.catalogs[s.semester]
  useEffect(()=>{
    const controller=new AbortController()
    fetch(base+'/timetables/semester-'+s.semester+'.json',{signal:controller.signal,cache:'no-cache'})
      .then(res=>res.json()).then(data=>readSubjects(data.subjects,true))
      .then(values=>{if (!controller.signal.aborted) setList(values)})
      .catch(()=>{if(!controller.signal.aborted) setFailed(true)})
    return ()=>controller.abort()
  },[s.semester])
  const catalog=custom || list || []
  const matches=(q:string)=>catalog.filter(item=>[item.id,item.name,item.code].some(v=>normalize(v).includes(normalize(q))))
  const shown=matches(query.split(',').at(-1) || '')
  function add(items:Subject[]) {
    const selected=[...s.subjects].filter(v=>v.name.trim() || v.code.trim())
    for (const item of items) if (!selected.some(v=>identity(v)===identity(item))) selected.push({...item})
    change({subjects:selected})
  }
  function commit(text:string) {
    if(isShortcut(text)){setQuery('');launch(text);return}
    add(split(text).filter(Boolean).map(word=>{
      const options=matches(word)
      return options.find(o=>[o.name,o.id,o.code].some(v=>normalize(v)===normalize(word))) ||
        (options.length===1 ? options[0] : {name:word,id:crypto.randomUUID(),code:''})
    }))
    setQuery('')
  }
  function modify(i:number,patch:Partial<Subject>){
    change({subjects:s.subjects.map((item,j)=>i===j?{...item,...patch}:item)})
  }
  async function upload(f:File) {
    try {
      const items=readSubjects(JSON.parse(await readFile(f)).subjects,true)
      if (!items.length) throw Error()
      change({catalogs:{...s.catalogs,[s.semester]:items}})
      setError(''); setQuery('')
    } catch {setError('Choose a JSON timetable under 2 MB with 1–250 labelled subjects.')}
  }
  return <>
    <div className="row"><h2>Subjects</h2>
      <button className="text" onClick={()=>file.current?.click()}><Upload/> Import JSON</button>
      <input hidden type="file" ref={file} accept=".json" aria-label="Upload timetable" onChange={e=>{
        const f=e.target.files?.[0];if(f) void upload(f);e.target.value=''
      }}/>
    </div>
    <div className="row sem"><select aria-label="Semester" value={s.semester} onChange={e=>{
      const semester=Number(e.target.value)
      const selections={...s.selections,[s.semester]:s.subjects}
      const subjects=selections[semester] || []
      delete selections[semester]
      change({semester,year:['1st Year','2nd Year','3rd Year','4th Year'][Math.floor((semester-1)/2)],subjects,selections})
    }}>{semesters.map(n=><option key={n} value={n}>Semester {n}</option>)}</select>
    <span>{catalog.length} subjects</span></div>
    {custom && <button className="text" onClick={()=>{const catalogs={...s.catalogs};delete catalogs[s.semester];change({catalogs})}}>Local timetable · Use repository file</button>}
    {error && <p role="alert">{error}</p>}
    <div className="search"><Search/><input aria-label="Search or add subjects" placeholder="Search name, code or abbreviation" value={query}
      onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{
        if(e.nativeEvent.isComposing)return
        if(e.key==='Escape')setQuery('')
        if(e.key==='Enter'||e.key===','){e.preventDefault();if(query.trim())commit(query)}
      }}/>
      {query && <button aria-label="Add entered subjects" onClick={()=>commit(query)}><Plus/></button>}</div>
    <p className="hint">Use commas or Enter to add subjects.</p>
    <div className="row choices"><button className="text" disabled={!shown.length} onClick={()=>add(shown)}>Select {query?'matches':'all'}</button>
      <button className="subtle" disabled={!s.subjects.length} onClick={()=>change({subjects:[]})}>Clear selection</button></div>
    <div className="catalog">
      {!shown.length && <p>{query?'No matches. Press Enter to add a custom subject.':failed?'Timetable unavailable. Import JSON or add subjects manually.':!list?'Loading timetable…':'No timetable yet. Import JSON or enter a subject.'}</p>}
      {shown.map(item=>{
        const active=s.subjects.some(v=>identity(v)===identity(item))
        return <label key={identity(item)}><input type="checkbox" checked={active} onChange={()=>active?
          change({subjects:s.subjects.filter(v=>identity(v)!==identity(item))}):add([item])}/>
          <span>{item.name}</span><small>{item.code}</small></label>
      })}
    </div>
    <div className="row selected"><h3>Selected ({s.subjects.length})</h3><button className="text" onClick={()=>change({subjects:[...s.subjects,{id:crypto.randomUUID(),name:'',code:''}]})}><Plus/> Custom</button></div>
    {s.subjects.map((item,i)=><div className="manual" key={i}>
      <input aria-label={'Subject '+(i+1)} placeholder="Subject name" value={item.name} onChange={e=>modify(i,{name:e.target.value})}/>
      <input aria-label={'Paper code '+(i+1)} placeholder="Code" value={item.code} onChange={e=>modify(i,{code:e.target.value})}/>
      <button aria-label={'Remove subject '+(i+1)} onClick={()=>change({subjects:s.subjects.filter((_,j)=>i!==j)})}><X/></button>
    </div>)}
  </>
}

function Names({s,change,launch}:ShortcutEditor){
  const [pending,setPending]=useState<string|null>(null)
  return <input autoComplete="off" value={pending??s.names} placeholder="Names"
    onChange={e=>{
      const value=e.target.value
      if(keywords.some(k=>k.startsWith(normalize(value))))setPending(value)
      else {setPending(null);change({names:value})}
    }}
    onKeyDown={e=>{
      if(e.nativeEvent.isComposing)return
      if(e.key==='Escape')setPending(null)
      if(e.key==='Enter' && pending!==null){
        e.preventDefault()
        if(isShortcut(pending))launch(pending)
        else change({names:pending})
        setPending(null)
      }
    }}
    onBlur={()=>{
      if(pending!==null && !isShortcut(pending))change({names:pending})
      setPending(null)
    }}/>
}
export function Students({s,change,launch}:ShortcutEditor) {
  return <>
    <h2>Student details</h2>
    <p>Separate students with commas. Keep the same order in each field. A single value applies to everyone.</p>
    <div className="fields">
      {(Object.keys(studentFields) as (keyof Student)[]).map(k=><label key={k} className={['sections','groups','stream'].includes(k)?'':'wide'}>
        {studentFields[k]}{k==='names'?<Names s={s} change={change} launch={launch}/>:
          <input autoComplete="off" value={s[k]} onChange={e=>change({[k]:e.target.value})}
          placeholder={k==='sections'?'A, B':k==='groups'?'1, 2':studentFields[k]}/>}
      </label>)}
      <label>Year<select value={s.year} onChange={e=>change({year:e.target.value})}>
        {['1st Year','2nd Year','3rd Year','4th Year'].map(year=><option key={year}>{year}</option>)}</select></label>
    </div>
  </>
}
function Color({value,label,apply}:{value:string;label:string;apply:(color:string)=>void}) {
  const [draft,setDraft]=useState<string|null>(null)
  return <label>{label}<div className="picker"><input type="color" aria-label={label+' picker'} value={value} onChange={e=>apply(e.target.value)}/>
    <input aria-label={label+' hex'} value={draft??value.toUpperCase()} onFocus={()=>setDraft(value.toUpperCase())}
      onChange={e=>{const v=e.target.value;setDraft(v);if(colorPattern.test(v))apply(v)}}
      onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}
      onBlur={()=>{const hex=draft?.replace(/^#?/,'#');if(hex&&colorPattern.test(hex))apply(hex);setDraft(null)}}/></div></label>
}

function Measurement({s,change,field}:{field:Control}&Editor){
  const [label,min,,kind]=controls[field]
  const unit=kind==='%'?'%':s.lengthUnit
  const [typed,setTyped]=useState<string|null>(null)
  const [error,setError]=useState('')
  const max=maxValue(field,s)
  const format=(v:number)=>displayValue(v,unit)+' '+unit
  function update(n:number) {
    setTyped(null)
    setError('')
    change({[field]:Math.min(max,Math.max(min,n))})
  }
  function apply(){
    if(typed===null)return
    try{
      const n=calculate(typed,unit)
      if(n<min-.002 || n>max+.002)throw Error('Enter '+format(min)+' to '+format(max)+'.')
      update(n)
    }catch(e){setError((e as Error).message)}
  }
  return <div className="measure">
    <div className="row">
      <label htmlFor={field+'-value'}>{label}</label>
      <input id={field+'-value'} type="text" autoComplete="off" spellCheck={false} maxLength={150}
        aria-invalid={!!error} aria-describedby={error?field+'-error':undefined}
        value={typed??format(s[field])} onFocus={e=>e.currentTarget.select()}
        onChange={e=>{setTyped(e.target.value);setError('')}}
        onKeyDown={e=>{
          if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}
          if(e.key==='Escape'){setTyped(null);setError('')}
        }} onBlur={apply}/>
      <button className="text" title={'Reset to '+format(defaults[field])} aria-label={'Reset '+label} onClick={()=>update(defaults[field])}><RotateCcw/></button>
    </div>
    <input aria-label={label+' slider'} aria-valuetext={format(s[field])} id={field} type="range" min={min} max={max}
      step={kind==='%'?1:field==='artWeight'?0.01:0.1} value={s[field]} onChange={e=>update(Number(e.target.value))}/>
    {error && <p id={field+'-error'} role="alert">{error}</p>}
  </div>
}

export function Design({s,change}:Editor) {
  return <>
    <div className="row"><h2>Cover design</h2><small>{themes.length} layouts</small></div>
    <div className="themes">{themes.map(theme=><button key={theme} aria-pressed={s.theme===theme}
      onClick={()=>change({theme})}><span className={'sample '+theme} data-layout={designs[theme].layout} style={{'--a':s.accent,'--b':s.secondary} as CSSProperties}>
        <Artwork motif={designs[theme].motif}/></span>
      {designs[theme].label}</button>)}</div>
    <h3>Color palette</h3><div className="palettes">{palettes.map(([name,a,b])=>
      <button key={name} title={name} aria-label={name} aria-pressed={s.accent===a&&s.secondary===b}
        style={{background:'linear-gradient(125deg,'+a+' 55%,'+b+' 55%)'}} onClick={()=>change({accent:a,secondary:b})}>
        {s.accent===a&&s.secondary===b&&<Check/>}</button>)}</div>
    <div className="fields">
      <Color value={s.accent} label="Primary" apply={accent=>change({accent})}/>
      <Color value={s.secondary} label="Secondary" apply={secondary=>change({secondary})}/>
    </div>
    <div className="row measurements"><h3>Size & spacing</h3>
      <select aria-label="Length unit" value={s.lengthUnit} onChange={e=>change({lengthUnit:e.target.value as Settings['lengthUnit']})}>
        {Object.keys(units).map(u=><option key={u}>{u}</option>)}
      </select>
    </div>
    <p className="hint">Type a value or formula, like 20/2 cm, 1 in + 5 mm or 110%. Press Enter to apply or Esc to cancel.</p>
    {fit(s)<1 && <p className="fit" role="status">Content scaled to {Math.round(fit(s)*100)}% to fit the printable area.</p>}
    {controlKeys.map(field=><Measurement key={field+'-'+s.lengthUnit} field={field} s={s} change={change}/>)}
    <h3>Page text</h3><div className="fields">
    {(['collegeName','assignmentLabel','submittedByLabel','submissionNote'] as const).map((key,i)=>
      <label key={key} className={i===0||i===3?'wide':''}>{['College name','Document label','Student heading','Footer note'][i]}
        <input value={s[key]} onChange={e=>change({[key]:e.target.value})}/></label>)}
    </div>
  </>
}

export function SettingsMenu({s,change,close}:{s:Settings;change:Editor['change'];close:()=>void}) {
  const [error,setError]=useState('')
  function download(){
    const link=document.createElement('a')
    link.download='studio-preferences.json'
    link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,settings:s})],{type:'application/json'}))
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  async function restore(file:File) {
    try{
      const data=JSON.parse(await readFile(file))
      if(data.version!==1)throw Error()
      const next=readSettings(data.settings)
      if(confirm('Replace this browser’s draft and local timetables?')){change(next);close()}
    }catch{setError('Select a valid studio preferences file under 2 MB.')}
  }
  return <>
    <h2>Preferences</h2>
    <p>Saved on this browser. Move your settings and timetables to another device with a file. It includes ordinary student details in plain text. Keep it private.</p>
    <button className="outline" onClick={download}><Download/> Export preferences</button>
    <label className="import"><FileUp/> Import preferences<input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void restore(f);e.target.value=''}}/></label>
    <button className="subtle" onClick={()=>{if(confirm('Reset the draft? Uploaded timetables will stay.')){change({...defaults,catalogs:s.catalogs});close()}}}>Reset draft</button>
    {error&&<p role="alert">{error}</p>}
  </>
}

type ProfileMap=Map<string,Student>
type PrivateProps={
  apply:(data:Student,newTab:boolean)=>void
  profiles:ProfileMap|null
  remember:(v:ProfileMap)=>void
  initial:string
  exit:()=>void
}

export function PrivateForm({apply,profiles,remember,initial,exit}:PrivateProps) {
  const [selected,setSelected]=useState(initial)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [tab,setTab]=useState(false)
  const [save,setSave]=useState(false)
  const [loading,setLoading]=useState(true)
  const [trusted,setTrusted]=useState(false)
  const [available,setAvailable]=useState(true)
  const [file,setFile]=useState('')
  const [local,setLocal]=useState(false)
  const [attempt,setAttempt]=useState(0)
  const [restored,setRestored]=useState<ProfileMap|null>(null)
  const active=profiles || restored
  const arrive=useEffectEvent((entries:ProfileMap)=>{
    const entry=entries.get(initial)
    if(entry){remember(entries);apply(entry,false)}
    else setRestored(entries)
  })

  useEffect(()=>{
    const controller=new AbortController()
    const {signal}=controller
    async function load(){
      let stored:CryptoKey|undefined
      try{
        stored=await browserKey('read')
        if(signal.aborted)return
        setTrusted(!!stored)
      }catch{if(!signal.aborted)setAvailable(false)}
      if(signal.aborted || profiles)return
      try{
        const encrypted=await hostedProfiles(signal)
        if(signal.aborted)return
        setFile(encrypted)
        if(stored){
          try{
            const entries=await openProfiles(encrypted,stored)
            if(!signal.aborted)arrive(entries)
          }catch{
            if(!signal.aborted)setError('The saved key no longer works. Enter your password again.')
          }
        }
      }catch{
        if(!signal.aborted)setError('Could not load encrypted profiles. Retry or use a local file.')
      }
    }
    void load().finally(()=>{if(!signal.aborted)setLoading(false)})
    return ()=>controller.abort()
  },[profiles,attempt])

  async function forget(){
    setBusy(true)
    try{await browserKey('forget');exit()}
    catch{setError('Could not forget this browser. Clear site data to remove access.')}
    finally{setBusy(false)}
  }

  return <form autoComplete="off" onSubmit={async event=>{
    event.preventDefault()
    if(busy || loading)return
    const element=event.currentTarget
    const stillOpen=()=>element.isConnected && element.closest('dialog[open]')
    const form=new FormData(element)
    const code=normalize(selected)
    setBusy(true)
    setError('')
    try {
      let entries=active
      let key:CryptoKey|undefined
      if(!entries){
        const encrypted=local?await readFile(form.get('file') as File):file
        key=await profileKey(encrypted,String(form.get('password')).trim())
        entries=await openProfiles(encrypted,key)
      }
      if(!stillOpen())return
      const entry=entries.get(code)
      if(!entry)throw Error()
      if(save && !local && key){
        try{await browserKey('save',key)}
        catch{
          setAvailable(false)
          setSave(false)
          setRestored(entries)
          setError('This browser could not save access. Continue for this tab only.')
          return
        }
      }
      if(!stillOpen())return
      remember(entries)
      apply(entry,tab)
    } catch {setError('Check the password and shortcut, then try again.')}
    finally {setBusy(false)}
  }}>
    <h2>Private draft</h2>
    {loading?<p role="status">Checking private access…</p>:<>
      <p>{active?'Choose a profile to use in a temporary draft.':'Choose a profile and unlock it on this device.'} Your saved work stays unchanged.</p>
      <div className="shortcut-keys">{Object.entries(shortcuts).map(([key,word])=>
        <button type="button" disabled={busy} key={key} aria-pressed={normalize(selected)===word}
          onClick={()=>setSelected(word)}>Alt + {key.slice(-1)}</button>)}</div>
      {!active && <>
        {!file && !local && <button type="button" className="text" onClick={()=>{setError('');setLoading(true);setAttempt(v=>v+1)}}>Retry download</button>}
        <button type="button" className="text source-toggle" disabled={busy}
          onClick={()=>{setError('');setLocal(!local);setSave(false)}}>{local?'Use hosted profiles':'Use a local file'}</button>
        {local && <label>Encrypted profiles<input type="file" name="file" accept=".jis,.json" required/></label>}
        <label>File password<input type="password" autoComplete="off" name="password" required/></label>
        {!local && available && <>
          <label className="check"><input type="checkbox" checked={save} disabled={busy} onChange={e=>setSave(e.target.checked)}/> Remember this browser</label>
          <p className="hint">Anyone using this browser profile can then open these drafts with a shortcut. Use only on a personal device.</p>
        </>}
        {!available && <p className="hint">Browser storage unavailable. Unlock for this tab only.</p>}
      </>}
      <label>Shortcut<input name="code" value={selected} onChange={e=>setSelected(e.target.value)} type="password" autoComplete="off" required/></label>
      <label className="check"><input type="checkbox" checked={tab} onChange={e=>setTab(e.target.checked)}/><ExternalLink/> Open in a new tab</label>
      {error&&<p role="alert">{error}</p>}
      <button className="primary" disabled={busy||(!active&&!file&&!local)}><LockKeyhole/> {busy?'Working…':'Open private draft'}</button>
      {trusted && <>
        <button type="button" disabled={busy} className="subtle" onClick={forget}>Forget this browser</button>
        <p className="hint">Close any other open private tabs to end those sessions.</p>
      </>}
    </>}
  </form>
}
