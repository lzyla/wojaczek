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
  const { view, selectedPoint, scrollRef, navigateTo, selectPoint, setPoint } = useNavigation();
  const { hasKey, openKeyDialog, checkAndPromptKey, markKeyMissing } = useGeminiKey();
  const { aiReflection, aiImage, isGenerating, generate, reset } = useAiReflection(checkAndPromptKey, markKeyMissing);
  const { points } = useData();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOnTrail, setIsOnTrail] = useState(false);
  const [initialPoemId, setInitialPoemId] = useState<string | undefined>();

  const [archivePath, setArchivePath] = useState<CardId[]>(['edward-1961']);
  const returnToArchive = useRef(false);

  const handlePointSelect = (p: Parameters<typeof selectPoint>[0]) => {
    returnToArchive.current = false;
    reset();
    selectPoint(p);
  };

  // When user reaches a point during navigation → open detail
  const handlePointReached = useCallback((p: Parameters<typeof selectPoint>[0]) => {
    returnToArchive.current = false;
    reset();
    selectPoint(p);
  }, [reset, selectPoint]);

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
      reset();
      setPoint(nextPoint);
      navigateTo('navigation');
    } else {
      // Trail complete
      setIsOnTrail(false);
      navigateTo('list');
    }
  }, [isOnTrail, selectedPoint, points, navigateTo, reset, setPoint]);

  // Start trail → set flag and navigate to first point
  const handleStartTrail = useCallback((p: Parameters<typeof setPoint>[0]) => {
    setIsOnTrail(true);
    reset();
    setPoint(p);
    navigateTo('navigation');
  }, [reset, setPoint, navigateTo]);

  return (
    <div className="relative w-full max-w-md mx-auto bg-white overflow-hidden flex flex-col no-radius sm:border-x sm:border-ink/5 sm:shadow-2xl" style={{ height: '100dvh' }}>
      <GridOverlay />
      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onNavigate={navigateTo} />

{/* vertical label removed for mobile */}

      <Header onLogoClick={() => navigateTo('list')} onMenuClick={() => setIsMenuOpen(true)} />

      <main ref={scrollRef} className="flex-1 overflow-y-auto px-8 pt-12 pb-12 relative z-10 scrollbar-hide">
        <Suspense fallback={<p role="status">Ładowanie widoku…</p>}>
        <AnimatePresence mode="wait">
          {view === 'intro' && <IntroView onStart={() => navigateTo('list')} />}
          {view === 'list' && <ListView onSelectPoint={handlePointSelect} onShowMockups={() => navigateTo('mockups')} onNavigate={navigateTo} />}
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
          {view === 'poems' && <PoemsView initialPoemId={initialPoemId} />}
          {view === 'letters' && <LettersView />}
          {view === 'gallery' && <GalleryView />}
          {view === 'reflections' && <ReflectionsView />}
          {view === 'mockups' && <p>{paidServiceNotice}</p>}
          {view === 'info' && <InfoView />}
          {view === 'generate' && (paidServicesEnabled ? <GeneratePage /> : <p role="status">{paidServiceNotice}</p>)}
          {view === 'interpretations' && <InterpretationsPage />}
          {view === 'datamining' && <DataMiningPage onNavigateToPoem={(poemId) => { setInitialPoemId(poemId); navigateTo('poems'); }} />}
        </AnimatePresence>
        </Suspense>
      </main>

    </div>
  );
}
