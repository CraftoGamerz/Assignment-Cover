export const units = {mm:1,cm:10,in:25.4,pt:25.4/72,pc:25.4/6,px:25.4/96}
export type Unit = keyof typeof units | '%'
type Value = {n:number; measured:boolean}

export function displayValue(value:number,unit:Unit) {
  return Number((value/(unit==='%'?1:units[unit])).toFixed(4))
}

// Parse quantities without executing input as JavaScript. Lengths are stored in mm.
export function calculate(input:string,unit:Unit) {
  const source=input.trim().toLowerCase().replace(/[″"]/g,'in').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')
  const invalid=()=>{ throw Error('Check the equation and units.') }
  if(!source || source.length>150) return invalid()
  const tokens=source.match(/\d+\.?\d*|\.\d+|[a-z]+|[^\s]/g) || []
  const factor=(name:string)=>{
    if(unit==='%' && name==='%')return 1
    if(unit!=='%' && Object.hasOwn(units,name))return units[name as keyof typeof units]
    throw Error(unit==='%'?'Use a percentage for this control.':'Use mm, cm, in, pt, pc or px.')
  }
  const isUnit=(s:string)=>!!s && /^[a-z%]/.test(s)
  // A single trailing unit applies to the entire expression, including fractions.
  let defaultFactor=factor(unit)
  if(isUnit(tokens.at(-1) || '') && tokens.filter(isUnit).length===1)defaultFactor=factor(tokens.pop()!)
  let i=0
  const measured=(v:Value)=>v.measured?v.n:v.n*defaultFactor
  function atom():Value {
    const t=tokens[i++]
    if(t==='+' || t==='-'){
      const next=atom()
      return {...next,n:t==='-'?-next.n:next.n}
    }
    let v:Value
    if(t==='('){
      v=sum()
      if(tokens[i++]!==')')return invalid()
    }else{
      if(!Number.isFinite(Number(t)))return invalid()
      v={n:Number(t),measured:false}
    }
    if(!isUnit(tokens[i]))return v
    if(v.measured)return invalid()
    return {n:v.n*factor(tokens[i++]),measured:true}
  }
  function product():Value {
    let v=atom()
    while(tokens[i]==='*'||tokens[i]==='/'){
      const op=tokens[i++]
      const rhs=atom()
      if(op==='/' && rhs.n===0)throw Error('Cannot divide by zero.')
      if(op==='*' && v.measured && rhs.measured)return invalid()
      if(op==='/' && !v.measured && rhs.measured)return invalid()
      v={n:op==='*'?v.n*rhs.n:v.n/rhs.n,measured:v.measured!==rhs.measured}
    }
    return v
  }
  function sum():Value {
    let v=product()
    while(tokens[i]==='+'||tokens[i]==='-'){
      const op=tokens[i++]
      const rhs=product()
      const both=v.measured||rhs.measured
      v={n:(both?measured(v):v.n)+(op==='+'?1:-1)*(both?measured(rhs):rhs.n),measured:both}
    }
    return v
  }
  const answer=measured(sum())
  if(i!==tokens.length || !Number.isFinite(answer))return invalid()
  return Number(answer.toFixed(6))
}
