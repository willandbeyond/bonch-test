// World Conquest publisher. Bind to Travel spreadsheet; configure Script Properties.
// No spreadsheet IDs, credentials, private notes or admin deployment URL in source.
const PATH_ = 'travel/travel-data.json';
const TARGETS_ = [
  {id:'test', name:'TEST', repo:'willandbeyond/bonch-test'},
  {id:'live', name:'LIVE', repo:'willandbeyond/bonch-fyi'}
];
const REGION_COUNTS_ = {states:50,provinces:13,india:36,uk:4};
const SECTIONS_ = ['countries','states','provinces','india','uk'];
function onOpen() {
  SpreadsheetApp.getUi().createMenu('🌎 Publish')
    .addItem('Preview changes','showPublishDialog').addToUi();
}
function assertPublisher_() {
  const allowed=PropertiesService.getScriptProperties().getProperty('PUBLISHER_EMAIL');
  const actual=Session.getActiveUser().getEmail();
  if(!allowed||!actual||actual.toLowerCase()!==allowed.trim().toLowerCase())
    throw new Error('Publishing unavailable: Google identity is not the authorized publisher.');
}
function showPublishDialog() {
  assertPublisher_();
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutputFromFile('Publish')
    .setWidth(650).setHeight(700),'Publish World Conquest');
}
function doGet(e) {
  if(e && e.parameter && e.parameter.page==='publish'){
    assertPublisher_();
    return HtmlService.createHtmlOutputFromFile('Publish').setTitle('Publish World Conquest');
  }
  return HtmlService.createHtmlOutput('<p>Public map: <a href="https://bonch.fyi/travel/" target="_top">World Conquest</a>.</p>').setTitle('World Conquest');
}
function config_() {
  const p=PropertiesService.getScriptProperties();
  const cfg={travel:p.getProperty('TRAVEL_SHEET_ID'),running:p.getProperty('RUNNING_SHEET_ID'),token:p.getProperty('GITHUB_TOKEN')};
  Object.keys(cfg).forEach(k=>{if(!cfg[k])throw new Error('Missing Script Property: '+({travel:'TRAVEL_SHEET_ID',running:'RUNNING_SHEET_ID',token:'GITHUB_TOKEN'})[k]);});
  if(cfg.travel===cfg.running)throw new Error('Travel and Running spreadsheet IDs must differ.');
  return cfg;
}
function clean_(v){return String(v==null?'':v).trim();}
function header_(row,expected,label){
  expected.forEach((v,i)=>{if(clean_(row[i])!==v)throw new Error(label+': unexpected header at column '+(i+1)+'.');});
}
function sheet_(ss,name){const t=ss.getSheetByName(name);if(!t)throw new Error('Missing required tab: '+name);return t;}
function rows_(t,start,col,width){
  const n=t.getLastRow()-start+1;
  if(n<1||n>5000)throw new Error(t.getName()+': unexpected row count.');
  return t.getRange(start,col,n,width).getDisplayValues();
}
function identity_(x){return JSON.stringify([x.name,x.date]);}
function validateRemote_(d){
  if(!d||typeof d.updated!=='string'||!Array.isArray(d.countries)||!d.countries.length)
    throw new Error('Invalid published travel snapshot.');
  if(Object.keys(d).sort().join('|')!==['countries','india','provinces','states','uk','updated'].sort().join('|'))
    throw new Error('Unexpected published snapshot fields.');
  const seen=new Set();
  d.countries.forEach(x=>{
    if(Object.keys(x).sort().join('|')!=='date|first|name'||typeof x.name!=='string'||!x.name.trim()||
       typeof x.date!=='string'||!x.date.trim()||typeof x.first!=='boolean'||seen.has(identity_(x)))
      throw new Error('Invalid or duplicate published country visit.');
    seen.add(identity_(x));
  });
  Object.keys(REGION_COUNTS_).forEach(k=>{
    if(!Array.isArray(d[k])||d[k].length!==REGION_COUNTS_[k])throw new Error('Unexpected published '+k+' count.');
    const names=new Set();
    d[k].forEach(x=>{
      const fields=k==='states'?'bike|date|name|race|races|run':'date|name';
      if(Object.keys(x).sort().join('|')!==fields||typeof x.name!=='string'||!x.name.trim()||typeof x.date!=='string'||names.has(x.name))
        throw new Error('Invalid or duplicate published '+k+' record.');
      if(k==='states'&&(typeof x.bike!=='boolean'||typeof x.run!=='boolean'||typeof x.race!=='boolean'||typeof x.races!=='string'||x.race!==Boolean(x.races.trim())))
        throw new Error('Invalid state activity data.');
      names.add(x.name);
    });
  });
}
function github_(cfg,dest,method,body){
  const url='https://api.github.com/repos/'+dest.repo+'/contents/'+PATH_+'?ref=main';
  const opts={method:method,muteHttpExceptions:true,headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}};
  if(body){opts.contentType='application/json';opts.payload=JSON.stringify(body);}
  const res=UrlFetchApp.fetch(url,opts),status=res.getResponseCode();
  if(status<200||status>=300)throw new Error(dest.name+': GitHub HTTP '+status+'. Check token permissions and current file revision.');
  try{return JSON.parse(res.getContentText());}catch(_){throw new Error(dest.name+': unreadable GitHub response.');}
}
function readRemote_(cfg,dest){
  const r=github_(cfg,dest,'get'),raw=Utilities.newBlob(Utilities.base64Decode(r.content.replace(/\s/g,''))).getDataAsString('UTF-8');
  if(!r.sha)throw new Error(dest.name+': missing blob SHA.');
  const data=JSON.parse(raw);validateRemote_(data);
  return {dest:dest,sha:r.sha,raw:raw,data:data};
}
// Build only the explicitly public fields. Never read or publish Notes columns.
function readSource_(cfg,reference){
  const travel=SpreadsheetApp.openById(cfg.travel), running=SpreadsheetApp.openById(cfg.running);
  const ct=sheet_(travel,'Countries'),st=sheet_(travel,'States'),pt=sheet_(travel,'Provinces'),rt=sheet_(running,'Places');
  return candidate_(reference,{
    countries:rows_(ct,1,1,3),
    countryStatus:rows_(ct,1,5,1), // E is a participation/cancellation marker, not exported.
    states:rows_(st,1,1,2), biking:rows_(st,1,4,1),
    provinces:rows_(pt,1,1,2),
    running:rt.getRange(2,1,52,4).getDisplayValues()
  });
}
function candidate_(reference,src){
  validateRemote_(reference);
  header_(src.countries[0],['Country','','Date'],'Travel / Countries');
  header_(src.states[0],['State','Date'],'Travel / States');
  header_(src.biking[0],['Biking'],'Travel / States D');
  header_(src.provinces[0],['Province/Territory','Date'],'Travel / Provinces');
  header_(src.running[0],['State','Code','First run','Races'],'Running / Places');
  const countries=[], excluded=[], keys=new Set();
  src.countries.slice(1).forEach((r,i)=>{
    const name=clean_(r[0]), marker=clean_(r[1]), date=clean_(r[2]);
    const status=clean_((src.countryStatus[i+1]||[])[0]).toLowerCase();
    if(!name&&!marker&&!date&&!status)return;
    if(!name||!date)throw new Error('Countries row '+(i+2)+': missing country or date.');
    if(status==='amy (not will)'||status==='cancelled'||status==='canceled'){excluded.push({name:name,date:date});return;}
    if(status && status!=='amy')throw new Error('Countries row '+(i+2)+': unrecognized participation marker; review column E.');
    if(marker&&!/^\d+$/.test(marker))throw new Error('Countries row '+(i+2)+': unexpected first-visit marker.');
    const item={name:name,date:date,first:!!marker},id=identity_(item);
    if(keys.has(id))throw new Error('Countries row '+(i+2)+': duplicate country/date.');
    keys.add(id);countries.push(item);
  });
  if(!countries.length)throw new Error('No eligible country visits.');
  const stateByName=new Map(),runByName=new Map();
  src.states.slice(1).forEach((r,i)=>{
    const name=clean_(r[0]),date=clean_(r[1]),bike=!!clean_((src.biking[i+1]||[])[0]);
    if(!name&&!date&&!bike)return;
    if(!name||stateByName.has(name))throw new Error('Invalid or duplicate Travel state row '+(i+2)+'.');
    stateByName.set(name,{date:date,bike:bike});
  });
  src.running.slice(1).forEach((r,i)=>{
    const name=clean_(r[0]),code=clean_(r[1]),firstRun=clean_(r[2]),races=clean_(r[3]);
    if(name==='District of Columbia'&&code==='DC')return; // 50-state map excludes DC.
    if(!name||!code||!/^([A-Z]{2})$/.test(code)||runByName.has(name))throw new Error('Invalid or duplicate Running state row '+(i+3)+'.');
    if(races&&!firstRun)throw new Error('Race data without a first run: '+name);
    runByName.set(name,{run:!!firstRun,race:!!races,races:races});
  });
  if(stateByName.size!==50||runByName.size!==50)throw new Error('Expected exactly 50 states in both sources.');
  const states=reference.states.map(x=>{
    const t=stateByName.get(x.name),r=runByName.get(x.name);
    if(!t||!r)throw new Error('Missing state in source: '+x.name);
    return {name:x.name,date:t.date,bike:t.bike,run:r.run,race:r.race,races:r.races};
  });
  const sections={provinces:new Map(),india:new Map(),uk:new Map()};
  let region='provinces';
  src.provinces.slice(1).forEach((r,i)=>{
    const name=clean_(r[0]),date=clean_(r[1]);
    if(!name&&!date)return;
    if(name==='India — State/Union Territory'){if(region!=='provinces'||date!=='Date')throw new Error('Unexpected India section header.');region='india';return;}
    if(name==='UK — Constituent country'){if(region!=='india'||date!=='Date')throw new Error('Unexpected UK section header.');region='uk';return;}
    if(!name||sections[region].has(name))throw new Error('Invalid or duplicate province row '+(i+2)+'.');
    sections[region].set(name,date);
  });
  function regionRows(k){
    if(sections[k].size!==REGION_COUNTS_[k])throw new Error('Unexpected '+k+' source count.');
    return reference[k].map(x=>{
      if(!sections[k].has(x.name))throw new Error('Missing '+k+' source name: '+x.name);
      return {name:x.name,date:sections[k].get(x.name)};
    });
  }
  const payload={countries:countries,states:states,provinces:regionRows('provinces'),india:regionRows('india'),uk:regionRows('uk')};
  return {payload:payload,excluded:excluded};
}
function payload_(d){
  return {countries:d.countries.map(x=>({name:x.name,date:x.date,first:x.first})),
    states:d.states.map(x=>({name:x.name,date:x.date,bike:x.bike,run:x.run,race:x.race,races:x.races})),
    provinces:d.provinces.map(x=>({name:x.name,date:x.date})),
    india:d.india.map(x=>({name:x.name,date:x.date})),uk:d.uk.map(x=>({name:x.name,date:x.date}))};
}
function equal_(a,b){return JSON.stringify(payload_(a))===JSON.stringify(payload_(b));}
function sameSnapshot_(a,b){return a.updated===b.updated&&equal_(a,b);}
function diff_(oldData,newData){
  const changes=[];
  SECTIONS_.forEach(k=>{
    const key=k==='countries'?identity_:x=>x.name;
    const a=new Map(oldData[k].map(x=>[key(x),x])),b=new Map(newData[k].map(x=>[key(x),x]));
    a.forEach((v,id)=>{if(!b.has(id))changes.push({section:k,name:v.name,change:'Remove',before:v,after:null});});
    b.forEach((v,id)=>{
      const old=a.get(id);
      if(!old)changes.push({section:k,name:v.name,change:'Add',before:null,after:v});
      else if(JSON.stringify(old)!==JSON.stringify(v))changes.push({section:k,name:v.name,change:'Update',before:old,after:v});
    });
    if(a.size===b.size&&oldData[k].map(key).join('\n')!==newData[k].map(key).join('\n')&&Array.from(a.keys()).every(id=>b.has(id)))
      changes.push({section:k,name:'Record order',change:'Reorder',before:null,after:null});
  });
  return changes;
}
function plan_(test,live,source,today){
  const src=source.payload;
  if(sameSnapshot_(test.data,live.data)){
    if(equal_(test.data,src))return {mode:'unchanged',target:test.data};
    return {mode:'publish',target:{countries:src.countries,states:src.states,provinces:src.provinces,updated:today,india:src.india,uk:src.uk}};
  }
  // A previous partial publish is recoverable only if one existing snapshot
  // already agrees with the current spreadsheet payload.
  if(equal_(test.data,src))return {mode:'recover',target:test.data,raw:test.raw};
  if(equal_(live.data,src))return {mode:'recover',target:live.data,raw:live.raw};
  throw new Error('TEST and LIVE differ, and neither matches the current source. Review the split before publishing; nothing was written.');
}
function buildPreview_(){
  const cfg=config_(),test=readRemote_(cfg,TARGETS_[0]),live=readRemote_(cfg,TARGETS_[1]);
  const source=readSource_(cfg,test.data);
  const today=Utilities.formatDate(new Date(),'America/New_York','yyyy-MM-dd');
  const plan=plan_(test,live,source,today);validateRemote_(plan.target);
  const confirmation=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    JSON.stringify([test.sha,live.sha,plan.mode,plan.target,source.excluded]),Utilities.Charset.UTF_8));
  const targets=[test,live].map(r=>({
    id:r.dest.id,name:r.dest.name,current:r.data.updated,
    needsWrite:!sameSnapshot_(r.data,plan.target),
    changes:diff_(payload_(r.data),payload_(plan.target))
  }));
  return {cfg:cfg,remotes:[test,live],plan:plan,confirmation:confirmation,public:{
    mode:plan.mode,updated:plan.target.updated,confirmation:confirmation,targets:targets,
    excludedCount:source.excluded.length,
    counts:{countries:plan.target.countries.length,states:plan.target.states.length,
      run:plan.target.states.filter(x=>x.run).length,bike:plan.target.states.filter(x=>x.bike).length,race:plan.target.states.filter(x=>x.race).length,
      provinces:plan.target.provinces.length,india:plan.target.india.length,uk:plan.target.uk.length}
  }};
}
function getTravelPreview(){assertPublisher_();return buildPreview_().public;}
function writeRemote_(cfg,remote,plan){
  const raw=plan.raw||JSON.stringify(plan.target,null,2)+'\n';
  const blob=Utilities.newBlob(raw,'application/json').getBytes();
  const response=github_(cfg,remote.dest,'put',{message:'data: publish World Conquest '+plan.target.updated+' [skip ci]',
    content:Utilities.base64Encode(blob),sha:remote.sha,branch:'main'});
  const commit=response.commit&&response.commit.sha;
  if(!commit)throw new Error('GitHub response did not confirm a commit.');
  return {name:remote.dest.name,status:'committed',commitUrl:'https://github.com/'+remote.dest.repo+'/commit/'+commit};
}
function publishTravel(expectedConfirmation){
  assertPublisher_();const lock=LockService.getScriptLock();
  if(!lock.tryLock(30000))throw new Error('Another publication is in progress.');
  try{
    const p=buildPreview_();
    if(!expectedConfirmation||expectedConfirmation!==p.confirmation)throw new Error('Spreadsheet or GitHub changed since preview; refresh before publishing.');
    const results=[];let failed=false;
    for(const remote of p.remotes){
      if(failed){results.push({name:remote.dest.name,status:'not attempted'});continue;}
      if(sameSnapshot_(remote.data,p.plan.target)){results.push({name:remote.dest.name,status:'already current'});continue;}
      try{results.push(writeRemote_(p.cfg,remote,p.plan));}
      catch(err){failed=true;results.push({name:remote.dest.name,status:'failed',error:String(err.message||err)});}
    }
    return {status:failed?'partial / failed':p.plan.mode==='unchanged'?'unchanged':'committed',results:results,
      message:failed?'Refresh preview and retry synchronization. LIVE is not attempted if TEST fails.':'GitHub commit state confirmed; Pages deployment is separate.'};
  }finally{lock.releaseLock();}
}
