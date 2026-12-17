import React from 'react';
import { Composition } from 'remotion';
import { VideoComposition, VideoData } from './scenes/VideoComposition';
import dataEn from './generated/data_en.json';
import dataEs from './generated/data_es.json';

export const RemotionRoot: React.FC = () => {
  const en = dataEn as VideoData;
  const es = dataEs as VideoData;

  return (
    <>
      <Composition
        id="NeckStroke-en"
        component={VideoComposition}
        durationInFrames={Math.max(60, en.durationInFrames || 1620)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ data: en }}
      />
      <Composition
        id="NeckStroke-es"
        component={VideoComposition}
        durationInFrames={Math.max(60, es.durationInFrames || 1620)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ data: es }}
      />
    </>
  );
};
