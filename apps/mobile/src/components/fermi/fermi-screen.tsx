import { fermi } from '@trading-arena/engine';
import { useState } from 'react';
import { Text } from 'react-native';

import { Button, Chip, LinkButton, Page, Row, text } from '@/components/ui/kit';

import { FermiGame } from './fermi-game';

type Level = fermi.FermiLevel | 0;

const MODES: { mode: fermi.FermiMode; label: string; blurb: string }[] = [
  {
    mode: 'point',
    label: 'Point',
    blurb: 'One number per question, 90 s each. Within a factor of 2 still scores 80.',
  },
  {
    mode: 'interval',
    label: 'Range (80 %)',
    blurb: 'A low and a high end you are 80 % sure of, 120 s each. Tests your calibration.',
  },
];

const LEVELS: { level: Level; label: string }[] = [
  { level: 0, label: 'Mixed' },
  { level: 1, label: '1 · Everyday' },
  { level: 2, label: '2 · India' },
  { level: 3, label: '3 · Science' },
  { level: 4, label: '4 · Markets' },
];

export function FermiScreen({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<fermi.FermiMode>('point');
  const [level, setLevel] = useState<Level>(0);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);
  const config = fermi.defaultFermiConfig(mode, level);

  if (playing) {
    return (
      <Page>
        <FermiGame
          key={round}
          config={config}
          onExit={() => {
            setPlaying(false);
          }}
          onPlayAgain={() => {
            setRound((r) => r + 1);
          }}
        />
      </Page>
    );
  }
  return (
    <Page>
      <Text style={text.h1} accessibilityRole="header">
        Fermi Estimation
      </Text>
      <Text style={text.body}>
        Estimate quantities nobody knows offhand by breaking them into factors. Scoring works in
        orders of magnitude, so being off by 2× either way costs the same. Every answer is real and
        sourced.
      </Text>
      <Text style={text.label}>Mode</Text>
      <Row>
        {MODES.map((m) => (
          <Chip
            key={m.mode}
            label={m.label}
            selected={mode === m.mode}
            onPress={() => {
              setMode(m.mode);
            }}
          />
        ))}
      </Row>
      <Text style={text.small}>{MODES.find((m) => m.mode === mode)?.blurb}</Text>
      <Text style={text.label}>Questions</Text>
      <Row>
        {LEVELS.map((l) => (
          <Chip
            key={l.level}
            label={l.label}
            selected={level === l.level}
            onPress={() => {
              setLevel(l.level);
            }}
          />
        ))}
      </Row>
      <Text style={text.small}>{config.questions} questions per session.</Text>
      <Button
        label="Start"
        primary
        onPress={() => {
          setRound((r) => r + 1);
          setPlaying(true);
        }}
      />
      <LinkButton label="Back" onPress={onBack} />
    </Page>
  );
}
