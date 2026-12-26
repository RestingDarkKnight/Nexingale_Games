import { balloon } from '@trading-arena/engine';
import { useState } from 'react';
import { Text } from 'react-native';

import { Button, Chip, LinkButton, Page, Row, text } from '@/components/ui/kit';

import { BalloonGame } from './balloon-game';

const LEVELS: balloon.BalloonLevel[] = [1, 2, 3];

export function BalloonScreen({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<balloon.BalloonLevel>(1);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);
  const config = balloon.defaultBalloonConfig(level);

  if (playing) {
    return (
      <Page>
        <BalloonGame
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
        Balloon Pop
      </Text>
      <Text style={text.body}>
        Each pump adds 10 points to the balloon. Bank to keep them, or pump again and risk losing
        the lot. 20 balloons. When is one more pump worth it?
      </Text>
      <Text style={text.label}>Level</Text>
      <Row>
        {LEVELS.map((l) => (
          <Chip
            key={l}
            label={`${l} · ${balloon.LEVELS[l].name}`}
            selected={level === l}
            onPress={() => {
              setLevel(l);
            }}
          />
        ))}
      </Row>
      <Text style={text.small}>{balloon.LEVELS[level].rule}</Text>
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
