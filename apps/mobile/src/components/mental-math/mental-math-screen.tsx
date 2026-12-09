import { mentalMath } from '@trading-arena/engine';
import { useState } from 'react';
import { Text } from 'react-native';

import { Button, Chip, LinkButton, Page, Row, text } from '@/components/ui/kit';

import { MentalMathGame } from './mental-math-game';

type Mode = mentalMath.MentalMathMode;
const MODES: { mode: Mode; label: string; blurb: string }[] = [
  {
    mode: 'warmup',
    label: 'Warm-up · 60 s',
    blurb: 'Easy and medium questions, auto-advance. Unrated.',
  },
  {
    mode: 'sprint',
    label: 'Sprint · 120 s',
    blurb: 'One level, auto-advance. Harder questions score more.',
  },
  {
    mode: 'test',
    label: 'Test sim · 80 in 8',
    blurb: '80 questions or 8 minutes. Submit each; wrong costs ½.',
  },
];
const LEVELS: { level: mentalMath.MathLevel; label: string }[] = [
  { level: 1, label: 'Easy' },
  { level: 2, label: 'Standard' },
  { level: 3, label: 'Hard' },
  { level: 4, label: 'Expert' },
];

export function MentalMathScreen({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<Mode>('warmup');
  const [level, setLevel] = useState<mentalMath.MathLevel>(2);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);
  const config = mentalMath.defaultMentalMathConfig(mode, level);

  if (playing) {
    return (
      <Page>
        <MentalMathGame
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
        Mental Math Blitz
      </Text>
      <Text style={text.body}>
        Fast, exact arithmetic, percentages and fractions, like trading-firm number tests.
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
      {mode === 'sprint' && (
        <>
          <Text style={text.label}>Level</Text>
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
        </>
      )}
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
