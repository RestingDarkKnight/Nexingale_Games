import { fermi } from '@trading-arena/engine';
import { useState } from 'react';
import { Linking, Text } from 'react-native';

import { Button, Card, LinkButton, Row, text } from '@/components/ui/kit';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';

import { formatQty } from './format';
import { EMPTY_ENTRY, NumberEntry, entryValue, type Entry } from './number-entry';

const ERROR_TEXT: Record<string, string> = {
  E_RANGE: 'Enter a positive number between 10⁻⁶ and 10¹⁸.',
  E_ORDER: 'The low end is above the high end. Swap them or widen the range.',
  E_ALREADY_ANSWERED: 'This question is already answered.',
};

interface Props extends SessionOptions {
  config: fermi.FermiConfig;
  onExit: () => void;
  onPlayAgain: () => void;
}

export function FermiGame({ config, onExit, onPlayAgain, ...opts }: Props) {
  const { view, result, error, clock, send, clearError } = useEngineSession(
    fermi.fermi,
    config,
    opts,
  );
  const [x, setX] = useState<Entry>(EMPTY_ENTRY);
  const [lo, setLo] = useState<Entry>(EMPTY_ENTRY);
  const [hi, setHi] = useState<Entry>(EMPTY_ENTRY);
  const [hint, setHint] = useState<string | null>(null);

  if (result) {
    return (
      <>
        <Text style={text.h1} accessibilityRole="header">
          Session complete
        </Text>
        <Text style={text.big} testID="score">
          {result.points.toFixed(0)} / {result.maxPoints}
        </Text>
        {result.hitRate !== null && (
          <Text style={text.body} testID="calibration">
            Your intervals caught the truth {result.hits} of {view.total} times (
            {(result.hitRate * 100).toFixed(0)}%). An honest 80 % interval should catch it about 4
            times in 5.
            {result.hitRate < 0.6 ? ' You may be overconfident: try wider ranges.' : ''}
          </Text>
        )}
        <Card>
          {view.answers.map((a) => (
            <Text key={a.i} style={text.body}>
              Q{a.i + 1}:{' '}
              {a.timedOut
                ? 'time ran out'
                : a.x !== undefined
                  ? formatQty(a.x)
                  : `${formatQty(a.l ?? 0)} to ${formatQty(a.u ?? 0)}`}{' '}
              · {a.points.toFixed(1)} pts
            </Text>
          ))}
        </Card>
        <Button label="Play again" primary onPress={onPlayAgain} />
        <LinkButton label="Back" onPress={onExit} />
      </>
    );
  }

  const q = view.question;
  const secondsLeft =
    view.deadline === null ? null : Math.max(0, Math.ceil((view.deadline - clock) / 1000));
  const submit = () => {
    clearError();
    if (view.mode === 'point') {
      const v = entryValue(x);
      if (v === null) {
        setHint('Type a number first.');
        return;
      }
      setHint(null);
      send({ type: 'point', i: view.i, x: v });
      return;
    }
    const l = entryValue(lo);
    const u = entryValue(hi);
    if (l === null || u === null) {
      setHint('Fill in both ends of the range.');
      return;
    }
    setHint(null);
    send({ type: 'interval', i: view.i, l, u });
  };
  const a = view.answer;
  const rv = view.reveal;

  return (
    <>
      <Row>
        <Text style={text.strong}>
          Question {view.i + 1}/{view.total}
        </Text>
        <Text style={text.small}>Level {q.level}</Text>
        {secondsLeft !== null && <Text style={text.timer}>{secondsLeft}s</Text>}
      </Row>
      <Text style={text.prompt}>{q.text}</Text>
      <Text style={text.small}>Answer in {q.unit}.</Text>

      {view.phase === 'SHOWN' && (
        <>
          {view.mode === 'point' ? (
            <NumberEntry label="Your estimate" value={x} onChange={setX} onSubmit={submit} />
          ) : (
            <>
              <Text style={text.small}>
                Give a range you are 80 % sure contains the answer. Narrow ranges score more, but a
                miss costs a lot.
              </Text>
              <NumberEntry label="Low end" value={lo} onChange={setLo} />
              <NumberEntry label="High end" value={hi} onChange={setHi} onSubmit={submit} />
            </>
          )}
          {(hint ?? error) && (
            <Text style={[text.body, text.bad]}>
              {hint ?? (error ? (ERROR_TEXT[error.code] ?? error.message) : '')}
            </Text>
          )}
          <Button label="Submit" primary onPress={submit} />
        </>
      )}

      {view.phase === 'REVEALED' && a && rv && (
        <Card testID="reveal">
          <Text style={text.strong}>
            {a.timedOut
              ? 'Time ran out: 0 points.'
              : a.x !== undefined
                ? `You said ${formatQty(a.x)}.`
                : `You said ${formatQty(a.l ?? 0)} to ${formatQty(a.u ?? 0)}${a.hit ? ': caught it.' : ': missed.'}`}
          </Text>
          <Text style={text.body}>Answer: {rv.answer}</Text>
          {a.x !== undefined && a.error !== null && a.error > 0 && (
            <Text style={text.small}>
              Off by a factor of {formatQty(10 ** a.error)} ({a.error.toFixed(2)} orders of
              magnitude).
            </Text>
          )}
          <Text style={[text.strong, a.points >= 50 ? text.good : text.bad]}>
            {a.points.toFixed(1)} / 100
          </Text>
          <Text style={text.label}>One way to estimate it</Text>
          {rv.factors.map((f) => (
            <Text key={f} style={text.body}>
              • {f}
            </Text>
          ))}
          <Text style={text.label}>Source (retrieved {rv.retrieved})</Text>
          {rv.sources.map((s) =>
            s.url ? (
              <Text
                key={s.title}
                style={[text.small, { textDecorationLine: 'underline' }]}
                accessibilityRole="link"
                onPress={() => {
                  void Linking.openURL(s.url);
                }}
              >
                {s.title}
              </Text>
            ) : (
              <Text key={s.title} style={text.small}>
                {s.title}
              </Text>
            ),
          )}
          <Button
            label={view.i + 1 >= view.total ? 'See results' : 'Next question'}
            primary
            onPress={() => {
              setX(EMPTY_ENTRY);
              setLo(EMPTY_ENTRY);
              setHi(EMPTY_ENTRY);
              send({ type: 'next', i: view.i });
            }}
          />
        </Card>
      )}
      <LinkButton label="Quit" onPress={onExit} />
    </>
  );
}
