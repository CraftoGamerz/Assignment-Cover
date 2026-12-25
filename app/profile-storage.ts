// Keep this key out of ordinary draft and preference exports.
const storeName='keys'
const slot='profiles-v1'

export function browserKey(action:'read'|'forget'|'save',key?:CryptoKey):Promise<CryptoKey|undefined> {
  return new Promise((resolve,reject)=>{
    if(action==='save' && (!key || key.extractable || key.algorithm.name!=='AES-GCM')) {
      reject(Error('Invalid profile key'))
      return
    }
    const request=indexedDB.open('jis-assignment-cover-private',1)
    request.onupgradeneeded=()=>request.result.createObjectStore(storeName)
    request.onerror=()=>reject(request.error)
    request.onblocked=()=>reject(Error('Storage blocked'))
    request.onsuccess=()=>{
      const db=request.result
      try {
        const tx=db.transaction(storeName,action==='read'?'readonly':'readwrite')
        const store=tx.objectStore(storeName)
        const result=action==='read'?store.get(slot):action==='forget'?store.delete(slot):store.put(key,slot)
        tx.oncomplete=()=>resolve(action==='read'?result.result:undefined)
        tx.onabort=()=>reject(tx.error)
      } catch(error) {reject(error)}
      finally {db.close()}
    }
  })
}

export async function hostedProfiles(signal:AbortSignal) {
  const url=(process.env.NEXT_PUBLIC_BASE_PATH || '')+'/profiles.enc.json'
  const res=await fetch(url,{signal,cache:'no-cache',credentials:'omit',mode:'same-origin'})
  if(!res.ok)throw Error('Profile download failed')
  const file=await res.text()
  if(file.length>2000000 || JSON.parse(file)?.version!==1)throw Error('Invalid profile file')
  return file
}
