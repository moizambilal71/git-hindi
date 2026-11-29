import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import config from '../data/config.json';

export const Root: React.FC = () => (
  <Composition id="Main" component={Main} width={1920} height={1080} fps={config.fps} durationInFrames={Math.ceil(config.durationSec * config.fps)} />
);
