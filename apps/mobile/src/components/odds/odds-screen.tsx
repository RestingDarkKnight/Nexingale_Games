import { odds } from '@trading-arena/engine';
import { useState } from 'react';
import { Text } from 'react-native';

import { Button, Chip, LinkButton, Page, Row, text } from '@/components/ui/kit';

import { OddsGame } from './odds-game';

const LEVELS: { level: odds.OddsLevel; label: string; blurb: string }[] = [
  { level: 1, label: '1 · Given', blurb: 'The probability and the odds are both shown.' },
  {
    level: 2,
    label: '2 · Puzzle',
    blurb: 'Work out the probability yourself (dice, cards, urns).',
  },
  { level: 3, label: '3 · Pick one', blurb: 'Three outcomes, each with odds. Back at most one.' },
  { level: 4, label: '4 · Estimate', blurb: 'The probability is hidden; you see past results.' },
];

export function OddsScreen({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<odds.OddsLevel>(1);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);
  const config = odds.defaultOddsConfig(level);

  if (playing) {
    return (
      <Page>
        <OddsGame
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
        Beat the Odds
      </Text>
      <Text style={text.body}>
        Each round offers odds on an event. Choose what share of your 1,000-point bankroll to stake,
        or pass. Spot the edge, size it well, and do not over-stake. 15 rounds.
      </Text>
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
      <Text style={text.small}>{LEVELS.find((l) => l.level === level)?.blurb}</Text>
      <Button
        label="Start"
        primary
        onPress={() => {
          setRound((r) => r + 1);
          setPlaying(true);
        }}
      />
      <LinkButton label="Back" onPress={onBack} />
      <Text style={text.small}>
        Points only. They reset every session and can never be bought or cashed out.
      </Text>
    </Page>
  );
}
