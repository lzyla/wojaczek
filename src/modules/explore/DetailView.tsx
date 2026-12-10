import { StopScene } from './components/StopScene';
import { t, pointTitle, pointDescription } from '../../services/guide/settings';
import { TrailArchive } from '../archive/ArchiveFigure';
import { motion } from 'motion/react';
import { Camera, Clock, Layers, X } from 'lucide-react';
import { MiniMap } from './components/MiniMap';
import { MediaBlockRenderer } from './components/MediaBlocks';
import { useData } from '../../services/data/dataService';
import type { Point } from '../../types';

interface DetailViewProps {
  point: Point;
  aiReflection: string | null;
  reflectionError:string;
  isGenerating: boolean;
  onBack: () => void;
  onGenerate: () => void;
  onSelectPoint: (point: Point) => void;
  onOpenAr: () => void;
  onWalkTo: (stop: Point) => void;
}

export const DetailView = ({
  point,
  onBack,
  onSelectPoint, aiReflection, reflectionError, isGenerating, onGenerate,
  onOpenAr, onWalkTo,
}: DetailViewProps) => {
  const { points } = useData();
  const narration = point.media?.find(block => block.type === 'audio');
  const nextStop = points[points.findIndex(stop => stop.id === point.id) + 1];
  return (
  <motion.div
    key="detail"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 20 }}
    className="space-y-8"
  >
    {/* Map - full width, no margins */}
    <div className="-mx-8">
      <MiniMap lat={point.lat} lng={point.lng} />
    </div>

    {/* Featured image - rounded corners */}
    {!point.scene && <div className="rounded-xl overflow-hidden shadow-sm">
      <img
        src={point.imageUrl}
        alt={pointTitle(point)}
        className="w-full aspect-[4/3] object-cover object-center"
        referrerPolicy="no-referrer"
      />
    </div>}

    {/* Data badges */}
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-2">
        <Clock size={12} className="text-mist" />
        <span className="label-ui">{point.duration}</span>
      </div>
      <div className="flex items-center gap-2">
        <Layers size={12} className="text-mist" />
        <span className="label-ui">{point.resourceCount || point.media?.length || 0} {t('zasobów', 'items')}</span>
      </div>
    </div>

    {/* Title & category */}
    <div>
      <span className="label-ui text-seal">{point.category}</span>
      <h2 className="text-4xl mt-2 leading-[0.85] tracking-tighter">{pointTitle(point)}</h2>
    </div>

    {/* Short description */}
    <p className="text-sm leading-relaxed opacity-70">{pointDescription(point)}</p>
      {point.scene ? <div className="space-y-4">
        <StopScene key={point.id} point={point} />
        {narration && <MediaBlockRenderer key={narration.url} block={narration} />}
        {nextStop && <button className="w-full py-4 btn-square" onClick={() => onWalkTo(nextStop)}>
          {t('Idź dalej · ', 'Walk on · ')}{pointTitle(nextStop)}
        </button>}
      </div> : <TrailArchive place={point.title} />}

    {point.arExperience && (
      <div className="rounded-2xl border border-seal/15 bg-seal/[0.04] p-5">
        <span className="label-ui text-seal">{t("NA MIEJSCU", "AT THIS STOP")}</span>
        <h3 className="mt-2 text-2xl">{point.arExperience.title}</h3>
        <p className="mt-2 text-sm leading-relaxed opacity-70">{point.arExperience.hint}</p>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onOpenAr}
          className="mt-5 w-full bg-seal px-4 py-4 text-white"
        >
          <span className="label-ui flex items-center justify-center gap-3">
            <Camera size={14} />{t("Otwórz kamerę AR", "Open AR camera")}</span>
        </motion.button>
      </div>
    )}

    <section className="space-y-3">
      <h3>{t('Refleksja o miejscu','Reflection on this stop')}</h3>
      {aiReflection&&<p>{aiReflection}</p>}
      {reflectionError&&<p role="alert">{reflectionError}</p>}
      {!aiReflection&&<button className="min-h-11 underline" disabled={isGenerating} onClick={onGenerate}>{isGenerating?t('Tworzenie…','Writing…'):t('Wygeneruj refleksję AI','Generate an AI reflection')}</button>}
    </section>
    {/* Narrator / Audio Player */}
    {!point.scene && narration && <MediaBlockRenderer block={narration} />}

    {/* Dynamic media blocks */}
    {point.media && point.media.length > 0 && (
      <div className="space-y-10 pt-4">
        {point.media.filter(block => block !== narration).map((block, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ delay: i * 0.03, duration: 0.5 }}
          >
            <MediaBlockRenderer block={block} />
          </motion.div>
        ))}
      </div>
    )}

    {/* Related Places */}
    <div className="space-y-8 pt-8 border-t border-mist-light">
      <span className="label-ui text-mist">{t("POWIĄZANE MIEJSCA", "NEARBY STOPS")}</span>
      <div className="space-y-4">
        {points.filter(p => p.id !== point.id).slice(0, 2).map(p => (
          <button
            key={p.id}
            onClick={() => onSelectPoint(p)}
            className="flex items-center gap-6 cursor-pointer group"
          >
            <div className="w-16 h-16 rounded-lg overflow-hidden shadow-sm">
              <img src={p.imageUrl} alt="" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" referrerPolicy="no-referrer" />
            </div>
            <span className="label-ui group-hover:text-seal transition-colors">{pointTitle(p)}</span>
          </button>
        ))}
      </div>
    </div>

    {/* Close button */}
    <div className="pt-8 pb-24">
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={onBack}
        className="w-full py-4 btn-square no-radius flex items-center justify-center gap-3"
      >
        <X size={14} />
        <span className="label-ui">{t("Zamknij", "Close")}</span>
      </motion.button>
    </div>
  </motion.div>
  );
};
