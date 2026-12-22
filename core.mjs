const stop=new Set('a o as os e de do da dos das em no na nos nas para por com que se um uma uns umas ao aos ou como mais menos muito sua seu suas seus esta este isso esse essa são ser foi foram tem ter há não também sobre entre até pelo pela pelos pelas cada todo todos toda todas já assim quando onde qual quais the a an of to and or for in on with is are be was were as that this it from by at not can have has'.split(' '));
const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
const tokens=s=>fold(s).match(/[\p{L}\p{N}]{3,}/gu)?.filter(w=>!stop.has(w))??[];
const action=/\b(deve(?:m|ra|rao)?|necessari[oa]|obrigatori[oa]|precisa(?:m)?|prazo|requisito|pendencia|responsavel|enviar|entregar|confirmar|anexar|validar|verificar|revisar|preencher|aprovar|solicitar|agendar|concluir|atualizar|realizar|assinar|registrar|testar|must|required|deadline|shall|submit|confirm|review|complete|verify|send|deliver)\b/;
export function splitPages(pages){
  const out=[];for(const p of pages){
    let raw=p.text.replace(/\r/g,' ').replace(/([a-zçáéíóú])-\s*\n([a-zçáéíóú])/giu,'$1$2');
    const parts=raw.split(/(?<=[.!?;])\s+(?=\S)|\n\s*(?=[•\-–]|\d+[.)]\s)|\n{2,}/u).map(s=>s.replace(/\s+/g,' ').trim()).filter(s=>s.length>=14&&tokens(s).length>1);
    for(const text of parts)out.push({text,page:p.page,order:out.length});
  }
  return out;
}
export function analyze(pages,length=5){
  const all=splitPages(pages);if(!all.length)throw Error('Não encontrei frases suficientes. Tente outro PDF ou cole o texto.');
  // Cap pairwise work: sample evenly across all pages if necessary.
  const n=Math.min(all.length,280),list=n===all.length?all:Array.from({length:n},(_,i)=>all[Math.round(i*(all.length-1)/(n-1))]);
  const docs=list.map(s=>new Set(tokens(s.text))), df=new Map();
  for(const set of docs)for(const w of set)df.set(w,(df.get(w)||0)+1);
  const scoreSimilarity=(a,b)=>{let x=0;for(const w of a)if(b.has(w))x+=Math.log(1+n/(df.get(w)||1));return x/Math.max(1,Math.sqrt(a.size*b.size));};
  const edges=docs.map((a,i)=>docs.map((b,j)=>i===j?0:scoreSimilarity(a,b))), sums=edges.map(row=>row.reduce((s,x)=>s+x,0));
  let ranks=Array(n).fill(1/n);
  for(let t=0;t<18;t++){ranks=edges.map((row,i)=>.15/n+.85*row.reduce((s,w,j)=>s+(sums[j]?ranks[j]*w/sums[j]:ranks[j]/n),0));}
  const ranked=list.map((s,i)=>({...s,score:ranks[i]+.025*(action.test(fold(s.text))?1:0)/n})).sort((a,b)=>b.score-a.score||a.order-b.order);
  const selected=[];for(const item of ranked){const w=new Set(tokens(item.text));if(!selected.some(s=>{const v=new Set(tokens(s.text));let common=0;for(const k of w)if(v.has(k))common++;return common/Math.max(1,Math.min(w.size,v.size))>.82;}))selected.push(item);if(selected.length>=length)break;}
  const summary=selected.sort((a,b)=>a.order-b.order);
  const explicit=all.filter(s=>action.test(fold(s.text))).filter((s,i,a)=>a.findIndex(x=>fold(x.text)===fold(s.text))===i);
  const checklist=(explicit.length?explicit:summary).slice(0,12).map(x=>({text:x.text,page:x.page,kind:explicit.length?'Trecho de ação':'Sugestão de revisão'}));
  const frequent=new Map();for(const s of all)for(const w of tokens(s.text))frequent.set(w,(frequent.get(w)||0)+1);
  const keywords=[...frequent].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,8).map(([w])=>w);
  return {summary,checklist,keywords,words:pages.reduce((s,p)=>s+(p.text.match(/\S+/g)||[]).length,0),sentences:all.length,sampled:n<all.length,limited:explicit.length>12};
}
