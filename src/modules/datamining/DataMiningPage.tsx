import { ResearchPage } from './research/ResearchPage';

export function DataMiningPage({onNavigateToPoem, initialResearchId}:{
  initialResearchId?:string; onNavigateToPoem?:(id:string)=>void;
}={}) {
  return <ResearchPage initial={initialResearchId} read={onNavigateToPoem}/>;
}
