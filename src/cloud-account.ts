import {activateAccount,accountScope,localSnapshot,applySnapshot,mergeSnapshots,sanitizeSnapshot,localCacheAvailable,clearSyncedAccountCache,type Snapshot} from './account-store.ts'
type Identity={uid:string;name:string;email:string;admin:boolean}
export type AccountState={enabled:boolean;user:Identity|null;status:string}
export const account:AccountState={enabled:false,user:null,status:'Guest · saved on this device'}
let auth:any,authSdk:any,db:any,fs:any
let timer:ReturnType<typeof setTimeout>|undefined,inFlight:Promise<boolean>|null=null,revision=0
const signal=()=>{if(typeof window!=='undefined')window.dispatchEvent(new Event('cwv-account-state'))}
const setStatus=(status:string)=>{account.status=status;signal()}
const sdk=(name:string)=>import(/* @vite-ignore */ 'https://www.gstatic.com/firebasejs/13.5.1/firebase-'+name+'.js')
function validConfig(data:any){return data?.enabled===true&&['apiKey','authDomain','projectId','appId'].every(k=>typeof data[k]==='string'&&data[k].length>0)}
export async function initializeCloud(){
 try{
  const response=await fetch(new URL('firebase-config.json',document.baseURI),{cache:'no-store',signal:AbortSignal.timeout(5000)})
  if(!response.ok)return
  const config=await response.json()
  if(!validConfig(config))return
  account.enabled=true;setStatus('Checking Google account…')
  const [appSdk,authModule,firestore]=await Promise.all([sdk('app'),sdk('auth'),sdk('firestore')])
  authSdk=authModule;fs=firestore
  const app=appSdk.initializeApp({apiKey:config.apiKey,authDomain:config.authDomain,projectId:config.projectId,appId:config.appId})
  auth=authSdk.getAuth(app);db=fs.getFirestore(app)
  await auth.authStateReady()
  const user=auth.currentUser
  if(user&&user.emailVerified&&user.providerData.some((p:any)=>p.providerId==='google.com')){
   activateAccount(user.uid)
   account.user={uid:user.uid,name:user.displayName||'',email:user.email||'',admin:false}
   setStatus('Checking cloud progress…')
   // An offline/failed sync never erases the local account cache.
   await Promise.race([syncNow(),new Promise(resolve=>setTimeout(resolve,6000))])
   void checkAdmin()
  }else{activateAccount(null);setStatus('Guest · saved on this device')}
  let initial=true
  authSdk.onAuthStateChanged(auth,(next:any)=>{
   if(initial){initial=false;if((next?.uid||null)===(user?.uid||null))return}
   // Reload clears every in-memory exercise/session/answer from the previous account.
   if((next?.uid||null)!==(account.user?.uid||null))location.reload()
  })
  window.addEventListener('cwv-progress-changed',()=>{revision++;scheduleSync()})
  window.addEventListener('online',()=>{if(account.user)void syncNow()})
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&account.user)void syncNow()})
 }catch{
  setStatus(account.enabled?'Cloud connection unavailable · guest or local progress only':'Guest · saved on this device')
 }
}
async function checkAdmin(){
 const user=account.user
 if(!user||!db)return
 try{const ref=await fs.getDoc(fs.doc(db,'admins',user.uid));if(account.user?.uid===user.uid){user.admin=ref.exists()&&ref.data().email===user.email;signal()}}catch{}
}
export async function googleSignIn(){
 if(!auth||!account.enabled){setStatus('Google login is not configured yet. Guest learning is available.');return}
 try{
  setStatus('Opening Google sign-in…')
  const provider=new authSdk.GoogleAuthProvider()
  provider.setCustomParameters({prompt:'select_account'})
  // Session-only persistence: on shared computers, closing the tab ends sign-in.
  await authSdk.setPersistence(auth,authSdk.browserSessionPersistence)
  await authSdk.signInWithPopup(auth,provider)
  location.reload()
 }catch(error:any){
  setStatus(error?.code==='auth/popup-blocked'?'Google popup blocked. Allow popups and try again.':'Sign-in not completed. Please try again.')
 }
}
export async function logout(){
 if(!auth)return
 if(timer)clearTimeout(timer)
 const started=revision
 const synced=await Promise.race([syncNow(),new Promise<boolean>(resolve=>setTimeout(()=>resolve(false),5000))])
 if(synced&&started===revision)clearSyncedAccountCache()
 else if(!confirm('Cloud sync is not confirmed. Sign out anyway? Unsynced progress may remain on this browser and could be lost if browser data is cleared.'))return
 try{await authSdk.signOut(auth);location.reload()}catch{setStatus('Sign-out failed. Try again.')}
}
function scheduleSync(){
 if(!account.user)return
 setStatus(localCacheAvailable()?'Changes saved locally · waiting to sync':'Device storage unavailable · waiting to sync')
 if(timer)clearTimeout(timer)
 timer=setTimeout(()=>void syncNow(),1000)
}
export function syncNow():Promise<boolean>{
 if(inFlight)return inFlight
 const user=account.user
 if(!user||!db||accountScope()!==user.uid)return Promise.resolve(false)
 const snapshot=localSnapshot(),started=revision
 setStatus('Syncing progress…')
 inFlight=(async()=>{
  try{
   const ref=fs.doc(db,'students',user.uid)
   const committed:Snapshot=await fs.runTransaction(db,async(tx:any)=>{
    const doc=await tx.get(ref)
    const data=mergeSnapshots(sanitizeSnapshot(doc.exists()?doc.data().progress:{}),snapshot)
    // Firebase Security Rules enforce UID and verified Google email, not a client admin flag.
    if(!doc.exists()||JSON.stringify(doc.data().progress)!==JSON.stringify(data)||doc.data().email!==user.email||doc.data().name!==user.name)
     tx.set(ref,{uid:user.uid,email:user.email,name:user.name,progress:data,updatedAt:fs.serverTimestamp()})
    return data
   })
   if(accountScope()===user.uid)applySnapshot(committed)
   setStatus('Cloud progress synced')
   return true
  }catch{setStatus(localCacheAvailable()?'Sync unavailable · progress saved locally':'Sync and device storage unavailable · do not close this tab');return false}
  finally{inFlight=null;if(started!==revision)scheduleSync()}
 })()
 return inFlight
}
export type StudentRow={uid:string;email:string;name:string;progress:Snapshot}
export async function loadStudentRows():Promise<StudentRow[]>{
 if(!account.user?.admin||!db)throw new Error('Teacher access required.')
 const rows:StudentRow[]=[]
 let last:any
 // Paginated bounded reads; no student data is cached in localStorage.
 for(let page=0;page<20;page++){
  const clauses=[fs.orderBy(fs.documentId()),fs.limit(100)]
  if(last)clauses.push(fs.startAfter(last))
  const result=await fs.getDocs(fs.query(fs.collection(db,'students'),...clauses))
  for(const snap of result.docs){const d=snap.data();rows.push({uid:snap.id,email:String(d.email||''),name:String(d.name||''),progress:sanitizeSnapshot(d.progress)})}
  if(result.docs.length<100)break
  last=result.docs.at(-1)
 }
 return rows
}
