import React from 'react';
import {Composition} from 'remotion';
import {Main, MainV} from './Main';
import config from '../data/config.json';

const D = Math.ceil(config.durationSec * config.fps);
export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} width={1920} height={1080} fps={config.fps} durationInFrames={D} />
    <Composition id="Vertical" component={MainV} width={1080} height={1920} fps={config.fps} durationInFrames={D} />
  </>
);
