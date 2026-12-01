import { useMemo, useState } from 'react';
import { FeaturedChart } from './FeaturedChart';
import { t } from '../../../services/guide/settings';
import { ordered, repetitions, rhymes, type SearchTerm, type Line, type Profile } from './measures';

export function LineStudy({ poem, lines, term, mode }: { poem: Profile; lines: Line[]; term?: SearchTerm; mode:string }) {
  const locations = useMemo(() => term ? lines.flatMap((l,i) =>
    l.tokens.some(tok => tok.word && tok[term.unit].toLowerCase() === term.term) ? [i] : []) : [], [term,lines]);
  const [lineId, setLineId] = useState(locations[0] ?? 0);
  const [unit, setUnit] = useState<'form' | 'lemma'>('form');
  const [size, setSize] = useState(1);
  const [phrase, setPhrase] = useState('');
  const [pos, setPos] = useState('');
  const [onlyCuts, setOnlyCuts] = useState(false);
  const repeated = useMemo(() => repetitions(lines, unit, size), [lines, unit, size]);
  const rhyme = useMemo(() => rhymes(lines), [lines]);
  const selected = repeated.find(([key]) => key === phrase) || repeated[0];
  const tokens = useMemo(() => new Map(lines.flatMap(l => l.tokens.map(x => [x.index, x] as const))), [lines]);
  const focusLine = (i: number) => {
    setLineId(i);
    requestAnimationFrame(() => {
      const heading=document.getElementById('evidence-line');
      heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start'});
    });
  };
  const button = (i: number) => <button className="verse-link" onClick={() => focusLine(i)}>
    {t('Wers', 'Line')} {i + 1}</button>;
  const active = lines[lineId];
  const types = Object.keys(poem.forms).length;
  return <section className="line-study">
    {term && <section><h3>{t('Wystąpienia w wersach','Occurrences by line')} · {term.term}</h3>
      {locations.length ? <div className="verse-strip">{locations.map(i=><button key={i} onClick={()=>focusLine(i)}>{i+1}</button>)}</div>
        : <p>{t('Brak wystąpień w tym utworze.', 'No occurrences in this poem.')}</p>}</section>}
    <div className="study-metrics">
      <div><strong>{poem.lines}</strong>{t('wersy', 'lines')}</div>
      <div><strong>{poem.tokens}</strong>{t('słowa', 'words')}</div>
      <div><strong>{types}</strong>{t('różne formy', 'distinct forms')}</div>
      <div><strong>{Object.values(poem.forms).filter(n => n === 1).length}</strong>{t('formy jednokrotne', 'hapaxes')}</div>
    </div>
    {mode === 'morph' && <>
      <label>{t('Część mowy', 'Part of speech')}<select value={pos} onChange={e => setPos(e.target.value)}>
        <option value="">{t('Wszystkie słowa', 'All words')}</option>
        {ordered(poem.pos).map(([tag, n]) => <option value={tag} key={tag}>{tag} · {n}</option>)}
      </select></label>
      <p>{t('Rozkład oznaczeń w wersach. Wybierz wers, aby sprawdzić lemat i cechy każdego tokenu.', 'Tag distribution by line. Select a line to inspect each token’s lemma and features.')}</p>
      <div className="verse-strip">{lines.map((l, i) => {
        const n = l.tokens.filter(x => x.word && (!pos || x.pos === pos)).length;
        return <button key={i} onClick={() => focusLine(i)} aria-label={t('Wers', 'Line') + ' ' + (i+1) + ' · ' + n}
          className={lineId === i ? 'current' : ''} style={{ borderBottomWidth: Math.min(12, 1 + n) }}>{i + 1}</button>;
      })}</div>
      <p>{t('Słowa nierozpoznane przez Morfeusza', 'Words unrecognised by Morfeusz')} · {lines.reduce((n, l) => n + l.tokens.filter(x => x.unknown).length, 0)} / {poem.tokens}</p>
    </>}
    {mode === 'repeat' && <>
      <div className="study-fields">
        <label>{t('Jednostka', 'Unit')}<select value={unit} onChange={e => setUnit(e.target.value as typeof unit)}>
          <option value="form">{t('Forma', 'Form')}</option><option value="lemma">{t('Lemat', 'Lemma')}</option></select></label>
        <label>{t('Słów w sekwencji', 'Words per sequence')}<select value={size} onChange={e => setSize(Number(e.target.value))}>
          {[1,2,3,4,5].map(n => <option key={n}>{n}</option>)}</select></label>
      </div>
      {selected ? <>
        <label>{t('Powtarzana sekwencja', 'Repeated sequence')}<select value={selected[0]} onChange={e => setPhrase(e.target.value)}>
          {repeated.map(([key, hits]) => <option key={key} value={key}>{key} · {hits.length}</option>)}</select></label>
        <p>{t('Wystąpienia', 'Occurrences')} · {selected[1].length}　{t('Różne wersy', 'Distinct lines')} · {new Set(selected[1]).size} / {lines.length}</p>
        <div className="verse-strip">{lines.map((_, i) => <button key={i} aria-pressed={selected[1].includes(i)} onClick={() => focusLine(i)}>{i+1}</button>)}</div>
        <ul>{[...new Set(selected[1])].map(i => <li key={i}>{button(i)} <span lang="pl">{lines[i].text}</span></li>)}</ul>
      </> : <p>{t('Brak powtarzających się sekwencji tej długości.', 'No repeated sequences of this length.')}</p>}
    </>}
    {mode === 'rhyme' && <>
      <p>{t('Pary spełniające próg w oknie czterech wersów', 'Pairs above the threshold within four lines')} · {rhyme.matches.length} / {rhyme.eligible}
        {rhyme.eligible > 0 && ' (' + (100*rhyme.matches.length/rhyme.eligible).toFixed(1) + '%)'}</p>
      {rhyme.matches.length>0 && <FeaturedChart id="rhyme" title={t('Mapa rymów','Rhyme map')+' · '+poem.title}>
        <details open><summary>{t('Mapa końcówek rymowych', 'Map of rhyming line ends')}</summary>
          <div className="rhyme-map"><div className="rhyme-lines">
            <svg width="66" height={lines.length*44} role="img" aria-label={t('Połączenia między rymującymi się wersami', 'Connections between rhyming lines')}>
              {rhyme.matches.map(m=>{
                const top=m.i*44+22, bottom=m.j*44+22, bend=54-(m.j-m.i)*13;
                return <path key={m.i+'-'+m.j} d={`M54 ${top} C${bend} ${top}, ${bend} ${bottom}, 54 ${bottom}`}
                  fill="none" stroke="#942e33" strokeWidth={m.similarity*2}/>;
              })}
            </svg>
            <div>{lines.map((l,i)=><button key={i} onClick={()=>focusLine(i)} aria-label={t('Przejdź do wersu','Go to line')+' '+(i+1)+' · '+(l.wordEnd??'—')}>
              <small>{i+1}</small>{l.wordEnd??'—'}</button>)}</div>
          </div></div>
        </details></FeaturedChart>}
      <ul>{rhyme.matches.map(m => <li key={m.i + '-' + m.j}>
        <strong>{lines[m.i].wordEnd} ↔ {lines[m.j].wordEnd}</strong>　{button(m.i)} {button(m.j)}
        <small>/{m.suffix}/ · {t('podobieństwo', 'similarity')} {Math.round(100*m.similarity)}% · {t('zgodność gramatyczna', 'grammatical agreement')} {m.grammar === null ? '—' : m.grammar + '%'}</small>
      </li>)}</ul>
      <p>{t('Wspólny koniec wymowy od samogłoski akcentowanej. Próg ⅔, co najmniej dwa wspólne fonemy z samogłoską. Zbieżność form gramatycznych 0/50/100% opisuje odpowiednio brak wspólnego tagu, możliwą zgodność i zgodność jednoznaczną. Kreska oznacza brak analizy.', 'Shared pronunciation from the stressed vowel. Threshold ⅔, with at least two shared phonemes including a vowel. Grammatical agreement is 0/50/100% for disjoint, possibly matching or unambiguously matching tags. A dash means unavailable.')}</p>
    </>}
    {mode === 'boundary' && <>
      <p>{t('Granice z przecinającą je zależnością parsera', 'Boundaries crossed by a selected parser dependency')} · {lines.filter(l => l.crossings.length).length} / {Math.max(0,lines.length-1)}</p>
      <label className="study-check"><input type="checkbox" checked={onlyCuts} onChange={e => setOnlyCuts(e.target.checked)}/>{t('Tylko kandydaci na przerzutnię', 'Only enjambment candidates')}</label>
      <ul>{lines.slice(0,-1).map((l,i) => (!onlyCuts || l.crossings.length > 0) && <li key={i}>
        {button(i)} → {button(i+1)}　{t('znak końcowy','end mark')} <b>{l.ending}</b>
        <small>{l.crossings.length ? l.crossings.map(([a,b]) => tokens.get(a)!.form + ' → ' + tokens.get(b)!.form + ' (' + tokens.get(a)!.dep + ')').join(' · ')
          : t('Brak wybranej relacji między tymi wersami', 'No selected dependency between these lines')}</small>
      </li>)}</ul>
    </>}
    <section className="study-evidence" aria-label={t('Dowód w tekście', 'Text evidence')}>
      <h3 id="evidence-line" tabIndex={-1}>{t('Wers źródłowy', 'Source line')} {lineId+1}</h3>
      <label>{t('Wybierz wers', 'Choose line')}<select value={lineId} onChange={e => setLineId(Number(e.target.value))}>
        {lines.map((l,i) => <option key={i} value={i}>{i+1}. {l.text}</option>)}</select></label>
      <blockquote lang="pl">{active.text}</blockquote>
      <small>{t('Szacowana liczba sylab', 'Estimated syllables')} · {active.syllables}　{t('Znak końcowy', 'End mark')} · {active.ending}</small>
      <div className="study-scroll"><table><thead><tr>{[t('Forma','Form'),t('Lemat','Lemma'),'POS',t('Cechy','Features'),t('Relacja → nadrzędnik','Relation → head')].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{active.tokens.map(x => <tr key={x.index}><td>{term && x[term.unit].toLowerCase() === term.term ? <mark>{x.form}</mark> : x.form}</td><td>{x.lemma}</td><td>{x.pos}</td><td>{x.morph.replaceAll('|', ' · ') || '—'}</td>
          <td>{x.dep} → {tokens.get(x.head)?.form ?? '—'}</td></tr>)}</tbody></table></div>
    </section>
  </section>;
}
