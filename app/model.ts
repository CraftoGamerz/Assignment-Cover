import type { Unit } from './measurements'

export type Subject = {id: string; name: string; code: string}
type DesignSpec = {
  label:string
  layout:'side'|'center'|'crest'|'index'
  type:'sans'|'serif'|'italic'|'mono'
  motif:'laurel-wreath'|'feather'|'divider'|'taper'|'geometry'|'mountain'|'sunset-2'|'spiral'|'plant-2'|'world'
  details:'paired'|'lined'|'columns'
}
export const designs = {
  minimal:  {label:'Minimal',  layout:'side',   type:'sans',   motif:'laurel-wreath',    details:'paired'},
  editorial:{label:'Editorial',layout:'side',   type:'serif',  motif:'feather',     details:'lined'},
  frame:    {label:'Frame',    layout:'center', type:'serif',  motif:'divider', details:'paired'},
  ribbon:   {label:'Ribbon',   layout:'center', type:'italic', motif:'taper',     details:'columns'},
  ledger:   {label:'Ledger',   layout:'index',  type:'mono',   motif:'geometry',     details:'lined'},
  alpine:   {label:'Alpine',   layout:'side',   type:'sans',   motif:'mountain',     details:'columns'},
  dawn:     {label:'Dawn',     layout:'crest',  type:'serif',  motif:'sunset-2',      details:'paired'},
  nautilus: {label:'Nautilus', layout:'side',   type:'italic', motif:'spiral',    details:'lined'},
  lotus:    {label:'Lotus',    layout:'crest',  type:'italic', motif:'plant-2',    details:'columns'},
  atlas:    {label:'Atlas',    layout:'index',  type:'sans',   motif:'world',    details:'paired'},
} as const satisfies Record<string,DesignSpec>
export type Design = typeof designs[keyof typeof designs]
export const themes = Object.keys(designs) as (keyof typeof designs)[]
export const semesters = [1,2,3,4,5,6,7,8]
export const studentFields = {
  names: 'Names', collegeIds: 'College IDs', rolls: 'Roll numbers',
  registrations: 'Registration numbers', sections: 'Sections', groups: 'Groups',
  stream: 'Stream', academicYear: 'Registration session',
}
export type Student = Record<keyof typeof studentFields, string>
export const controls = {
  fontScale:['Master font size',80,120,'%'],
  titleScale:['Subject title',70,135,'%'],
  leftMargin:['Left binding margin',8,120,'mm'],
  rightMargin:['Right margin',8,120,'mm'],
  topMargin:['Top margin',8,120,'mm'],
  bottomMargin:['Bottom margin',8,120,'mm'],
  rowGap:['Student row gap',0,12,'mm'],
  logoScale:['Logo size',65,125,'%'],
  artScale:['Artwork size',50,115,'%'],
  artWeight:['Artwork line weight',0.18,0.55,'mm'],
} as const
export type Control=keyof typeof controls
export const controlKeys=Object.keys(controls) as Control[]
export function maxValue(key:Control,s:Settings){
  if(key==='leftMargin')return Math.min(120,140-s.rightMargin)
  if(key==='rightMargin')return Math.min(120,140-s.leftMargin)
  if(key==='topMargin')return Math.min(120,152-s.bottomMargin)
  if(key==='bottomMargin')return Math.min(120,152-s.topMargin)
  return controls[key][2]
}
export function fit(s:Settings){
  const width=210-s.leftMargin-s.rightMargin
  const height=297-s.topMargin-s.bottomMargin
  const required=216 + Math.max(0,s.fontScale-100)*1.22 + Math.max(0,s.titleScale-100)*.78 + Math.max(0,s.logoScale-100)*.25 + Math.max(0,s.artScale-100)*.22
  return Math.min(1,width/149,(height-2*s.rowGap)/required)
}
export type Settings = Student & {
  artWeight:number; rightMargin:number; topMargin:number; bottomMargin:number; titleScale:number; rowGap:number; artScale:number; logoScale:number
  lengthUnit:Exclude<Unit,'%'>
  year: string; collegeName: string; assignmentLabel: string; submissionNote: string; submittedByLabel: string
  leftMargin: number; fontScale: number; subjects: Subject[]; assignments: number[]
  theme: typeof themes[number]; accent: string; secondary: string; sortMode: 'student'|'subject'
  semester: number; columns: number; catalogs: Record<number, Subject[]>
  selections: Record<number, Subject[]>
}
export const storageKey = 'jis-assignment-cover-settings-v1'
export const defaults: Settings = {
  artWeight:0.32, rightMargin:16.8, topMargin:15, bottomMargin:14, titleScale:100, rowGap:6.3, artScale:100, logoScale:100, lengthUnit:'mm',
  names: 'Abusina Hossain', collegeIds: '', rolls: '', registrations: '', sections: '', groups: '',
  stream: 'CSE (AIML)', year:'2nd Year', academicYear:'2025–2026', collegeName:'JIS College of Engineering',
  assignmentLabel:'Assignment', submissionNote:'Prepared for academic submission', submittedByLabel:'Submitted by',
  leftMargin:25.4, fontScale:100, subjects:[{id:'OS',name:'Operating System',code:'AM301'}],
  assignments:[1,2], theme:'minimal', accent:'#313EAD', secondary:'#A584FF', sortMode:'student',
  semester:3, columns:2, catalogs:{},selections:{},
}

export const colorPattern = /^#[0-9a-f]{6}$/i
export const split = (value:string) => value.split(/[,\n]/).map(v=>v.trim())
export const normalize = (value:string) => value.trim().toLowerCase()
export function registrationSession(value:string) {
  return (value.trim() || defaults.academicYear).replace(/^2025\s*[-–]\s*(?:20)?26$/,defaults.academicYear)
}
export const shortcuts = {KeyC:'cocfun', KeyM:'mates', KeyA:'aizen'} as const
export const keywords:readonly string[] = Object.values(shortcuts)
export function isShortcut(value:string) {
  return keywords.includes(normalize(value))
}
export const identity = (s: Subject) => normalize(s.code || s.name)
export function readSubjects(data: unknown, timetable = false): Subject[] {
  if (!Array.isArray(data) || data.length > 250) throw Error('Invalid subject list')
  const seen = new Set<string>()
  return data.map((s,index) => {
    const name = timetable ? s?.label ?? s?.name : s?.name
    const code = s?.code ?? ''
    if (typeof name !== 'string' || typeof code !== 'string' || (timetable && !name.trim())) throw Error('Invalid subject')
    return {name: timetable ? name.trim() : name, code: timetable ? code.trim() : code,
      id: typeof s.id === 'string' ? s.id : String(index+1)}
  }).filter(s => {
    if (!timetable) return true
    if (seen.has(identity(s))) return false
    seen.add(identity(s))
    return true
  })
}
export function readSettings(input: unknown): Settings {
  if (!input || typeof input !== 'object' || !('subjects' in input)) throw Error('Invalid preferences')
  const value = input as Settings
  const result:Settings = {...defaults, catalogs:{}, selections:{}}
  for (const key of Object.keys(defaults) as (keyof Settings)[]) {
    if (typeof defaults[key] === 'string' && typeof value[key] === 'string') Object.assign(result,{[key]:value[key]})
  }
  if (!colorPattern.test(result.accent) || !colorPattern.test(result.secondary) ||
     !themes.includes(result.theme) || !['student','subject'].includes(result.sortMode)) throw Error('Invalid styles')
  result.subjects = readSubjects(value.subjects)
  result.academicYear=registrationSession(result.academicYear)
  result.assignments = [1,2].filter(n=>Array.isArray(value.assignments) && value.assignments.includes(n))
  if (!result.assignments.length) throw Error('No assignment')
  for (const n of semesters) if (value.catalogs?.[n]) result.catalogs[n] = readSubjects(value.catalogs[n])
  for (const n of semesters) if (value.selections?.[n]) result.selections[n] = readSubjects(value.selections[n])
  if (semesters.includes(value.semester)) result.semester=value.semester
  if ([1,2,4].includes(value.columns)) result.columns=value.columns
  if(!['mm','cm','in','pt','pc','px'].includes(result.lengthUnit))throw Error('Invalid length unit')
  for(const key of controlKeys){
    if(!Number.isFinite(value[key]))continue
    const legacy=key==='leftMargin' && value.fontScale==null ? 25.4 : 0
    result[key]=Math.max(controls[key][1],Math.min(controls[key][2],value[key]+legacy))
  }
  for(const key of controlKeys)if(result[key]>maxValue(key,result)+1e-6)throw Error('Insufficient print area')
  return result
}

export function makeCovers(s:Settings) {
  const names = split(s.names)
  const students = (names.some(Boolean) ? names : ['Student name']).flatMap((name,i) => {
    function at(list:string) {
      const values = split(list)
      return values.length === 1 ? values[0] : values[i] || ''
    }
    return name ? [{name, id:at(s.collegeIds), roll:at(s.rolls), registration:at(s.registrations),
      section:at(s.sections), group:at(s.groups)}] : []
  })
  const papers = s.subjects.filter(p=>p.name.trim() || p.code.trim()).flatMap(subject=>
    [...s.assignments].sort().map(assignment=>({subject,assignment})))
  return s.sortMode === 'student'
    ? students.flatMap(student=>papers.map(paper=>({...student,...paper})))
    : papers.flatMap(paper=>students.map(student=>({...student,...paper})))
}
export type Cover = ReturnType<typeof makeCovers>[number]

const bytes = (s:string) => Uint8Array.from(atob(s), x=>x.charCodeAt(0))
export async function profileKey(file:string, password:string) {
  const data=JSON.parse(file)
  if (data.version !== 1) throw Error('Unknown format')
  const keyMaterial=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes(data.salt),iterations:600000},
    keyMaterial,{name:'AES-GCM',length:256},false,['decrypt'])
}
export async function openProfiles(file:string, credential:string|CryptoKey) {
  const data=JSON.parse(file)
  if (data.version !== 1) throw Error('Unknown format')
  const key=typeof credential==='string'?await profileKey(file,credential):credential
  const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(data.iv)},key,bytes(data.ciphertext))
  const profiles=JSON.parse(new TextDecoder().decode(decoded))
  const valid=new Map<string,Student>()
  for (const [shortcut,fields] of Object.entries(profiles)) {
    const student={} as Student
    for (const field of Object.keys(studentFields) as (keyof Student)[]) {
      const v=(fields as Student)[field]
      if (typeof v !== 'string') throw Error('Invalid student data')
      student[field]=v
    }
    valid.set(normalize(shortcut),student)
    student.academicYear=registrationSession(student.academicYear)
  }
  return valid
}
