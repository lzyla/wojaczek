import { guideTitle, institution, switchLanguage, t } from './services/guide/settings';
import { recordTrailEvent } from './services/guide/analytics';
import { useCallback, useEffect, useRef, lazy, Suspense } from 'react';
import { AnimatePresence } from 'motion/react';
import { useNavigation } from './hooks/useNavigation';
import { useAiReflection } from './hooks/useAiReflection';
import { GridOverlay } from './components/GridOverlay';
import { Header } from './components/Header';
import { MenuOverlay } from './components/MenuOverlay';
import { IntroView } from './modules/intro/IntroView';
import type { Point } from './types';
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
  const { screen, historyControls, restored, selectedPoint, scrollRef, navigateTo } = useNavigation(points);
  const { view, archivePath, researchId, poemId: initialPoemId } = screen;
  const { aiReflection, error, isGenerating, generate, reset } = useAiReflection();
  const menuDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (restored) {
      reset();
      menuDialog.current?.close();
    }
  }, [screen, restored, reset]);

  const openPreview = useCallback((p: Point) => navigateTo('trail', { previewId: p.id }), [navigateTo]);
  const lastMapStop = useRef<string | undefined>(undefined);
  const openMapStop = useCallback((point: Point) => {
    lastMapStop.current = point.id;
    reset();
    navigateTo('detail', { pointId: point.id, returnToMap: true });
  }, [navigateTo, reset]);
  const handlePointSelect = (p: Point) => {
    reset();
    navigateTo('detail', { pointId: p.id });
  };
  const handlePointReached = useCallback((p: Point) => {
    if (fromCms) recordTrailEvent('visit', p.id);
    reset();
    navigateTo('detail', { pointId: p.id, onTrail: true });
  }, [fromCms, reset, navigateTo]);

  const handleDetailClose = () => {
    if (screen.returnToMap) { navigateTo('map'); return; }
    if (screen.returnToArchive) { navigateTo('archive'); return; }
    if (!screen.onTrail || !selectedPoint) { navigateTo('list'); return; }
    const next = points[points.findIndex(p => p.id === selectedPoint.id) + 1];
    if (next) {
      reset();
      navigateTo('navigation', { pointId: next.id, onTrail: true });
    } else {
      if (fromCms) recordTrailEvent('finish', selectedPoint.id);
      navigateTo('list');
    }
  };
  const handleStartTrail = (p: Point) => {
    if (fromCms) recordTrailEvent('start', p.id);
    reset();
    navigateTo('navigation', { pointId: p.id, onTrail: true });
  };
  return (
    <div className={`relative w-full ${view === 'datamining' ? 'explorer-shell' : 'max-w-md'} mx-auto bg-white overflow-hidden flex flex-col no-radius sm:border-x sm:border-ink/5 sm:shadow-2xl`} style={{ height: '100dvh' }}>
      <GridOverlay />
      <MenuOverlay dialogRef={menuDialog} onNavigate={destination => {
        navigateTo(destination);
        scrollRef.current?.focus({ preventScroll: true });
      }} />

{/* vertical label removed for mobile */}

      <Header historyControls={historyControls}
        onLanguageClick={() => switchLanguage({
          view, pointId: selectedPoint?.id, onTrail: Boolean(screen.onTrail),
          archivePath, returnToArchive: Boolean(screen.returnToArchive),
        })}
        onLogoClick={() => navigateTo('list')}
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
          {view === 'list' && !institution && <ListView onSelectPoint={handlePointSelect} onShowMockups={() => navigateTo('gallery')} onNavigate={navigateTo} />}
          {view === 'trail' && <TrailView onStart={handleStartTrail} historyControls={historyControls} previewId={screen.previewId}
            onPreview={openPreview} />}
          {view === 'navigation' && selectedPoint && (
            <NavigationView
              targetPoint={selectedPoint} autoOpen={!restored}
              onClose={() => navigateTo('trail')}
              onPointReached={handlePointReached}
            />
          )}
          {view === 'map' && <MapViewPage onSelectPoint={openMapStop} focusId={lastMapStop.current} />}
          {view === 'detail' && selectedPoint && (
            <DetailView
              point={selectedPoint}
              aiReflection={aiReflection}
              reflectionError={error}
              isGenerating={isGenerating}
              onBack={handleDetailClose}
              onGenerate={() => generate(selectedPoint)}
              onSelectPoint={handlePointSelect}
              onWalkTo={handleStartTrail}
              onOpenAr={() => navigateTo('ar', { pointId: screen.pointId, onTrail: screen.onTrail, returnToArchive: screen.returnToArchive, returnToMap: screen.returnToMap })}
            />
          )}
          {view === 'ar' && selectedPoint && (
            <ArView
              point={selectedPoint}
              onBack={() => navigateTo('detail', { pointId: screen.pointId, onTrail: screen.onTrail, returnToArchive: screen.returnToArchive, returnToMap: screen.returnToMap })}
            />
          )}
          {view === 'archive' && <ArchiveTable path={archivePath} setPath={update => navigateTo('archive', { archivePath: typeof update === 'function' ? update(archivePath) : update })} onPlace={point => {
            reset();
            navigateTo('detail', { pointId: point.id, returnToArchive: true });
          }} />}
          {view === 'biography' && <BiographyView />}
          {view === 'timeline' && <TimelineView />}
          {view === 'poems' && <PoemsView initialPoemId={initialPoemId} onResearch={id => navigateTo('datamining', { researchId: id })} />}
          {view === 'letters' && <LettersView />}
          {view === 'gallery' && <GalleryView />}
          {view === 'reflections' && <ReflectionsView />}
          {view === 'mockups' && <GalleryView />}
          {view === 'info' && <InfoView />}
          {view === 'generate' && <GeneratePage />}
          {view === 'interpretations' && <InterpretationsPage />}
          {view === 'datamining' && <DataMiningPage initialResearchId={researchId} onNavigateToPoem={poemId => navigateTo('poems', { poemId })} />}
        </AnimatePresence>
        </Suspense>
      </main>

    </div>
  );
}
