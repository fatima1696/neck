import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { COPY, Lang } from '../i18n';
import { CervicalArteryRig, ArterialDissectionCutaway, IschemicBrainWorld } from '../components/AnatomyRigs';
import { FetchedIconSlot } from '../components/FetchedIconSlot';
import { CaptionsBand, PhraseItem, WordItem } from '../components/Captions';

export interface SceneItem { id: number; startFrame: number; endFrame: number; }
export interface VideoData {
  language: Lang;
  fps: number;
  duration: number;
  durationInFrames: number;
  words?: WordItem[];
  phrases: PhraseItem[];
  scenes: SceneItem[];
  wordCues?: Record<string, number>;
}

export const VideoComposition: React.FC<{ data: VideoData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const lang = data.language;
  const L = COPY[lang];
  const cues = data.wordCues || {};

  const scenes = data.scenes;
  let seg = scenes[scenes.length - 1];
  for (let i = 0; i < scenes.length; i++) {
    if (frame >= scenes[i].startFrame && frame < scenes[i].endFrame) {
      seg = scenes[i];
      break;
    }
  }
  const localFrame = Math.max(0, frame - seg.startFrame);
  const segLen = Math.max(1, seg.endFrame - seg.startFrame);
  const u = Math.min(1, Math.max(0, localFrame / segLen));

  const renderStage = () => {
    switch (seg.id) {
      case 0: {
        // Sharp forceful twist snap on crack/cuello cue
        const crackFrame = cues.crack ?? cues.cuello ?? seg.startFrame + 18;
        const snapWave = frame >= crackFrame && frame <= crackFrame + 14
          ? Math.sin((frame - crackFrame) * 1.4) * (1 - (frame - crackFrame) / 14) * 26
          : 0;
        const twist = interpolate(u, [0, 0.45, 0.85, 1], [0, 28, -14, 6]) + snapWave;
        const zoom = interpolate(u, [0, 1], [1.02, 1.18]);
        return (
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})` }}>
            <CervicalArteryRig frame={frame} twistAngle={twist} highlightTear={true} />
            <FetchedIconSlot assetKey="spine" size={135} x={190} y={1360} color="#fde68a" opacity={0.75} />
            <div style={{ position: 'absolute', left: '50%', top: 1510, transform: 'translateX(-50%)', background: 'rgba(18,12,12,0.9)', border: '2.4px solid #ff6b57', borderRadius: 16, padding: '12px 32px', color: '#fdf8ef', fontSize: 26, fontWeight: 800 }}>
              {L.hookBadge}
            </div>
          </div>
        );
      }

      case 1: {
        // Zoom toward right vertebral artery & brain
        const zoom = interpolate(u, [0, 1], [1.15, 1.38]);
        return (
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom}) translate(-55px, -90px)` }}>
            <CervicalArteryRig frame={frame} twistAngle={12} highlightTear={true} />
          </div>
        );
      }

      case 2: {
        // Deep push into posterior brain circulation
        const zoom = interpolate(u, [0, 1], [1.35, 1.68]);
        return (
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom}) translate(-35px, -210px)` }}>
            <CervicalArteryRig frame={frame} twistAngle={6} highlightTear={true} />
            <FetchedIconSlot assetKey="brain" size={180} x={540} y={710} color="#ffd875" opacity={0.85} />
          </div>
        );
      }

      case 3: {
        // Pull back to reveal bilateral vertebral arteries along cervical spine
        const zoom = interpolate(u, [0, 1], [1.45, 1.12]);
        return (
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom}) translateY(40px)` }}>
            <CervicalArteryRig frame={frame} twistAngle={0} highlightTear={false} />
            <div style={{ position: 'absolute', left: '50%', top: 1520, transform: 'translateX(-50%)', background: 'rgba(18,12,12,0.9)', border: '2.4px solid #7dd3fc', borderRadius: 16, padding: '12px 32px', color: '#fdf8ef', fontSize: 26, fontWeight: 800 }}>
              {L.vertebralLbl}
            </div>
          </div>
        );
      }

      case 4: {
        // Oxygen-rich flow toward back of brain
        const zoom = interpolate(u, [0, 1], [1.12, 1.30]);
        return (
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom}) translateY(-50px)` }}>
            <CervicalArteryRig frame={frame} twistAngle={0} highlightTear={false} flowSpeed={1.35} />
            <FetchedIconSlot assetKey="red_blood_cell" size={120} x={880} y={1140} color="#ff7b6b" opacity={0.85} />
            <div style={{ position: 'absolute', left: '50%', top: 1520, transform: 'translateX(-50%)', background: 'rgba(18,12,12,0.9)', border: '2.4px solid #56bce4', borderRadius: 16, padding: '12px 32px', color: '#fdf8ef', fontSize: 26, fontWeight: 800 }}>
              {L.posteriorBrain}
            </div>
          </div>
        );
      }

      case 5: {
        // Sharp forceful neck twist snapping right
        const twist = interpolate(u, [0, 0.5, 1], [0, 34, 22]);
        return (
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${interpolate(u, [0, 1], [1.1, 1.28])})` }}>
            <CervicalArteryRig frame={frame} twistAngle={twist} highlightTear={u > 0.45} />
          </div>
        );
      }

      case 6: // 3-Layer Arterial Dissection Cutaway: inner lining tear opening
        return (
          <div style={{ position: 'absolute', inset: 0, background: '#140d0d' }}>
            <div style={{ position: 'absolute', left: '50%', top: 435, transform: 'translateX(-50%)', color: '#ffd875', fontSize: 30, fontWeight: 900 }}>
              {L.dissectionTitle}
            </div>
            <ArterialDissectionCutaway
              frame={frame}
              u={u}
              stageMode="tear"
              labels={{ outer: L.outerWall, muscle: L.muscleWall, inner: L.innerLining, narrowed: L.narrowedLumen, clot: L.clotBadge }}
            />
          </div>
        );

      case 7: // Blood entering arterial wall & pinching lumen narrower
        return (
          <div style={{ position: 'absolute', inset: 0, background: '#140d0d' }}>
            <div style={{ position: 'absolute', left: '50%', top: 435, transform: 'translateX(-50%)', color: '#ff7b6b', fontSize: 30, fontWeight: 900 }}>
              {L.narrowedLumen}
            </div>
            <ArterialDissectionCutaway
              frame={frame}
              u={u}
              stageMode="narrow"
              labels={{ outer: L.outerWall, muscle: L.muscleWall, inner: L.innerLining, narrowed: L.narrowedLumen, clot: L.clotBadge }}
            />
          </div>
        );

      case 8: // Choking off normal blood flow
        return (
          <div style={{ position: 'absolute', inset: 0, background: '#140d0d' }}>
            <div style={{ position: 'absolute', left: '50%', top: 435, transform: 'translateX(-50%)', color: '#ff7b6b', fontSize: 30, fontWeight: 900 }}>
              {L.narrowedLumen}
            </div>
            <ArterialDissectionCutaway
              frame={frame}
              u={1}
              stageMode="narrow"
              labels={{ outer: L.outerWall, muscle: L.muscleWall, inner: L.innerLining, narrowed: L.narrowedLumen, clot: L.clotBadge }}
            />
          </div>
        );

      case 9: // Blood clot forming at tear & traveling toward brain
        return (
          <div style={{ position: 'absolute', inset: 0, background: '#140d0d' }}>
            <div style={{ position: 'absolute', left: '50%', top: 435, transform: 'translateX(-50%)', color: '#ffd875', fontSize: 30, fontWeight: 900 }}>
              {L.clotBadge}
            </div>
            <ArterialDissectionCutaway
              frame={frame}
              u={u}
              stageMode="clot"
              labels={{ outer: L.outerWall, muscle: L.muscleWall, inner: L.innerLining, narrowed: L.narrowedLumen, clot: L.clotBadge }}
            />
          </div>
        );

      case 10: {
        // Clot traveling up vertebral artery toward brain
        const zoom = interpolate(u, [0, 1], [1.15, 1.38]);
        return (
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom}) translate(-45px, -110px)` }}>
            <CervicalArteryRig frame={frame} twistAngle={8} highlightTear={true} clotProgress={u} flowSpeed={0.4} />
          </div>
        );
      }

      case 11: // Oxygen deprivation & neuron stress
        return <IschemicBrainWorld frame={frame} u={u * 0.6} title={L.oxygenLost} sub={L.ischemicTitle} />;

      case 12: // Ischemic stroke neuron loss
        return <IschemicBrainWorld frame={frame} u={0.55 + u * 0.45} title={L.ischemicTitle} sub={L.oxygenLost} />;

      case 13: // Rare complication / uncertain risk card
        return (
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 48%, #281c1a 0%, #110d0d 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 140 }}>
            <FetchedIconSlot assetKey="brain" size={220} x={540} y={760} color="#f59e0b" opacity={0.9} />
            <div style={{ marginTop: 260, width: 860, padding: '32px 38px', borderRadius: 24, background: 'rgba(20,14,14,0.92)', border: '2.5px solid #f59e0b', textAlign: 'center' }}>
              <div style={{ color: '#fdf8ef', fontSize: 34, fontWeight: 900 }}>{L.uncertainTitle}</div>
              <div style={{ color: '#fbbf24', fontSize: 23, fontWeight: 700, marginTop: 10 }}>{L.uncertainSub}</div>
            </div>
          </div>
        );

      case 14:
      case 15:
      case 16: {
        // 6-Card Emergency Warning Grid (staggered spring entrance)
        return (
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 48%, #2e1515 0%, #110c0c 100%)', paddingTop: 430, paddingLeft: 76, paddingRight: 76 }}>
            <div style={{ color: '#ff8a7a', fontSize: 27, fontWeight: 900, textAlign: 'center', marginBottom: 28, letterSpacing: 0.6 }}>
              {L.emergencyBanner}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 26 }}>
              {L.symptoms.map((sym, idx) => {
                const pop = spring({ frame: localFrame - idx * 4, fps, config: { damping: 14, stiffness: 170 } });
                const isUrgent = sym.code === '911';
                return (
                  <div
                    key={sym.code}
                    style={{
                      height: 225,
                      borderRadius: 24,
                      background: isUrgent ? 'rgba(239, 68, 68, 0.24)' : 'rgba(24, 17, 17, 0.92)',
                      border: `2.5px solid ${isUrgent ? '#f87171' : 'rgba(255, 196, 166, 0.35)'}`,
                      padding: '22px 24px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transform: `scale(${Math.max(0.01, pop)})`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 22, fontWeight: 900, color: isUrgent ? '#fca5a5' : '#f59e0b' }}>
                        {isUrgent ? '▲' : '●'} {sym.code}
                      </span>
                      <span style={{ width: 16, height: 16, borderRadius: '50%', background: isUrgent ? '#ef4444' : '#7dd3fc', opacity: 0.85 }} />
                    </div>
                    <div style={{ color: '#fdf8ef', fontSize: 29, fontWeight: 900, lineHeight: 1.15 }}>
                      {sym.title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case 17:
      default: {
        // Calm, grounded gentle stretch outro
        const stretchEase = Math.sin(u * Math.PI) * 10;
        return (
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${interpolate(u, [0, 1], [1.04, 1.16])})` }}>
            <CervicalArteryRig frame={frame} twistAngle={stretchEase} highlightTear={false} flowSpeed={0.85} />
            <div style={{ position: 'absolute', left: '50%', top: 1520, transform: 'translateX(-50%)', background: 'rgba(16,24,20,0.92)', border: '2.5px solid #34d399', borderRadius: 18, padding: '14px 36px', color: '#a7f3d0', fontSize: 26, fontWeight: 800 }}>
              {L.gentleStretch}
            </div>
          </div>
        );
      }
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#110d0d', overflow: 'hidden' }}>
      {renderStage()}
      <CaptionsBand time={time} phrases={data.phrases} lang={lang} />
      <div style={{ position: 'absolute', top: 44, left: 72, width: 936, height: 5, background: 'rgba(255,255,255,0.16)', borderRadius: 3, zIndex: 25 }}>
        <div style={{ width: `${Math.min(100, (frame / Math.max(1, data.durationInFrames)) * 100)}%`, height: '100%', background: '#ff7b6b', borderRadius: 3 }} />
      </div>
      <Audio src={staticFile(`audio_master_${lang}.mp3`)} />
    </AbsoluteFill>
  );
};
