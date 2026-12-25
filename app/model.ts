export type Subject = {id: string; name: string; code: string}
export const themes = ['minimal','editorial','frame','ribbon','ledger'] as const
export const semesters = [1,2,3,4,5,6,7,8]
export const studentFields = {
  names: 'Names', collegeIds: 'College IDs', rolls: 'Roll numbers',
  registrations: 'Registration numbers', sections: 'Sections', groups: 'Groups',
  stream: 'Stream', academicYear: 'Academic session',
}
export type Student = Record<keyof typeof studentFields, string>
export type Settings = Student & {
  year: string; collegeName: string; assignmentLabel: string; submissionNote: string; submittedByLabel: string
  leftMargin: number; fontScale: number; subjects: Subject[]; assignments: number[]
  theme: typeof themes[number]; accent: string; secondary: string; sortMode: 'student'|'subject'
  semester: number; columns: number; catalogs: Record<number, Subject[]>
  selections: Record<number, Subject[]>
}
export const storageKey = 'jis-assignment-cover-settings-v1'
export const defaults: Settings = {
  names: 'Abusina Hossain', collegeIds: '', rolls: '', registrations: '', sections: '', groups: '',
  stream: 'CSE (AIML)', year:'2nd Year', academicYear:'2025–26', collegeName:'JIS College of Engineering',
  assignmentLabel:'Assignment', submissionNote:'Prepared for academic submission', submittedByLabel:'Submitted by',
  leftMargin:25.4, fontScale:100, subjects:[{id:'OS',name:'Operating System',code:'AM301'}],
  assignments:[1,2], theme:'minimal', accent:'#313EAD', secondary:'#A584FF', sortMode:'student',
  semester:3, columns:2, catalogs:{},selections:{},
}

export const colorPattern = /^#[0-9a-f]{6}$/i
export const split = (value:string) => value.split(/[,\n]/).map(v=>v.trim())
export const normalize = (value:string) => value.trim().toLowerCase()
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
  result.assignments = [1,2].filter(n=>Array.isArray(value.assignments) && value.assignments.includes(n))
  if (!result.assignments.length) throw Error('No assignment')
  for (const n of semesters) if (value.catalogs?.[n]) result.catalogs[n] = readSubjects(value.catalogs[n])
  for (const n of semesters) if (value.selections?.[n]) result.selections[n] = readSubjects(value.selections[n])
  if (semesters.includes(value.semester)) result.semester=value.semester
  if ([1,2,4].includes(value.columns)) result.columns=value.columns
  if (Number.isFinite(value.leftMargin)) result.leftMargin = Math.max(12, Math.min(40,value.leftMargin + (value.fontScale == null ? 25.4 : 0)))
  if (Number.isFinite(value.fontScale)) result.fontScale=Math.max(80,Math.min(120,value.fontScale))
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
export async function openProfiles(file:string, password:string) {
  const data=JSON.parse(file)
  if (data.version !== 1) throw Error('Unknown format')
  const keyMaterial=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes(data.salt),iterations:600000},
    keyMaterial,{name:'AES-GCM',length:256},false,['decrypt'])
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
  }
  return valid
}
