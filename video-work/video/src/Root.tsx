import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import transcript from '../public/transcript.json';
export const FPS = 30;
export const Root: React.FC = () => (
  <Composition id="Reminder" component={Video} width={1080} height={1920} fps={FPS}
    durationInFrames={Math.ceil(transcript.duration * FPS)} />
);
