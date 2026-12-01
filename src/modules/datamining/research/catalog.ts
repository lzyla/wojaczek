import { BookOpen, Fingerprint, Layers3, AudioLines, Feather } from 'lucide-react';
import { t } from '../../../services/guide/settings';
import { ANALYSIS_CATEGORIES } from '../constants';
import type { AnalysisType } from '../types';

export type Method = { id:string; label:string; detail:string; archive?:AnalysisType };
const method = (id:string, label:string, en:string, detail:string, hint:string):Method =>
  ({id,label:t(label,en),detail:t(detail,hint)});
function archive(...categories:string[]):Method[] {
  return ANALYSIS_CATEGORIES.filter(c=>categories.includes(c.id)).flatMap(c=>c.analyses.map(a=>({
    id:'archive-'+a.id,label:a.label,detail:c.label,archive:a,
  })));
}
export const sections = [
  {id:'words', label:t('Słowa i język','Words and language'), icon:BookOpen, methods:[
    method('poem','Morfoskładnia','Morphosyntax','Formy i lematy w wersie','Forms and lemmas by line'),
    method('repeat','Powtórzenia','Repetitions','Słowa i frazy','Words and phrases'),
    method('dispersion','Dyspersja','Dispersion','Rozkład słowa w tomie','Word distribution by poem'),
    method('keywords','Słowa kluczowe i dyspersja','Keyness and dispersion','Porównanie z polską poezją','Polish poetry reference sample'),
    method('diversity','Różnorodność leksykalna','Lexical diversity','MTLD, HD-D i MATTR','MTLD, HD-D and MATTR'),
    ...archive('morphology')]},
  {id:'sound',label:t('Wers i brzmienie','Verse and sound'),icon:AudioLines,methods:[
    method('rhyme','Mapa rymów','Rhyme map','Fonemy i fleksja','Phonemes and inflection'),
    method('boundary','Granice wersów','Line boundaries','Interpunkcja i przerzutnie','Punctuation and enjambment'),
    ...archive('syntax','phonetics','metrics')]},
  {id:'voice',label:t('Znaczenie i głos','Meaning and voice'),icon:Feather,methods:[
    method('surprisal','Przewidywalność języka','Language surprisal','Modele lokalne i globalne','Local and global models'),
    ...archive('semantics','subject','climate')]},
  {id:'relations',label:t('Relacje i przekazy','Relations and witnesses'),icon:Fingerprint,methods:[
    method('matrix','Podobieństwo','Similarity','Macierz wierszy i tomów','Poem and volume matrix'),
    method('parallels','Paralele','Parallels','Zestawienie fragmentów','Parallel passages'),
    method('relations','Profile relacyjne','Relational profiles','Sąsiedztwo w korpusie','Corpus neighbourhoods'),
    method('pca','Osie poetyki','Poetic dimensions','PCA','PCA'),
    method('collation','Kolacja przekazów','Witness collation','Warianty tekstu','Text variants'),
    ...archive('intertextuality')]},
  {id:'volume',label:t('Tom i czas','Volume and time'),icon:Layers3,methods:[
    method('order','Kompozycja tomu','Volume composition','Kolejność utworów','Poem order'),
    method('chronology','Chronologia publikacji','Publication chronology','Daty wydań','Publication dates')]},
];
export const methods = sections.flatMap(s=>s.methods);
