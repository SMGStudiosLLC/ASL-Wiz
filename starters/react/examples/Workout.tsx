// A whole screen in React: what to lift next, how heavy, how long to rest, and whether it is working.
// Shows a countdown as light, a stepper with units, Undo, a line chart, and one address per state:
//   ?state=ready  ?state=resting  ?state=finished  ?state=first
import { useEffect, useState } from 'react';
import { Button, Buttons, Chart, Empty, Instrument, List, Page, Readout, Row, SillBar, Stack, Status, Stepper, clock, toast, useCountdown } from './sill';

type Lift = { name: string; sets: number; reps: number; kg: number; rest: number };
const PLAN: Lift[] = [
  { name: 'Squat', sets: 3, reps: 5, kg: 75, rest: 180 },
  { name: 'Bench press', sets: 3, reps: 5, kg: 52.5, rest: 180 },
  { name: 'Barbell row', sets: 3, reps: 8, kg: 45, rest: 120 },
];
const PAST = [['Nov 2', 60], ['Nov 9', 62.5], ['Nov 16', 65], ['Nov 23', 67.5], ['Nov 30', 70], ['Dec 7', 70], ['Dec 14', 72.5]] as const;
const kilos = (n: number) => `${n.toLocaleString()} kg`;

export function Workout() {
  const state = new URLSearchParams(location.search).get('state') ?? 'ready';
  const [started, setStarted] = useState(state !== 'first');
  const [plan, setPlan] = useState(PLAN), all = plan.flatMap((lift, l) => Array.from({ length: lift.sets }, (_, s) => ({ lift, l, set: s + 1 })));
  const [done, setDone] = useState(state === 'finished' ? all.length : state === 'resting' ? 2 : 1);
  const [called, setCalled] = useState(false);
  const rest = useCountdown({ awake: true, onEnd: () => setCalled(true) });
  useEffect(() => { if (state === 'resting') rest.start(102); }, []);

  if (!started) return <Page>
    <Readout as="h1">Nothing logged yet. Start with <b>squats</b>, <b>3 sets of 5</b>.</Readout>
    <Empty object="dumbbell" title="Your lifts will show up here" action={<Button kind="solid" onClick={() => { setStarted(true); setDone(0); }}>Start first workout</Button>}>
      Begin with the empty bar and add weight when it feels easy.
    </Empty>
  </Page>;

  const now = all[done], squat = plan[0]!.kg, total = all.slice(0, done).reduce((sum, s) => sum + s.lift.kg * s.lift.reps, 0);
  const finishSet = () => {
    if (!now) return; const before = done; setDone(before + 1); setCalled(false);
    if (before + 1 < all.length) rest.start(now.lift.rest);
    toast(`${now.lift.name}, set ${now.set} saved`, { icon: 'check-circle', action: 'Undo', onAction: () => { setDone(before); rest.stop(); } });
  };

  return <>
    <Page>
      {!now ? <Instrument light="good" level={0.45}><Readout as="h1">Done for today. <b>{all.length} sets</b>, <b>{kilos(total)}</b> lifted.</Readout><div style={{ height: 56 }} /></Instrument>
        : <Instrument level={rest.running ? rest.share * 0.7 : 0.45} pulse={called ? 'notice' : 'rest'}>
          <Stack gap={6}>
            <Readout as="h1">{rest.running ? 'Next: ' : 'Now: '}<b>{now.lift.name}</b>, <b>{kilos(now.lift.kg)}</b> for <b>{now.lift.reps} reps</b></Readout>
            <Readout size="xl" role="timer" aria-label={rest.running ? `${clock(rest.left)} of rest left` : 'Ready to lift'}><b>{rest.running ? clock(rest.left) : 'Go'}</b></Readout>
            {rest.running ? <Buttons><Button onClick={() => rest.add(30)}>30 more seconds</Button></Buttons>
              : <Stepper label="Weight" value={now.lift.kg} step={2.5} min={20} format={kilos} onChange={kg => setPlan(p => p.map((x, i) => (i === now.l ? { ...x, kg } : x)))} />}
          </Stack>
        </Instrument>}

      <List title="Today">{plan.map((lift, l) => { const n = all.slice(0, done).filter(s => s.l === l).length;
        return <Row key={lift.name} title={lift.name} detail={`${lift.sets} sets of ${lift.reps} at ${kilos(lift.kg)}`} value={n === lift.sets ? <Status state="good">Done</Status> : `${n} of ${lift.sets}`} />; })}</List>

      <Stack>
        <Readout as="h2" size="s">Your squat is up <b>{kilos(squat - PAST[0][1])}</b> since <b>{PAST[0][0]}</b></Readout>
        <Chart type="line" label="Heaviest squat in each workout" labels={[...PAST.map(p => p[0]), 'Today']} values={[...PAST.map(p => p[1]), squat]} unit=" kg" height={170} />
      </Stack>
    </Page>
    {now && <SillBar action={rest.running ? <Button kind="solid" onClick={rest.stop}>Skip rest</Button> : <Button kind="solid" icon="check" onClick={finishSet}>Finish set</Button>} />}
  </>;
}
