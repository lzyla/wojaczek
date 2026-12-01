import { guideTitle, institution, previousWalkLocation, switchLanguage, t } from './services/guide/settings';
import { recordTrailEvent } from './services/guide/analytics';
import { paidServicesEnabled, paidServiceNotice } from "./services/testMode";
import { useState, useCallback, useRef, lazy, Suspense } from 'react';
import { AnimatePresence } from 'motion/react';
import { useNavigation } from './hooks/useNavigation';
import { useGeminiKey } from './hooks/useGeminiKey';
import { useAiReflection } from './hooks/useAiReflection';
import { GridOverlay } from './components/GridOverlay';
import { Header } from './components/Header';
import { MenuOverlay } from './components/MenuOverlay';
import { IntroView } from './modules/intro/IntroView';
import type { CardId } from './modules/archive/tableCollection';
const ArchiveTable = lazy(() => import('./modules/archive/ArchiveTable'));
const ListView = lazy(() => import('./modules/explore/ListView').then(module => ({ default: module.ListView })));
const MapViewPage = lazy(() => import('./modules/explore/MapViewPage').then(module => ({ default: module.MapViewPage })));
const DetailView = lazy(() => import('./modules/explore/DetailView').then(module => ({ default: module.DetailView })));
const ArView = lazy(() => import('./modules/explore/ArView').then(module => ({ default: module.ArView })));
const TrailView = lazy(() => import('./modules/explore/TrailView').then(module => ({ default: module.TrailView })));
const NavigationView = lazy(() => import('./modules/explore/NavigationView').then(module => ({ default: module.NavigationView })));
const BiographyView = lazy(() => import('./modules/biography/BiographyView').then(module => ({ default: module.BiographyView })));
const TimelineView = lazy(() => import('./modules/biography/TimelineView').then(module => ({ default: module.TimelineView })));
const PoemsView = lazy(() => import('./modules/literature/PoemsView').then(module => ({ default: module.PoemsView })));
const LettersView = lazy(() => import('./modules/literature/LettersView').then(module => ({ default: module.LettersView })));
const GalleryView = lazy(() => import('./modules/gallery/GalleryView').then(module => ({ default: module.GalleryView })));
const ReflectionsView = lazy(() => import('./modules/gallery/ReflectionsView').then(module => ({ default: module.ReflectionsView })));
const InfoView = lazy(() => import('./modules/info/InfoView').then(module => ({ default: module.InfoView })));
const GeneratePage = lazy(() => import('./modules/generate/GeneratePage').then(module => ({ default: module.GeneratePage })));
const InterpretationsPage = lazy(() => import('./modules/interpretations/InterpretationsPage').then(module => ({ default: module.InterpretationsPage })));
const DataMiningPage = lazy(() => import('./modules/datamining/DataMiningPage').then(module => ({ default: module.DataMiningPage })));
import { useData } from './services/data/dataService';

export default function App() {
  const { points, fromCms } = useData();
  const { view, selectedPoint, scrollRef, navigateTo, selectPoint, setPoint } = useNavigation(points);
  const { hasKey, openKeyDialog, checkAndPromptKey, markKeyMissing } = useGeminiKey();
  const { aiReflection, aiImage, isGenerating, generate, reset } = useAiReflection(checkAndPromptKey, markKeyMissing);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const [isOnTrail, setIsOnTrail] = useState(Boolean(previousWalkLocation?.onTrail && selectedPoint));
  const [researchId, setResearchId] = useState<string>();
  const [initialPoemId, setInitialPoemId] = useState<string | undefined>();

  const [archivePath, setArchivePath] = useState<CardId[]>(previousWalkLocation?.archivePath ?? ['edward-1961']);
  const reached = useRef<string | null>(null);
  const returnToArchive = useRef(previousWalkLocation?.returnToArchive ?? false);

  const handlePointSelect = (p: Parameters<typeof selectPoint>[0]) => {
    returnToArchive.current = false;
    setIsOnTrail(false);
    reset();
    selectPoint(p);
  };

  // When user reaches a point during navigation → open detail
  const handlePointReached = useCallback((p: Parameters<typeof selectPoint>[0]) => {
    returnToArchive.current = false;
    if (reached.current === p.id) return;
    reached.current = p.id;
    if (fromCms) recordTrailEvent('visit', p.id);
    reset();
    selectPoint(p);
  }, [fromCms, reset, selectPoint]);

  // After closing detail view during trail → navigate to next point
  const handleDetailClose = useCallback(() => {
    if (returnToArchive.current) {
      returnToArchive.current = false;
      navigateTo('archive');
      return;
    }
    if (!isOnTrail || !selectedPoint) {
      navigateTo('list');
      return;
    }

    const currentIndex = points.findIndex(p => p.id === selectedPoint.id);
    const nextIndex = currentIndex + 1;

    if (nextIndex < points.length) {
      // Go to next place
      const nextPoint = points[nextIndex];
      reached.current = null;
      reset();
      setPoint(nextPoint);
      navigateTo('navigation');
    } else {
      if (fromCms) recordTrailEvent('finish', selectedPoint.id);
      // Trail complete
      setIsOnTrail(false);
      navigateTo('list');
    }
  }, [fromCms, isOnTrail, selectedPoint, points, navigateTo, reset, setPoint]);

  // Start trail → set flag and navigate to first point
  const handleStartTrail = useCallback((p: Parameters<typeof setPoint>[0]) => {
    reached.current = null;
    if (fromCms) recordTrailEvent('start', p.id);
    setIsOnTrail(true);
    reset();
    setPoint(p);
    navigateTo('navigation');
  }, [fromCms, reset, setPoint, navigateTo]);

  return (
    <div className={`relative w-full ${view === 'datamining' ? 'explorer-shell' : 'max-w-md'} mx-auto bg-white overflow-hidden flex flex-col no-radius sm:border-x sm:border-ink/5 sm:shadow-2xl`} style={{ height: '100dvh' }}>
      <GridOverlay />
      <MenuOverlay dialogRef={menuDialog} onNavigate={destination => {
        setIsOnTrail(false);
        setInitialPoemId(undefined);
        setResearchId(undefined);
        navigateTo(destination);
        scrollRef.current?.focus({ preventScroll: true });
      }} />

{/* vertical label removed for mobile */}

      <Header
        onLanguageClick={() => switchLanguage({
          view, pointId: selectedPoint?.id, onTrail: isOnTrail,
          archivePath, returnToArchive: returnToArchive.current,
        })}
        onLogoClick={() => { setIsOnTrail(false); navigateTo('list'); }}
        onMenuClick={() => menuDialog.current?.showModal()}
      />

      <main ref={scrollRef} tabIndex={0} className="flex-1 overflow-y-auto px-8 pt-12 pb-12 relative z-10 scrollbar-hide">
        <Suspense fallback={<p role="status">{t('Ładowanie widoku…', 'Loading…')}</p>}>
        <AnimatePresence mode="wait">
          {view === 'intro' && !institution && <IntroView onStart={() => navigateTo('list')} />}
          {institution && (view === 'intro' || view === 'list') && <section className="space-y-5 pt-10">
            <p>{institution}</p><h1 className="text-4xl">{guideTitle}</h1>
            <button className="btn-square px-5 py-3" onClick={() => navigateTo('trail')}>{t('Ścieżka', 'Walking trail')}</button>
          </section>}
          {view === 'list' && !institution && <ListView onSelectPoint={handlePointSelect} onShowMockups={() => navigateTo('mockups')} onNavigate={navigateTo} />}
          {view === 'trail' && <TrailView onStart={handleStartTrail} />}
          {view === 'navigation' && selectedPoint && (
            <NavigationView
              targetPoint={selectedPoint}
              onClose={() => { setIsOnTrail(false); navigateTo('trail'); }}
              onPointReached={handlePointReached}
            />
          )}
          {view === 'map' && <MapViewPage onSelectPoint={handlePointSelect} />}
          {view === 'detail' && selectedPoint && (
            <DetailView
              point={selectedPoint}
              aiReflection={aiReflection}
              aiImage={aiImage}
              isGenerating={isGenerating}
              hasGeminiKey={hasKey}
              onBack={handleDetailClose}
              onGenerate={() => generate(selectedPoint)}
              onOpenKeyDialog={openKeyDialog}
              onSelectPoint={handlePointSelect}
              onOpenAr={() => navigateTo('ar')}
            />
          )}
          {view === 'ar' && selectedPoint && (
            <ArView
              point={selectedPoint}
              onBack={() => navigateTo('detail')}
            />
          )}
          {view === 'archive' && <ArchiveTable path={archivePath} setPath={setArchivePath} onPlace={point => {
            handlePointSelect(point);
            returnToArchive.current = true;
            setIsOnTrail(false);
          }} />}
          {view === 'biography' && <BiographyView />}
          {view === 'timeline' && <TimelineView />}
          {view === 'poems' && <PoemsView initialPoemId={initialPoemId} onResearch={id => { setResearchId(id); navigateTo('datamining'); }} />}
          {view === 'letters' && <LettersView />}
          {view === 'gallery' && <GalleryView />}
          {view === 'reflections' && <ReflectionsView />}
          {view === 'mockups' && <p>{paidServiceNotice}</p>}
          {view === 'info' && <InfoView />}
          {view === 'generate' && (paidServicesEnabled ? <GeneratePage /> : <p role="status">{t(paidServiceNotice, 'This feature is turned off during testing.')}</p>)}
          {view === 'interpretations' && <InterpretationsPage />}
          {view === 'datamining' && <DataMiningPage initialResearchId={researchId} onNavigateToPoem={(poemId) => { setInitialPoemId(poemId); navigateTo('poems'); }} />}
        </AnimatePresence>
        </Suspense>
      </main>

    </div>
  );
}
