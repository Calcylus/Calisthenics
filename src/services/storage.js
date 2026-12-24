const KEY='calisthenicsMassBuilderV2';
const LEGACY='calisthenicsMassBuilderV1';
const empty={checks:{},logs:[],sessions:[],sprints:[],exerciseRecords:{},settings:{sound:true}};
export function loadData(){
  try {
    const current=JSON.parse(localStorage.getItem(KEY));
    if(current) return {...empty,...current};
    const legacy=JSON.parse(localStorage.getItem(LEGACY));
    if(legacy){
      const migrated={...empty,checks:legacy.checks||{},logs:legacy.logs||[],migration:{from:LEGACY,at:new Date().toISOString()}};
      localStorage.setItem(KEY,JSON.stringify(migrated));
      return migrated;
    }
  } catch(e) { console.warn('Could not read saved training data',e); }
  return structuredClone(empty);
}
export function saveData(data){localStorage.setItem(KEY,JSON.stringify(data));}
export function exportData(data){
  const blob=new Blob([JSON.stringify({app:'Calisthenics Mass Builder',version:2,exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='calisthenics-mass-builder-backup.json';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function importData(file){const parsed=JSON.parse(await file.text());const data=parsed.data||parsed;if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Invalid backup file');const restored={...empty,...data,checks:data.checks&&typeof data.checks==='object'?data.checks:{},logs:Array.isArray(data.logs)?data.logs:[],sessions:Array.isArray(data.sessions)?data.sessions:[],sprints:Array.isArray(data.sprints)?data.sprints:[]};saveData(restored);return restored;}
