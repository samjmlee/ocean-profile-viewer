'use strict';
(()=>{
 const picker=el('publicTop'),status=el('publicStatus'),link=el('openTop');
 const requested=new URLSearchParams(location.search).get('top');
 for(const item of topCatalog){
  picker.add(new Option(item.name+' · '+item.level+' · '+item.start+' – '+item.end+' · '+item.mb+' MB',item.key));
 }
 function refresh(){
  const url=new URL(location.pathname,location.origin);
  url.searchParams.set('top',picker.value);
  link.href=url.href;
  link.textContent='Open '+topCatalog.find(x=>x.key===picker.value).name;
 }
 picker.value=topCatalog.some(x=>x.key===requested)?requested:'6';
 picker.onchange=()=>{refresh();status.textContent=''};
 refresh();
 el('shareTop').onclick=async()=>{
  const url=link.href;
  try{await navigator.clipboard.writeText(url);status.textContent='Deployment link copied. It opens the entire available date range.'}
  catch{status.textContent=url}
 };
 if(!requested)return;
 const entry=topCatalog.find(x=>x.key===requested);
 if(!entry){status.textContent='Deployment unavailable. Select another TOP above.';return}
 async function load(){
  status.textContent='Loading '+entry.name+' · '+entry.mb+' MB …';
  el('demo').disabled=el('files').disabled=true;
  try{
   const response=await fetch('top/'+entry.key+'.json.gz');
   if(!response.ok)throw Error('HTTP '+response.status);
   const blob=await response.blob();
   const bytes=new Uint8Array(await blob.slice(0,2).arrayBuffer());
   const data=bytes[0]===31&&bytes[1]===139?await readFile(new File([blob],'top.json.gz')):JSON.parse(await blob.text());
   if(data.records.length!==entry.count||data.provenance.source!==entry.source)throw Error('Catalog and file differ. Refresh the page.');
   publicData.add(data);
   addDataset(data);
   status.textContent=entry.name+' loaded · '+entry.count.toLocaleString()+' profiles. '+(entry.level==='L2'?'Pressure-bin averages.':'Level 1 observations. No additional conductivity calibration.');
  }catch(error){status.textContent='Could not open '+entry.name+'. '+error.message+' Select Open to retry.'}
  finally{el('demo').disabled=el('files').disabled=false}
 }
 load();
})();
