import { useState } from 'react'; import { createRoot } from 'react-dom/client';
import { Avatar, Badge, Button, ButtonLink, Buttons, Checkbox, Chip, Dialog, Disclosure, Empty, Field, Icon, IconButton, Instrument, List, Menu, MenuItem, Notice, Object3D, ObjectsFrom, Page, Pane, Progress, Prompt, Radio, Readout, Ring, Row, Segments, Select, Sheet, SillBar, Slider, Stat, Status, Stepper, Steps, Strip, Switch, TextArea, Tiles, toast } from 'sill-ui';
function App() {
  const [seg, setSeg] = useState<'d'|'w'|'m'>('w'), [v, setV] = useState(64), [n, setN] = useState(2), [sheet, setSheet] = useState(false), [dlg, setDlg] = useState(false), [said, setSaid] = useState('');
  return <ObjectsFrom path="./objects"><Page>
    <h1 className="sill-title-1">React, every piece</h1>
    <Instrument light="sky" level={0.5} lean={0.2}><Object3D name="sun-cloud" size={96} glow /><Readout lines={[<><b>21°</b> now</>, <>in <b>Baku</b></>]} /></Instrument>
    <Pane light="iris" level={0.4} pulse="work"><Steps steps={[{ text: 'Read your notes', state: 'done', note: '2s' }, { text: 'Calling Lupa', state: 'now' }, { text: 'Send the address', state: 'next' }]} /></Pane>
    <Buttons><Button kind="solid" icon="plus" onClick={() => toast('Trip archived', { action: 'Undo' })} id="toast">New trip</Button><Button>Later</Button><IconButton icon="more" label="More" /><ButtonLink href="#x" kind="plain">Read more</ButtonLink><Button busy>Saving</Button></Buttons>
    <Menu trigger={p => <Button {...p} id="menu">Menu</Button>}><MenuItem icon="edit">Rename</MenuItem><MenuItem icon="trash" alert>Delete</MenuItem></Menu>
    <Segments label="Range" value={seg} onChange={setSeg} options={[{ value: 'd', label: 'Day' }, { value: 'w', label: 'Week' }, { value: 'm', label: 'Month' }]} />
    <Slider label="Brightness" value={v} onChange={e => setV(+e.target.value)} /><Stepper label="Guests" value={n} onChange={setN} min={1} max={4} />
    <div><Switch defaultChecked>Sleep mode</Switch><Checkbox defaultChecked>Bring a picnic</Checkbox><Radio name="a" defaultChecked>Coast</Radio><Radio name="a">Hills</Radio></div>
    <Field label="Trip name" optional hint="Only you can see this." icon="edit" /><Field label="Email" error="Add the part after the dot, like .com" defaultValue="ana@post" /><TextArea label="Notes" /><Select label="Remind me"><option>10 minutes before</option></Select>
    <Prompt onSend={setSaid} onAttach={() => {}} /><output id="said">{said}</output>
    <List title="Your things" note="Nothing is shared until you connect it."><Row object="book" title="Reading list" value="4 added" href="#r" /><Row icon="mail" title="Email" value="Connect" action onClick={() => setSheet(true)} /><Row object="moon" title="Sleep" label trailing={<Switch defaultChecked />} /><Disclosure title="Can I use it offline?" icon="wifi">Yes, for a week.</Disclosure></List>
    <Notice state="caution" title="Your card expires in March" actions={<Button size="s">Update card</Button>}>Add a new one so your trips keep going.</Notice>
    <Buttons><Status state="good">Backed up</Status><Status state="alert" boxed>Offline</Status><Badge>3</Badge><Avatar name="Ana Ruiz" light="rose" /><Chip pressed>Walking</Chip></Buttons>
    <Progress value={0.7} label="Upload" note="18 of 25" /><Tiles min={140}><Ring value={0.68} label="68 percent">68%</Ring><Stat label="Wind" value="34" note="km/h" /></Tiles>
    <Strip>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(h => <div className="sill-moment" key={h}><small>{h} PM</small><Icon name="wind" />{20 - h}°</div>)}</Strip>
    <Empty object="package" title="Nothing on the way" action={<Button id="dlg" onClick={() => setDlg(true)}>Delete all</Button>}>Orders show up here.</Empty>
    <Sheet open={sheet} onClose={() => setSheet(false)} title="Connect email"><p>Sheet body</p></Sheet>
    <Dialog open={dlg} onClose={() => setDlg(false)} title="Delete everything?" object="folder" must actions={<><Button kind="alert" confirm onClick={() => setDlg(false)}>Delete all</Button><Button onClick={() => setDlg(false)} autoFocus>Keep it</Button></>}>This cannot be undone.</Dialog>
  </Page><SillBar places={[{ href: '#a', label: 'Home', icon: 'home', current: true }, { href: '#b', label: 'Trips', icon: 'compass' }]} /></ObjectsFrom>;
}
createRoot(document.getElementById('root')!).render(<App />);
