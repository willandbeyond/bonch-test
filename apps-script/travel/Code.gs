// World Conquest publisher. Bind to Travel spreadsheet; configure Script Properties.
// No spreadsheet IDs, credentials, private notes or admin deployment URL in source.
const PATH_ = 'travel/travel-data.json';
const TARGET_ = {id:'live', name:'Shared published data (LIVE)', repo:'willandbeyond/bonch-fyi'};
const REGION_COUNTS_ = {states:50,provinces:13,india:36,uk:4};
const SECTIONS_ = ['countries','states','provinces','india','uk','countryRuns','escapeRooms'];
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
  const cfg={travel:p.getProperty('TRAVEL_SHEET_ID'),running:p.getProperty('RUNNING_SHEET_ID'),escape:p.getProperty('ESCAPE_SHEET_ID'),token:p.getProperty('GITHUB_TOKEN')};
  Object.keys(cfg).forEach(k=>{if(!cfg[k])throw new Error('Missing Script Property: '+({travel:'TRAVEL_SHEET_ID',running:'RUNNING_SHEET_ID',escape:'ESCAPE_SHEET_ID',token:'GITHUB_TOKEN'})[k]);});
  if(new Set([cfg.travel,cfg.running,cfg.escape]).size!==3)throw new Error('Source spreadsheet IDs must differ.');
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
  const allowed=['countries','india','provinces','states','uk','updated'];if(Object.prototype.hasOwnProperty.call(d,'countryRuns'))allowed.push('countryRuns');if(Object.prototype.hasOwnProperty.call(d,'escapeRooms'))allowed.push('escapeRooms');
  if(Object.keys(d).sort().join('|')!==allowed.sort().join('|'))
    throw new Error('Unexpected published snapshot fields.');
  const seen=new Set();
  d.countries.forEach(x=>{
    if(Object.keys(x).sort().join('|')!=='date|first|name'||typeof x.name!=='string'||!x.name.trim()||
       typeof x.date!=='string'||!x.date.trim()||typeof x.first!=='boolean'||seen.has(identity_(x)))
      throw new Error('Invalid or duplicate published country visit.');
    seen.add(identity_(x));
  });
  if(Object.prototype.hasOwnProperty.call(d,'countryRuns')){
    if(!Array.isArray(d.countryRuns))throw new Error('Invalid country running data.');
    const names=new Set();d.countryRuns.forEach(x=>{
      if(Object.keys(x).sort().join('|')!=='name|race|races|run'||typeof x.name!=='string'||!x.name.trim()||names.has(x.name.toLowerCase())||x.run!==true||typeof x.race!=='boolean'||typeof x.races!=='string'||x.race!==Boolean(x.races.trim()))throw new Error('Invalid or duplicate country running record.');
      names.add(x.name.toLowerCase());
    });
  }
  if(Object.prototype.hasOwnProperty.call(d,'escapeRooms')){if(!Array.isArray(d.escapeRooms))throw new Error('Invalid escape room data.');d.escapeRooms.forEach(x=>{if(Object.keys(x).sort().join('|')!=='country|room|state|venue'||!['country','room','venue'].every(k=>typeof x[k]==='string'&&x[k].trim())||typeof x.state!=='string'||(x.country==='USA'?!x.state.trim():!!x.state))throw new Error('Invalid escape room record.');});}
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
  const et=sheet_(SpreadsheetApp.openById(cfg.escape),'Sheet1');
  const ct=sheet_(travel,'Countries'),st=sheet_(travel,'States'),pt=sheet_(travel,'Provinces'),rt=sheet_(running,'Places');
  return candidate_(reference,{
    countries:rows_(ct,1,1,3),
    countryStatus:rows_(ct,1,5,1), // E is a participation/cancellation marker, not exported.
    states:rows_(st,1,1,2), biking:rows_(st,1,4,1),
    provinces:rows_(pt,1,1,2),
    running:rt.getRange(2,1,52,4).getDisplayValues(),
    escapeMain:rows_(et,1,1,3),escapeLocation:rows_(et,1,7,2),
    countryRunning:rows_(rt,54,1,4) // Country section only; never read mileage or private columns.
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
  // Running / Places lists foreign countries below the US state table.
  // Country-level US running/races are the union of the state/DC rows.
  const countryRuns=[], countryNames=new Set();
  const alias={'united states':'USA','united states of america':'USA','united kingdom':'UK','south korea':'S. Korea','south africa':'S. Africa','united arab emirates':'UAE'};
  function addCountry(name,races){
    name=alias[name.toLowerCase()]||name;
    const key=name.toLowerCase();
    if(countryNames.has(key))throw new Error('Duplicate Running country: '+name);
    countryNames.add(key);
    countryRuns.push({name:name,run:true,race:!!races,races:races});
  }
  const usRows=src.running.slice(1).filter(r=>clean_(r[2]));
  if(usRows.length){
    const races=[...new Set(usRows.flatMap(r=>clean_(r[3]).split(',').map(x=>x.trim()).filter(Boolean)))].join(', ');
    addCountry('USA',races);
  }
  const countryHeaders=src.countryRunning.map((r,i)=>clean_(r[0])==='Country'?i:-1).filter(i=>i>=0);
  if(countryHeaders.length!==1)throw new Error('Running / Places: expected one Country section.');
  header_(src.countryRunning[countryHeaders[0]],['Country','','First run','Races'],'Running / Places Country');
  src.countryRunning.slice(countryHeaders[0]+1).forEach(r=>{
    const name=clean_(r[0]),first=clean_(r[2]),races=clean_(r[3]);
    if(!name&&!first&&!races)return;
    if(!name||(!first&&races))throw new Error('Invalid country running row: '+name);
    if(!first)return;
    addCountry(name,races);
  });
  countryRuns.sort((a,b)=>a.name.localeCompare(b.name));
  header_(src.escapeMain[0],['Date','Scenario','Venue'],'Escape rooms');
  header_(src.escapeLocation[0],['State','Country'],'Escape room locations');
  const stateCodes=new Map(src.running.slice(1).map(r=>[clean_(r[1]),clean_(r[0])]));
  const escapeRooms=[];
  src.escapeMain.slice(1).forEach((r,i)=>{
    const date=clean_(r[0]);if(!/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(date))return;
    const room=clean_(r[1]),venue=clean_(r[2]),loc=src.escapeLocation[i+1]||[],code=clean_(loc[0]),raw=clean_(loc[1]);
    const country=({'korea':'S. Korea','south korea':'S. Korea','south africa':'S. Africa','st. lucia':'Saint Lucia','antigua':'Antigua and Barbuda'})[raw.toLowerCase()]||alias[raw.toLowerCase()]||raw;
    const state=stateCodes.get(code)||'';
    if(!room||!venue||!country||(country==='USA'?!state:!!code))throw new Error('Escape room row '+(i+2)+': incomplete or invalid location.');
    escapeRooms.push({country:country,state:state,room:room,venue:venue});
  });
  const payload={countries:countries,states:states,provinces:regionRows('provinces'),india:regionRows('india'),uk:regionRows('uk'),countryRuns:countryRuns,escapeRooms:escapeRooms};
  return {payload:payload,excluded:excluded};
}
function payload_(d){
  return {countries:d.countries.map(x=>({name:x.name,date:x.date,first:x.first})),
    states:d.states.map(x=>({name:x.name,date:x.date,bike:x.bike,run:x.run,race:x.race,races:x.races})),
    provinces:d.provinces.map(x=>({name:x.name,date:x.date})),
    india:d.india.map(x=>({name:x.name,date:x.date})),uk:d.uk.map(x=>({name:x.name,date:x.date})),
    countryRuns:(d.countryRuns||[]).map(x=>({name:x.name,run:x.run,race:x.race,races:x.races})),escapeRooms:(d.escapeRooms||[]).map(x=>({country:x.country,state:x.state,room:x.room,venue:x.venue}))};
}
function equal_(a,b){return JSON.stringify(payload_(a))===JSON.stringify(payload_(b));}
function diff_(oldData,newData){
  const changes=[];
  SECTIONS_.forEach(k=>{
    const key=k==='countries'?identity_:k==='escapeRooms'?x=>JSON.stringify([x.country,x.state,x.room,x.venue]):x=>x.name;
    const a=new Map(oldData[k].map(x=>[key(x),x])),b=new Map(newData[k].map(x=>[key(x),x]));
    a.forEach((v,id)=>{if(!b.has(id))changes.push({section:k,name:v.name||v.room,change:'Remove',before:v,after:null});});
    b.forEach((v,id)=>{
      const old=a.get(id);
      if(!old)changes.push({section:k,name:v.name||v.room,change:'Add',before:null,after:v});
      else if(JSON.stringify(old)!==JSON.stringify(v))changes.push({section:k,name:v.name||v.room,change:'Update',before:old,after:v});
    });
    if(a.size===b.size&&oldData[k].map(key).join('\n')!==newData[k].map(key).join('\n')&&Array.from(a.keys()).every(id=>b.has(id)))
      changes.push({section:k,name:'Record order',change:'Reorder',before:null,after:null});
  });
  return changes;
}
function plan_(remote,source,today){
  const src=source.payload;
  if(equal_(remote.data,src))return {mode:'unchanged',target:remote.data};
  return {mode:'publish',target:{countries:src.countries,states:src.states,provinces:src.provinces,updated:today,india:src.india,uk:src.uk,countryRuns:src.countryRuns,escapeRooms:src.escapeRooms}};
}
function buildPreview_(){
  const cfg=config_(),remote=readRemote_(cfg,TARGET_);
  const source=readSource_(cfg,remote.data);
  const today=Utilities.formatDate(new Date(),'America/New_York','yyyy-MM-dd');
  const plan=plan_(remote,source,today);validateRemote_(plan.target);
  const confirmation=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    JSON.stringify([remote.dest.repo,remote.sha,plan.mode,plan.target,source.excluded]),Utilities.Charset.UTF_8));
  const targets=[{
    id:remote.dest.id,name:remote.dest.name,current:remote.data.updated,
    needsWrite:plan.mode!=='unchanged',
    changes:diff_(payload_(remote.data),payload_(plan.target))
  }];
  return {cfg:cfg,remote:remote,plan:plan,confirmation:confirmation,public:{
    mode:plan.mode,updated:plan.target.updated,confirmation:confirmation,targets:targets,
    excludedCount:source.excluded.length,
    counts:{countries:plan.target.countries.length,countryRuns:(plan.target.countryRuns||[]).length,escapeRooms:(plan.target.escapeRooms||[]).length,states:plan.target.states.length,
      run:plan.target.states.filter(x=>x.run).length,bike:plan.target.states.filter(x=>x.bike).length,race:plan.target.states.filter(x=>x.race).length,
      provinces:plan.target.provinces.length,india:plan.target.india.length,uk:plan.target.uk.length}
  }};
}
function getTravelPreview(){assertPublisher_();return buildPreview_().public;}
function writeRemote_(cfg,remote,plan){
  if(remote.dest.repo!==TARGET_.repo||remote.dest.id!==TARGET_.id)throw new Error('Unexpected publication destination.');
  const raw=JSON.stringify(plan.target,null,2)+'\n';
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
    if(p.plan.mode==='unchanged'){
      return {status:'unchanged',results:[{name:p.remote.dest.name,status:'already current'}],
        message:'Shared published data already matches the current source. Nothing to publish.'};
    }
    // Compare-and-swap via the previewed blob SHA. If a response is uncertain,
    // refresh the preview: an already committed payload is a no-op.
    const committed=writeRemote_(p.cfg,p.remote,p.plan);
    return {status:'committed',results:[committed],
      message:'Shared data committed to GitHub for both TEST and LIVE. Pages deployment is separate.'};
  }finally{lock.releaseLock();}
}
