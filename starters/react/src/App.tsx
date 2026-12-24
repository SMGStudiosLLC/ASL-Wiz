import { useEffect, useState } from 'react';
import { Button, Buttons, List, Page, Pane, Readout, Row, SillBar, Stack } from './sill';
import type { LightName } from './sill';

const lights: LightName[] = ['ember', 'tide', 'iris', 'leaf', 'sky', 'rose'];

export function App() {
  const [n, setN] = useState(0);
  useEffect(() => { document.body.dataset.light = lights[n % lights.length]; }, [n]);   // the whole screen shares one light
  return <>
    <Page>
      <Readout as="h1">This is <b>your first screen</b>. Say <b>one thing</b> here, as a sentence.</Readout>
      <Pane level={0.3 + 0.1 * (n % 5)}>
        <Stack>
          <h2 className="sill-title-3">The next thing to do goes here</h2>
          <p className="sill-soft">The light says how much, how soon, or how far along. Set it to something real.</p>
          <Buttons><Button kind="solid" onClick={() => setN(n + 1)}>Try another light</Button></Buttons>
        </Stack>
      </Pane>
      <List title="Everything else">
        <Row object="book" href="#" title="Something people keep" value="3 new" />
        <Row object="bell" href="#" title="Something to remember" detail="Next one at 5:30" />
      </List>
    </Page>
    <SillBar places={[{ label: 'Today', icon: 'home', href: '#', current: true }, { label: 'Find', icon: 'search', href: '#' }, { label: 'You', icon: 'user', href: '#' }]} />
  </>;
}
