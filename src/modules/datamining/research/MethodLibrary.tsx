import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, ListFilter, Search, X } from 'lucide-react';
import { t } from '../../../services/guide/settings';
import { methods, sections, type Method } from './catalog';

const searchable=(s:string)=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ł','l');

function MethodList({current,choose}:{current:Method;choose:(id:string)=>void}) {
  const activeSection=sections.find(g=>g.methods.some(m=>m.id===current.id))!;
  const [expanded,setExpanded]=useState(activeSection.id);
  const [query,setQuery]=useState('');
  useEffect(()=>setExpanded(activeSection.id),[activeSection.id]);
  const term=searchable(query.trim());
  const groups=sections.map(g=>({...g,options:g.methods.filter(m=>
    searchable([m.label,m.detail,g.label,m.archive?.description].join(' ')).includes(term))})).filter(g=>g.options.length);
  return <>
    <div className="library-search"><Search size={16}/><input aria-label={t('Szukaj analizy','Find an analysis')} value={query} onChange={e=>setQuery(e.target.value)}
      placeholder={t('Szukaj analizy…','Find an analysis…')}/>{query && <button aria-label={t('Wyczyść wyszukiwanie','Clear search')} onClick={()=>setQuery('')}><X size={15}/></button>}</div>
    {!term && <div className="topic-list" aria-label={t('Tematy','Topics')}>{sections.map(g=>
      <button key={g.id} className="group-button" aria-pressed={expanded===g.id} onClick={()=>setExpanded(g.id)}>
        <g.icon size={16}/><span>{g.label}</span><small>{g.methods.length}</small><ChevronRight size={14}/></button>
    )}</div>}
    <div className="method-groups">{groups.filter(g=>term || expanded===g.id).map(g=>
      <section key={g.id}><h3>{g.label}</h3>
        <div className="method-items">{g.options.map(m=><button key={m.id} aria-current={current.id===m.id?'true':undefined}
          className="method-option" onClick={()=>{setQuery('');setExpanded(g.id);choose(m.id);}}>
          <span>{m.label}</span>{current.id===m.id && <Check size={14}/>}</button>)}</div></section>
    )}{!groups.length && <p role="status">{t('Brak analiz dla tego zapytania.','No analyses match your search.')}</p>}</div>
  </>;
}

export function MethodLibrary({current,choose}:{current:Method;choose:(id:string)=>void}) {
  const modal=useRef<HTMLDialogElement>(null);
  const searchFocus=()=>modal.current?.querySelector('input')?.focus();
  return <aside className="method-library" aria-label={t('Katalog analiz','Analysis catalogue')}>
    <div className="library-desktop"><div className="library-title"><ListFilter size={17}/><h2>{t('Katalog analiz','Analysis catalogue')}</h2><small>{methods.length}</small></div>
      <MethodList current={current} choose={choose}/></div>
    <button className="library-trigger" aria-haspopup="dialog" onClick={()=>{modal.current?.showModal();searchFocus();}}>
      <ListFilter size={20}/><span><small>{t('Wybierz analizę','Choose analysis')}</small><strong>{current.label}</strong></span><ChevronRight size={17}/></button>
    <dialog ref={modal} className="library-dialog" aria-label={t('Katalog analiz','Analysis catalogue')} onClick={e=>{if(e.target===modal.current)modal.current.close();}}>
      <div className="library-sheet"><div className="library-title"><h2>{t('Katalog analiz','Analysis catalogue')}</h2><button aria-label={t('Zamknij katalog','Close catalogue')} onClick={()=>modal.current?.close()}><X size={21}/></button></div>
      <MethodList current={current} choose={id=>{modal.current?.close();choose(id);}}/></div>
    </dialog>
  </aside>;
}
