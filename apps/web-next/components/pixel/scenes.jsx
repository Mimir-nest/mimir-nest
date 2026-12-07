// One pixel-art scene per page and per design problem. Same palette and grid as ./index, different worlds.
// Pages draw on 320×90, problem strips on 320×40, auth backdrops on 320×150 (only the middle ~150 units are sure to show).
import { Sprite, SPRITES, PALETTE as P, Scene } from "./index";

const INK = P.K;

// ── primitives ──────────────────────────────────────────────
const R = (x, y, w, h, c, extra) => <rect x={x} y={y} width={w} height={h} fill={c} {...extra} />;
/** ink-outlined box */
const Box = ({ x, y, w, h, c }) => <g>{R(x, y, w, h, INK)}{R(x + 1, y + 1, w - 2, h - 2, c)}</g>;
/** n copies, i → element */
const Each = ({ n, f }) => <g>{Array.from({ length: n }, (_, i) => <g key={i}>{f(i)}</g>)}</g>;
const S = ({ n, x, y, s = 1, pal }) => <Sprite x={x} y={y} s={s} pal={pal} rows={SPRITES[n] ?? ART[n]} />;
const Back = ({ sky, low, floor, edge, g, h = 90 }) => (
  <g>{R(0, 0, 320, h, sky)}{low && R(0, g - Math.round(g * 0.35), 320, h, low)}{R(0, g, 320, h - g, floor)}{edge && R(0, g, 320, 2, edge)}</g>
);
/** stepped mountain or roof, apex at (x, y) */
const Peak = ({ x, y, h, c, slope = 2 }) => <Each n={Math.ceil(h / 2)} f={(i) => R(x - (i + 1) * slope, y + i * 2, (i + 1) * slope * 2, 2, c)} />;
const Stars = ({ n, h, c = "#FFFFFF" }) => <Each n={n} f={(i) => R((i * 67 + 13) % 316, (i * 29 + 5) % h, 1, 1, c, i % 3 ? null : { className: "px-blink" })} />;
const Flowers = ({ y, n = 40 }) => <Each n={n} f={(i) => { const x = (i * 83 + 9) % 314, fy = y + ((i * 7) % 8), c = ["#FFFFFF", P.y, P.R][i % 3]; return <g>{R(x, fy - 1, 1, 3, c)}{R(x - 1, fy, 3, 1, c)}</g>; }} />;
const Cloud = ({ x, y, slow }) => <g className={slow ? "px-drift-slow" : "px-drift"}><S n="cloud" x={x} y={y} /></g>;
/** a dot that travels (dx, dy) and repeats */
const Packet = ({ x, y, dx = 0, dy = 0, c = P.y, t = 3, delay = 0, s = 2 }) => (
  <rect x={x} y={y} width={s} height={s} fill={c} className="px-move" style={{ "--dx": `${dx}px`, "--dy": `${dy}px`, animationDuration: `${t}s`, animationDelay: `-${delay}s` }} />
);
const Blink = ({ x, y, c = P.G, s = 2 }) => R(x, y, s, s, c, { className: "px-blink" });
const Rack = ({ x, y, h = 24, w = 14 }) => <g><Box x={x} y={y} w={w} h={h} c="#4A5160" /><Each n={Math.floor((h - 2) / 5)} f={(i) => <g>{R(x + 2, y + 3 + i * 5, w - 7, 1, P.s)}<Blink x={x + w - 4} y={y + 2 + i * 5} c={[P.G, P.A, P.B][(i + x) % 3]} /></g>} /></g>;
const Db = ({ x, y, w = 16, h = 18, c = P.p }) => <g><Box x={x} y={y + 2} w={w} h={h - 2} c={c} /><Box x={x + 1} y={y} w={w - 2} h={5} c="#FFFFFF" />{R(x + 1, y + 9, w - 2, 1, INK)}{R(x + 1, y + 14, w - 2, 1, INK)}</g>;
const Screen = ({ x, y, w, h, c = P.D, children }) => <g><Box x={x} y={y} w={w} h={h} c={c} />{children}</g>;
/** lines of "code" or text */
const Lines = ({ x, y, n, w, c = "#FFFFFF", gap = 3 }) => <Each n={n} f={(i) => R(x + (i % 3 === 2 ? 3 : 0), y + i * gap, Math.max(3, w - ((i * 7) % Math.max(4, w - 3))), 1, c)} />;
const Person = ({ x, y, shirt = P.B, hair = P.t, s = 1 }) => <S n="person" x={x} y={y} s={s} pal={{ T: shirt, H: hair }} />;
const Owl = ({ x, y, s = 1 }) => <g className="px-bob"><S n="owl" x={x} y={y} s={s} /></g>;
const Tree = ({ x, y, c = P.g, l = P.G }) => <g>{R(x + 5, y + 10, 3, 8, P.t)}<Box x={x} y={y + 2} w={13} h={10} c={c} /><Box x={x + 3} y={y - 2} w={8} h={6} c={c} />{R(x + 3, y + 4, 2, 2, l)}{R(x + 8, y + 7, 2, 2, l)}</g>;
/** isometric block, (x, y) = top corner, s = half width, h = wall height */
const Iso = ({ x, y, s, h, c: [top, left, right] }) => (
  <g stroke={INK} strokeWidth="0.75">
    <polygon points={`${x},${y} ${x + s},${y + s / 2} ${x},${y + s} ${x - s},${y + s / 2}`} fill={top} />
    <polygon points={`${x - s},${y + s / 2} ${x},${y + s} ${x},${y + s + h} ${x - s},${y + s / 2 + h}`} fill={left} />
    <polygon points={`${x + s},${y + s / 2} ${x},${y + s} ${x},${y + s + h} ${x + s},${y + s / 2 + h}`} fill={right} />
  </g>
);

const ART = {
  person: ["..HHHH..", ".HHHHHH.", ".HkkkkH.", ".kKkkKk.", "..kkkk..", ".TTTTTT.", "TTTTTTTT", "kTTTTTTk", ".TTTTTT.", ".KK..KK.", ".KK..KK."],
  lock: ["..SSSS..", ".S....S.", ".S....S.", "AAAAAAAA", "AyyyyyyA", "AyyKKyyA", "AyyKKyyA", "AyyyyyyA", "AAAAAAAA"],
  question: [".KKKK.", "K....K", ".....K", "...KK.", "..K...", "......", "..K..."],
  magnifier: [".KKKK...", "KbbbbK..", "KbWbbK..", "KbbbbK..", "KbbbbK..", ".KKKKK..", ".....KK.", "......KK"],
  bell: ["....K....", "...AAA...", "..AyyyA..", "..AyyyA..", ".AyyyyyA.", ".AyyyyyA.", "AAAAAAAAA", "....K...."],
  car: ["...KKKKKK...", "..KbbKbbbK..", ".KKKKKKKKKK.", "KyyyyyyyyyyK", "KyyyyyyyyyyK", "KKKKKKKKKKKK", ".KK......KK."],
  pin: [".rrr.", "rrWrr", "rWWWr", "rrWrr", ".rrr.", "..r..", "..r.."],
  bird: ["...BB...", "..BBKB..", "..BBBBAA", "B.BBBB..", "BBBBBB..", ".BBBBB..", "..A.A..."],
  spider: ["K..KK..K", ".K.KK.K.", "..KKKK..", "KKrKKrKK", "..KKKK..", ".K.KK.K.", "K......K"],
  gear: ["..S.SS.S..", "..SSSSSS..", "SSSssssSSS", ".SssKKssS.", "SSsK..KsSS", "SSsK..KsSS", ".SssKKssS.", "SSSssssSSS", "..SSSSSS..", "..S.SS.S.."],
  key: [".AAA.......", "A...AAAAAAA", "A...A...A.A", ".AAA......."],
  egg: ["...CCCC...", "..CCCCCC..", ".CCWCCCCC.", ".CWCCCCCC.", "CCCCKCCCCC", "CCCKCKCCKC", "CCKCCCKKCC", "CCCCCCCCCC", ".CCCCCCCC.", "..CCCCCC.."],
};

// ── page scenes, 320×90, ground at 72 ───────────────────────
const G = 72;
const PAGES = {
  about: ["The MimirNest owl's treehouse, with a ladder, lanterns and a stack of books", () => <g>
    <Back sky="#00C7E8" low="#52D3F0" floor={P.L} edge={P.g} g={G} /><Cloud x={20} y={8} /><Cloud x={190} y={16} slow /><S n="sun" x={278} y={8} />
    <Peak x={60} y={48} h={24} c="#7FD08A" slope={4} /><Peak x={262} y={52} h={20} c="#7FD08A" slope={5} />
    {R(150, 36, 20, 36, P.t)}{R(154, 36, 3, 36, P.m)}
    <Box x={108} y={14} w={104} h={28} c={P.g} /><Box x={122} y={6} w={76} h={12} c={P.g} /><Each n={14} f={(i) => R(114 + ((i * 29) % 90), 12 + ((i * 11) % 24), 3, 2, P.G)} />
    <Box x={138} y={30} w={46} h={24} c={P.m} /><Peak x={161} y={18} h={13} c={P.O} slope={4} /><Box x={144} y={36} w={10} h={10} c={P.y} /><Owl x={165} y={40} />{R(136, 54, 50, 3, INK)}
    <Each n={4} f={(i) => R(176, 58 + i * 4, 10, 1, INK)} />{R(176, 56, 1, 17, INK)}{R(185, 56, 1, 17, INK)}
    <Blink x={133} y={46} c={P.y} s={3} /><Blink x={190} y={46} c={P.y} s={3} />
    <S n="books" x={82} y={63} /><S n="laptop" x={214} y={62} /><Tree x={20} y={55} /><Tree x={290} y={55} /><Flowers y={78} />
  </g>],
  contact: ["A pixel post office: a mailbox, a postbird and envelopes on their way", () => <g>
    <Back sky="#FFD9A8" low="#FFC48A" floor="#8F98A3" edge={INK} g={G} />{R(0, 81, 320, 2, "#FFFFFF", { opacity: 0.5 })}
    <Cloud x={40} y={10} slow />
    <Box x={106} y={30} w={94} h={42} c="#FFF6DC" /><Peak x={153} y={10} h={21} c={P.r} slope={5} /><Box x={140} y={47} w={26} h={25} c={P.D} />{R(152, 48, 2, 23, INK)}
    <S n="envelope" x={141} y={26} s={2} />
    <Box x={113} y={44} w={18} h={14} c={P.b} /><Box x={175} y={44} w={18} h={14} c={P.b} /><Owl x={179} y={45} />
    <Box x={64} y={48} w={20} h={18} c={P.r} />{R(68, 53, 12, 2, INK)}{R(72, 66, 4, 6, INK)}{R(84, 46, 2, 8, INK)}{R(86, 46, 6, 4, P.y)}
    <Each n={4} f={(i) => <g className="px-bob" style={{ animationDelay: `-${i * 0.3}s` }}><S n="envelope" x={[16, 40, 232, 270][i]} y={[30, 18, 22, 38][i]} /></g>} />
    <S n="bird" x={236} y={65} s={1} /><Tree x={292} y={54} /><S n="gift" x={214} y={64} />
    <Packet x={92} y={54} dx={46} dy={-14} c="#FFFFFF" /><Packet x={200} y={40} dx={60} dy={-20} c="#FFFFFF" delay={1.2} />
  </g>],
  contributing: ["A community garden where contributors water seedlings that grow like git branches", () => <g>
    <Back sky="#B8EBFF" low="#D5F3FF" floor="#9A6B43" edge={P.g} g={G} /><S n="sun" x={20} y={8} /><Cloud x={90} y={8} slow />
    {R(158, 24, 5, 48, P.t)}
    {[[130, 40], [184, 32], [138, 20]].map(([x, y], i) => <g key={i}>{R(Math.min(x + 6, 160), y + 8, Math.abs(160 - x - 6), 3, P.t)}<Box x={x} y={y} w={13} h={13} c={[P.p, P.B, P.A][i]} />{R(x + 4, y + 4, 5, 5, "#FFFFFF")}</g>)}
    <Box x={153} y={12} w={15} h={15} c={P.G} />{R(158, 17, 5, 5, "#FFFFFF")}
    <Person x={104} y={61} shirt={P.O} /><Person x={196} y={61} shirt={P.P} hair={INK} />
    <Box x={114} y={64} w={9} h={6} c={P.s} />{R(122, 63, 6, 2, P.s)}<Packet x={129} y={64} dx={3} dy={8} c={P.B} t={1} />
    <Each n={9} f={(i) => { const x = [12, 36, 60, 82, 222, 244, 266, 288, 306][i], h = 5 + ((i * 5) % 9); return <g>{R(x + 2, G - h, 1, h, P.g)}{R(x, G - h, 2, 2, P.G)}{R(x + 3, G - h + 2, 2, 2, P.G)}{i % 2 ? null : R(x + 1, G - h - 3, 3, 3, P.R)}</g>; }} />
    <Owl x={156} y={1} /><Each n={40} f={(i) => R((i * 41) % 318, 77 + ((i * 3) % 11), 2, 1, P.t)} />
  </g>],
  faq: ["A crossroads signpost under question marks, with the owl pointing the way", () => <g>
    <Back sky="#CDBDFB" low="#E0D6FF" floor="#8BE34A" edge={P.g} g={G} />
    <Peak x={40} y={40} h={32} c="#A78BFA" slope={3} /><Peak x={280} y={34} h={38} c="#A78BFA" slope={3} />
    {R(134, G + 2, 52, 16, "#E8CFA0")}{R(0, 78, 320, 7, "#E8CFA0")}
    {R(158, 20, 4, 54, P.t)}
    {[[162, 24, 1, P.y], [110, 36, -1, P.O], [162, 48, 1, P.B]].map(([x, y, d, c], i) => <g key={i}><Box x={x} y={y} w={48} h={9} c={c} /><Lines x={x + 6} y={y + 4} n={1} w={34} c={INK} />{R(d > 0 ? x + 48 : x - 4, y + 2, 4, 5, c)}</g>)}
    <Owl x={155} y={9} />
    <Each n={6} f={(i) => <g className="px-bob" style={{ animationDelay: `-${i * 0.2}s` }}><S n="question" x={[24, 70, 90, 222, 250, 292][i]} y={[18, 8, 44, 10, 36, 16][i]} s={i % 2 ? 1 : 2} /></g>} />
    <Person x={72} y={62} shirt={P.P} /><Person x={236} y={62} shirt={P.D} hair={INK} /><Tree x={12} y={55} /><Tree x={296} y={55} />
  </g>],
  license: ["An open-source hall of records with balance scales and a sealed scroll", () => <g>
    <Back sky="#F6E7C1" floor="#B98A5A" edge={INK} g={G} />
    <Each n={6} f={(i) => <g><Box x={14 + i * 56 + (i > 2 ? 4 : 0)} y={10} w={12} h={62} c="#FFF6DC" />{R(11 + i * 56 + (i > 2 ? 4 : 0), 8, 18, 4, P.m)}</g>} />
    {R(0, 4, 320, 4, P.m)}
    {R(159, 24, 3, 44, INK)}<Box x={146} y={66} w={29} h={6} c={P.A} />{R(124, 26, 73, 3, INK)}
    {[124, 192].map((x, i) => <g key={x}>{R(x + 2, 29, 1, 14, INK)}{R(x - 8, 43, 21, 1, INK)}<Box x={x - 9} y={43} w={23} h={5} c={P.A} /><S n={i ? "doc" : "shield"} x={x - 2} y={34} /></g>)}
    <Owl x={155} y={12} />
    <Box x={78} y={46} w={26} h={22} c="#FFFFFF" /><Lines x={82} y={50} n={5} w={18} c={P.S} />{R(94, 62, 7, 7, P.r)}{R(76, 43, 30, 4, P.m)}{R(76, 68, 30, 4, P.m)}
    <S n="books" x={226} y={63} /><S n="books" x={230} y={54} /><S n="key" x={42} y={64} /><Blink x={46} y={28} c={P.y} s={3} /><Blink x={272} y={28} c={P.y} s={3} />
    <Each n={11} f={(i) => R(i * 32, 80, 16, 10, P.t, { opacity: 0.35 })} />
  </g>],
  privacy: ["A night-time vault: a heavy round door, a padlock and patrolling lights", () => <g>
    <Back sky="#232A45" low="#2D3558" floor="#4A5160" edge={INK} g={G} /><Stars n={36} h={30} />
    <Each n={20} f={(i) => R(i * 16, 30 + (i % 2) * 6, 15, 1, "#46507C")} />
    <Box x={122} y={14} w={76} h={58} c={P.S} /><Box x={132} y={20} w={56} h={46} c={P.s} /><Box x={142} y={26} w={36} h={34} c={P.S} />
    <S n="gear" x={150} y={33} s={2} />{R(188, 30, 5, 6, INK)}{R(188, 50, 5, 6, INK)}
    <Each n={8} f={(i) => R(125 + (i % 4) * 22, i < 4 ? 16 : 68, 2, 2, "#FFFFFF")} />
    <S n="lock" x={80} y={54} s={2} /><S n="shield" x={218} y={54} s={2} />
    {[36, 276].map((x, i) => <g key={x}><Box x={x} y={40} w={12} h={32} c="#6B7390" /><Blink x={x + 4} y={43} c={i ? P.r : P.G} s={4} /></g>)}
    <Packet x={48} y={58} dx={30} c={P.r} t={2} s={1} /><Packet x={246} y={58} dx={30} c={P.r} t={2} delay={1} s={1} />
    <Owl x={155} y={2} /><Each n={10} f={(i) => R(i * 34, 80, 18, 2, "#6B7390")} />
  </g>],
  security: ["A castle wall with watchtowers and a shield gate holding off bugs", () => <g>
    <Back sky="#FF9E7A" low="#FFB98F" floor="#3FAE4A" edge={INK} g={G} /><S n="sun" x={252} y={22} /><Cloud x={30} y={8} slow />
    <Box x={78} y={38} w={164} h={34} c={P.s} /><Each n={14} f={(i) => <Box x={80 + i * 12} y={32} w={7} h={7} c={P.s} />} />
    <Each n={30} f={(i) => R(82 + ((i % 10) * 16) + (Math.floor(i / 10) % 2) * 8, 46 + Math.floor(i / 10) * 9, 7, 1, P.S)} />
    {[68, 232].map((x) => <g key={x}><Box x={x} y={22} w={22} h={50} c={P.S} /><Peak x={x + 11} y={8} h={15} c={P.D} slope={2} /><Box x={x + 8} y={32} w={6} h={10} c={P.y} /><S n="flag" x={x + 11} y={0} /></g>)}
    <Box x={142} y={44} w={36} h={28} c={P.t} /><S n="shield" x={151} y={46} s={2} /><Owl x={155} y={20} />
    <g className="px-bob"><S n="bug" x={30} y={63} /></g><g className="px-bob" style={{ animationDelay: "-.6s" }}><S n="bug" x={48} y={66} /></g><g className="px-bob"><S n="bug" x={286} y={64} /></g>
    <Packet x={90} y={40} dx={-46} dy={26} c={P.y} t={1.8} /><Packet x={230} y={40} dx={56} dy={26} c={P.y} t={1.8} delay={0.9} /><Flowers y={78} n={24} />
  </g>],
  courses: ["A lecture hall: a big chalkboard, shelves of books and students at their desks", () => <g>
    <Back sky="#5B4A8A" floor="#B98A5A" edge={INK} g={G} />
    {[8, 262].map((x) => <g key={x}><Box x={x} y={8} w={50} h={64} c={P.t} /><Each n={32} f={(i) => R(x + 4 + (i % 8) * 6, 12 + Math.floor(i / 8) * 15 + (i % 3), 4, 12 - (i % 3), [P.B, P.A, P.G, P.R, P.p][(i * 3) % 5])} />{[24, 39, 54].map((y) => <g key={y}>{R(x + 1, y, 48, 2, INK)}</g>)}</g>)}
    <Box x={90} y={8} w={140} h={44} c={P.m} /><Box x={94} y={12} w={132} h={36} c="#2F6B4F" />
    <Lines x={102} y={18} n={6} w={46} gap={5} /><Peak x={190} y={19} h={9} c={P.y} slope={2} />{R(189, 28, 2, 8, "#FFFFFF")}{R(176, 36, 28, 2, "#FFFFFF")}<S n="cap" x={206} y={36} />
    <Person x={68} y={50} shirt={P.P} s={2} /><S n="cap" x={70} y={44} />
    {[100, 148, 196].map((x, i) => <g key={x}><Person x={x + 8} y={56} shirt={[P.B, P.O, P.g][i]} hair={[INK, P.t, P.A][i]} /><Box x={x} y={64} w={24} h={5} c={P.m} />{R(x + 3, 69, 2, 8, INK)}{R(x + 19, 69, 2, 8, INK)}<Box x={x + 14} y={61} w={7} h={4} c="#FFFFFF" /></g>)}
    <Owl x={242} y={60} /><Each n={10} f={(i) => R(i * 34, 80, 20, 1, P.t)} />
  </g>],
  guide: ["A drafting table with a system blueprint, rulers, a lamp and rolled plans", () => <g>
    <Back sky="#E9F1F6" floor="#8A5A35" edge={INK} g={G} />
    <Each n={20} f={(i) => R(i * 16, 0, 1, G, "#CFE0EA")} /><Each n={5} f={(i) => R(0, i * 16, 320, 1, "#CFE0EA")} />
    <Box x={78} y={8} w={164} h={60} c={P.D} /><Each n={16} f={(i) => R(86 + i * 10, 9, 1, 58, "#FFFFFF", { opacity: 0.15 })} />
    {[[90, 30], [134, 16], [134, 46], [182, 30], [212, 46]].map(([x, y], i) => <g key={i}>{R(x, y, 20, 14, "#FFFFFF")}{R(x + 1, y + 1, 18, 12, P.D)}<Lines x={x + 4} y={y + 4} n={3} w={12} c={P.b} /></g>)}
    {[[110, 36, 14, 1], [124, 22, 1, 32], [124, 22, 10, 1], [124, 53, 10, 1], [154, 22, 18, 1], [154, 53, 18, 1], [172, 22, 1, 32], [172, 37, 10, 1], [202, 37, 20, 1], [222, 37, 1, 9]].map(([x, y, w, h], i) => <g key={i}>{R(x, y, w, h, P.b)}</g>)}
    <Packet x={110} y={35} dx={13} t={1.5} /><Packet x={202} y={36} dx={20} t={1.5} delay={0.7} />
    {R(42, 36, 3, 36, INK)}{R(42, 36, 20, 3, INK)}<Box x={56} y={38} w={14} h={8} c={P.y} />{R(60, 46, 6, 22, P.y, { opacity: 0.35 })}<Box x={34} y={68} w={20} h={4} c={INK} />
    <Each n={3} f={(i) => <g><Box x={262 + i * 4} y={52 + i * 7} w={38} h={7} c="#FFFFFF" />{R(264 + i * 4, 54 + i * 7, 3, 3, P.B)}</g>} />
    <Box x={92} y={73} w={90} h={6} c={P.y} /><Each n={21} f={(i) => R(96 + i * 4, 74, 1, i % 5 ? 2 : 3, INK)} /><Owl x={250} y={60} />
  </g>],
  systemDesign: ["An isometric miniature architecture: clients, load balancer, servers and databases joined by live traffic", () => <g>
    <Back sky="#101B33" floor="#18284A" g={38} />
    <Stars n={30} h={34} /><g stroke="#2B4478" strokeWidth="0.5">{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${-200 + i * 32} 38 l104 52 M${-200 + i * 32 + 104} 38 l-104 52`} />)}</g>
    <path d="M46 58 H100 L120 48 H150 M150 48 L190 30 H214 M150 48 H214 M150 48 L190 70 H214 M230 30 L270 52 M230 70 L270 52" fill="none" stroke={P.B} strokeWidth="1.5" />
    <Iso x={30} y={46} s={15} h={7} c={["#FFFFFF", P.s, P.S]} /><S n="laptop" x={21} y={40} />
    <Iso x={116} y={34} s={18} h={14} c={[P.y, P.A, "#D68A16"]} /><S n="gear" x={111} y={35} />
    <Iso x={216} y={8} s={14} h={22} c={[P.b, P.B, P.D]} /><Iso x={216} y={36} s={14} h={14} c={[P.b, P.B, P.D]} /><Iso x={216} y={58} s={14} h={14} c={[P.b, P.B, P.D]} />
    <Blink x={208} y={28} s={2} /><Blink x={208} y={52} s={2} c={P.A} /><Blink x={208} y={74} s={2} />
    <Db x={264} y={44} w={20} h={24} /><Db x={290} y={54} w={16} h={20} c={P.g} /><Owl x={154} y={20} /><Iso x={159} y={31} s={11} h={5} c={[P.L, P.G, P.g]} />
    <Packet x={46} y={57} dx={54} c={P.G} t={2} /><Packet x={150} y={47} dx={62} c={P.y} t={2} delay={0.6} /><Packet x={150} y={47} dx={40} dy={-18} c={P.R} t={2} delay={1.2} /><Packet x={230} y={69} dx={40} dy={-18} c={P.G} t={2} delay={0.3} />
  </g>],
  dsa: ["An orchard where a binary tree bears numbered fruit beside a sorted row of bars", () => <g>
    <Back sky="#8EE0F5" low="#B4EAF7" floor={P.L} edge={P.g} g={G} /><Cloud x={30} y={6} /><S n="sun" x={290} y={6} />
    <path d="M160 70 V14 M160 14 L128 34 M160 14 L192 34 M128 34 L110 54 M128 34 L146 54 M192 34 L174 54 M192 34 L210 54" fill="none" stroke={P.t} strokeWidth="3" />
    {[[160, 14], [128, 34], [192, 34], [110, 54], [146, 54], [174, 54], [210, 54]].map(([x, y], i) => <g key={i}><Box x={x - 6} y={y - 6} w={13} h={13} c={[P.r, P.O, P.A, P.G, P.B, P.p, P.R][i]} />{R(x - 3, y - 3, 3, 3, "#FFFFFF")}</g>)}
    <Blink x={158} y={12} c="#FFFFFF" s={5} />
    <Each n={8} f={(i) => <Box x={18 + i * 9} y={G - 8 - i * 6} w={8} h={8 + i * 6} c={[P.b, P.B, P.D, P.p, P.P, P.O, P.r, P.A][i]} />} />
    <S n="laptop" x={238} y={62} /><Person x={262} y={61} shirt={P.P} /><S n="trophy" x={290} y={63} /><Owl x={222} y={60} /><Flowers y={78} />
  </g>],
  interview: ["An interview room: two people across a desk, speech bubbles, a whiteboard and a city window", () => <g>
    <Back sky="#F3D9E8" floor="#7C5CE6" edge={INK} g={G} />
    <Screen x={14} y={10} w={62} h={40} c="#8EE0F5">{[[18, 22], [30, 14], [44, 26], [58, 18]].map(([x, h], i) => <g key={i}><Box x={x} y={49 - h} w={11} h={h} c={[P.p, P.D, P.P, P.B][i]} />{R(x + 3, 52 - h, 2, 2, P.y)}</g>)}</Screen>
    <Screen x={244} y={10} w={62} h={40} c="#FFFFFF"><Lines x={250} y={16} n={4} w={30} c={P.S} gap={4} />{R(250, 40, 10, 6, P.G)}{R(263, 34, 10, 12, P.B)}{R(276, 28, 10, 18, P.p)}</Screen>
    <Person x={96} y={34} shirt={P.D} hair={INK} s={3} /><Person x={200} y={34} shirt={P.O} s={3} />
    <Box x={84} y={58} w={152} h={8} c={P.m} />{R(94, 66, 4, 16, INK)}{R(222, 66, 4, 16, INK)}
    <S n="laptop" x={132} y={48} /><S n="doc" x={168} y={50} /><Box x={182} y={51} w={7} h={8} c="#FFFFFF" />
    <g className="px-bob"><S n="chat" x={114} y={14} s={2} /></g><g className="px-bob" style={{ animationDelay: "-.6s" }}><S n="chat" x={180} y={6} s={2} pal={{ L: "#FFFFFF" }} /></g>
    <Owl x={155} y={34} />{R(60, 72, 8, 8, P.O)}{R(61, 60, 2, 12, P.g)}{R(64, 64, 4, 8, P.g)}{R(57, 66, 3, 6, P.g)}
  </g>],
  company: ["A tall office lobby with a glass tower, a reception desk and candidates waiting their turn", () => <g>
    <Back sky="#9FD3FF" low="#C4E4FF" floor="#C9CED6" edge={INK} g={G} /><Cloud x={30} y={6} slow />
    {[[16, 34], [48, 48], [250, 44], [284, 30]].map(([x, h], i) => <g key={i}><Box x={x} y={G - h} w={26} h={h} c={[P.p, P.D, P.P, P.B][i]} /><Each n={Math.floor(h / 8) * 3} f={(j) => R(x + 4 + (j % 3) * 7, G - h + 4 + Math.floor(j / 3) * 8, 4, 4, (j + i) % 4 ? "#FFFFFF" : P.y)} /></g>)}
    <Box x={112} y={4} w={96} h={68} c={P.D} /><Each n={30} f={(i) => R(116 + (i % 6) * 15, 8 + Math.floor(i / 6) * 8, 13, 6, (i * 7) % 11 ? P.b : P.y)} />
    <Box x={146} y={50} w={28} h={22} c="#FFFFFF" />{R(159, 51, 2, 21, INK)}<Box x={136} y={44} w={48} h={7} c={P.A} /><Owl x={155} y={32} />
    <Person x={90} y={61} shirt={P.O} /><Person x={218} y={61} shirt={P.g} hair={INK} /><Person x={232} y={61} shirt={P.P} hair={P.A} />
    <S n="doc" x={101} y={62} /><Tree x={76} y={54} /><Packet x={30} y={80} dx={250} c={P.y} t={6} />
  </g>],
  projects: ["A building site: a crane lowers a block onto a half-built structure", () => <g>
    <Back sky="#FFD34E" low="#FFE08A" floor="#B98A5A" edge={INK} g={G} /><Cloud x={30} y={8} slow />
    {R(66, 6, 5, 66, P.O)}<Each n={11} f={(i) => R(66, 10 + i * 6, 5, 1, INK)} />{R(40, 6, 140, 4, P.O)}{R(40, 6, 140, 1, INK)}<Box x={40} y={10} w={16} h={10} c={P.S} />
    <g className="px-bob">{R(164, 10, 1, 18, INK)}<Box x={152} y={28} w={26} h={11} c={P.B} />{R(157, 31, 16, 2, "#FFFFFF")}</g>
    {[[130, 58, P.P], [156, 58, P.G], [182, 58, P.r], [130, 44, P.A], [156, 44, P.p], [182, 44, P.B], [208, 58, P.A]].map(([x, y, c], i) => <g key={i}><Box x={x} y={y} w={26} h={14} c={c} />{R(x + 4, y - 3, 6, 3, c)}{R(x + 16, y - 3, 6, 3, c)}</g>)}
    <Person x={100} y={61} shirt={P.O} hair={P.y} /><Person x={246} y={61} shirt={P.D} hair={P.y} /><S n="laptop" x={260} y={62} /><S n="blocks" x={14} y={63} /><S n="map" x={290} y={64} /><Owl x={34} y={20} />
    <Each n={20} f={(i) => R(i * 16, 80, 8, 4, i % 2 ? INK : P.y)} />
  </g>],
  perks: ["A market stall handing out student perks: gifts, coins and a striped awning", () => <g>
    <Back sky="#FFB3D1" low="#FFCCE0" floor="#C6F27A" edge={P.g} g={G} /><Cloud x={14} y={8} /><Cloud x={220} y={6} slow />
    {R(100, 24, 4, 48, P.t)}{R(216, 24, 4, 48, P.t)}
    <Each n={9} f={(i) => <g>{R(92 + i * 15, 10, 15, 16, i % 2 ? "#FFFFFF" : P.r)}{R(95 + i * 15, 26, 9, 4, i % 2 ? "#FFFFFF" : P.r)}</g>} />{R(92, 9, 135, 2, INK)}
    <Person x={150} y={32} shirt={P.P} s={2} /><Box x={96} y={54} w={128} h={18} c={P.m} />{R(96, 60, 128, 1, P.t)}
    <S n="gift" x={106} y={46} /><S n="gift" x={120} y={38} s={2} /><S n="envelope" x={178} y={47} /><S n="laptop" x={196} y={44} /><Owl x={170} y={42} />
    <Each n={6} f={(i) => <g className="px-bob" style={{ animationDelay: `-${i * 0.2}s` }}><S n="coin" x={[28, 52, 74, 240, 266, 292][i]} y={[38, 22, 46, 40, 26, 48][i]} /></g>} />
    <Person x={66} y={61} shirt={P.B} hair={INK} /><Person x={240} y={61} shirt={P.g} hair={P.A} /><S n="gift" x={20} y={56} s={2} /><S n="gift" x={274} y={56} s={2} pal={{ P: P.B }} /><Flowers y={78} />
  </g>],
  cgpa: ["A climb up a mountain of grades, with checkpoints and a flag at the summit", () => <g>
    <Back sky="#4D6BD8" low="#7F97E8" floor="#E9F1F6" g={G} /><Stars n={20} h={26} />
    <Peak x={76} y={34} h={38} c="#8F98A3" slope={3} /><Peak x={262} y={40} h={32} c="#8F98A3" slope={3} />
    <Peak x={164} y={10} h={62} c="#4A5160" slope={2} /><Peak x={164} y={10} h={14} c="#FFFFFF" slope={2} />
    <path d="M110 72 L168 62 L136 50 L182 40 L150 30 L164 12" fill="none" stroke={P.y} strokeWidth="1.5" strokeDasharray="3 2" />
    <S n="flag" x={164} y={2} pal={{ O: P.r }} />
    {[[168, 62, P.G], [136, 50, P.B], [182, 40, P.p]].map(([x, y, c], i) => <g key={i}><Blink x={x - 2} y={y - 2} c={c} s={5} /></g>)}
    <Person x={116} y={61} shirt={P.O} /><S n="calc" x={40} y={62} /><S n="clock" x={60} y={62} /><S n="trophy" x={218} y={55} s={2} /><S n="books" x={262} y={63} /><Owl x={288} y={60} />
    <Cloud x={20} y={24} /><Cloud x={210} y={20} slow />
  </g>],
  typing: ["A giant keyboard stage with falling letter blocks and a speed meter", () => <g>
    <Back sky="#17191D" floor="#2B2F36" g={54} /><Stars n={24} h={40} c={P.G} />
    <Each n={12} f={(i) => <Packet x={14 + i * 26} y={2 + ((i * 13) % 20)} dy={26} c={[P.G, P.B, P.y, P.R][i % 4]} t={1.6 + (i % 4) * 0.5} delay={i * 0.4} s={5} />} />
    <Screen x={108} y={10} w={104} h={36} c="#0E2A1B"><Lines x={116} y={18} n={5} w={82} c={P.G} gap={5} /><Blink x={196} y={37} c="#FFFFFF" s={3} /></Screen>
    <Each n={36} f={(i) => { const row = Math.floor(i / 12), x = 46 + (i % 12) * 19 + row * 4, y = 55 + row * 11, lit = [3, 14, 28].includes(i); return <g>{R(x, y + 2, 17, 8, INK)}{R(x + 1, y, 15, 8, lit ? P.y : "#C9CED6", lit ? { className: "px-blink" } : null)}{R(x + 6, y + 3, 5, 2, INK)}</g>; }} />
    <Box x={32} y={20} w={46} h={26} c="#FFFFFF" />{[[38, P.G], [48, P.G], [58, P.A], [68, P.r]].map(([x, c], i) => <g key={i}>{R(x, 38 - i * 4, 6, 4 + i * 4, c)}</g>)}
    <S n="clock" x={236} y={22} s={2} /><S n="trophy" x={276} y={28} /><Owl x={155} y={1} />
  </g>],
};

// ── problem strips, 320×40, ground at 32 ────────────────────
const Strip = ({ sky, floor, edge }) => <Back sky={sky} floor={floor} edge={edge} g={32} h={40} />;
/** moving conveyor belt */
const Belt = ({ x, w }) => <g>{R(x, 30, w, 4, INK)}<Each n={Math.floor(w / 10)} f={(i) => <Packet x={x + i * 10} y={31} dx={10} c={P.s} t={1} />} /></g>;
const Wire = ({ x, w, y = 22, c = P.B, dot = P.y, t = 2 }) => <g>{R(x, y, w, 1, c)}<Packet x={x} y={y - 1} dx={w - 2} c={dot} t={t} delay={(x % 7) / 4} /></g>;

const PROBLEMS = {
  "gmail-spam-filter": ["Mail riding a conveyor through a sorter: good letters to the inbox, spam to the bin", () => <g>
    <Strip sky="#BFE9FF" floor="#8F98A3" edge={INK} /><Belt x={20} w={210} />
    <Each n={5} f={(i) => <S n="envelope" x={26 + i * 24} y={22} pal={i === 2 ? { W: P.R } : undefined} />} />
    <Box x={146} y={8} w={30} h={20} c={P.P} /><S n="magnifier" x={157} y={12} /><Blink x={149} y={10} /><Owl x={190} y={20} />
    <Box x={236} y={14} w={26} h={20} c={P.G} /><S n="envelope" x={243} y={9} /><Box x={280} y={18} w={22} h={16} c={P.r} />{R(278, 16, 26, 3, INK)}<S n="bug" x={286} y={8} />
    <S n="cloud" x={90} y={2} />
  </g>],
  "url-shortener": ["A long winding link goes into a shrinking machine and comes out tiny", () => <g>
    <Strip sky="#CDBDFB" floor="#7C5CE6" edge={INK} />
    <path d="M8 22 h16 v-12 h16 v16 h16 v-10 h16 v8 h16 v-12 h14 v10 h30" fill="none" stroke={INK} strokeWidth="5" /><path d="M8 22 h16 v-12 h16 v16 h16 v-10 h16 v8 h16 v-12 h14 v10 h30" fill="none" stroke={P.y} strokeWidth="2.5" />
    <Box x={132} y={4} w={56} h={29} c={P.A} /><S n="gear" x={141} y={10} /><S n="gear" x={166} y={17} />{R(128, 16, 5, 12, INK)}{R(187, 16, 5, 12, INK)}
    <Wire x={192} w={46} c={INK} dot="#FFFFFF" /><Box x={238} y={15} w={26} h={13} c="#FFFFFF" /><Lines x={243} y={21} n={1} w={16} c={P.D} />
    <Each n={5} f={(i) => <Blink x={270 + i * 9} y={8 + ((i * 7) % 18)} c="#FFFFFF" />} /><Owl x={272} y={20} />
  </g>],
  "rate-limiter": ["A turnstile gate letting requests through one at a time while a queue waits", () => <g>
    <Strip sky="#FFD9A8" floor="#4A5160" edge={INK} />
    <Each n={7} f={(i) => <Person x={14 + i * 18} y={21} shirt={[P.B, P.P, P.O, P.g, P.D, P.r, P.p][i]} />} />
    <Box x={150} y={8} w={8} h={25} c={P.S} /><Box x={182} y={8} w={8} h={25} c={P.S} />{R(158, 22, 24, 2, P.r)}{R(158, 28, 24, 2, P.r)}
    <Blink x={152} y={3} c={P.r} s={4} /><Blink x={184} y={3} c={P.G} s={4} /><Owl x={165} y={3} />
    <Person x={214} y={21} shirt={P.G} /><Person x={252} y={21} shirt={P.G} hair={INK} /><Packet x={190} y={18} dx={100} c={P.G} />
    <S n="clock" x={296} y={20} /><S n="shield" x={280} y={6} />
  </g>],
  "notification-system": ["A bell tower ringing while messages fly out to phones", () => <g>
    <Strip sky="#232A45" floor="#4A5160" edge={INK} /><Stars n={26} h={26} />
    <Box x={146} y={10} w={28} h={23} c={P.m} /><Peak x={160} y={1} h={10} c={P.r} slope={4} /><g className="px-bob"><S n="bell" x={151} y={14} s={2} /></g>
    {[24, 62, 250, 288].map((x, i) => <g key={x}><Box x={x} y={12} w={13} h={21} c={P.s} />{R(x + 2, 15, 9, 13, P.D)}<Blink x={x + 9} y={9} c={P.r} s={5} /><Lines x={x + 3} y={18} n={3} w={7} /></g>)}
    <Packet x={140} y={18} dx={-60} dy={-8} c={P.y} s={3} /><Packet x={178} y={18} dx={68} dy={-8} c={P.y} s={3} delay={1} />
    <g className="px-bob"><S n="envelope" x={96} y={8} /></g><g className="px-bob" style={{ animationDelay: "-.5s" }}><S n="envelope" x={212} y={16} /></g><Owl x={176} y={20} />
  </g>],
  "distributed-cache": ["A ring of linked memory blocks with lightning-fast hits", () => <g>
    <Strip sky="#0E2A3A" floor="#17425A" edge={P.Y} />
    <Wire x={46} w={228} y={19} c={P.D} t={1.5} />
    {[30, 86, 142, 198, 254].map((x, i) => <g key={x}><Iso x={x + 14} y={4} s={14} h={14} c={[[P.b, P.B, P.D], [P.L, P.G, P.g], [P.y, P.A, "#D68A16"], [P.R, "#E56A9A", "#B4466F"], [P.p, P.P, "#5B3FC0"]][i]} /><Blink x={x + 6} y={19} c="#FFFFFF" /></g>)}
    <Owl x={123} y={3} /><Each n={6} f={(i) => <Blink x={12 + i * 60} y={4 + (i % 3) * 5} c={P.y} />} />
  </g>],
  "file-storage-system": ["Documents floating up to a cloud and syncing back down to devices", () => <g>
    <Strip sky="#18A8F5" floor={P.L} edge={P.g} />
    <S n="cloud" x={133} y={1} s={3} /><Owl x={155} y={2} />
    <S n="laptop" x={30} y={22} /><S n="server" x={268} y={22} /><Box x={236} y={18} w={11} h={15} c={P.s} />
    <Each n={4} f={(i) => <Packet x={54 + i * 20} y={22 - i * 3} dx={34} dy={-8} c="#FFFFFF" s={4} delay={i * 0.7} />} />
    <Packet x={190} y={12} dx={42} dy={12} c={P.y} s={3} /><Packet x={196} y={10} dx={68} dy={14} c={P.y} s={3} delay={1.4} />
    <g className="px-bob"><S n="doc" x={72} y={6} /></g><g className="px-bob" style={{ animationDelay: "-.6s" }}><S n="doc" x={222} y={4} /></g><Tree x={6} y={15} /><Tree x={298} y={15} />
  </g>],
  "youtube-recommendation-system": ["A tiny cinema: a big play screen with suggested clips queued beside it", () => <g>
    <Strip sky="#2A1620" floor="#5A2233" edge={INK} />
    <Screen x={128} y={3} w={64} h={29} c={INK}><Box x={150} y={9} w={20} h={15} c={P.r} />{R(157, 12, 2, 9, "#FFFFFF")}{R(159, 14, 2, 5, "#FFFFFF")}{R(161, 16, 2, 1, "#FFFFFF")}</Screen>
    {[18, 52, 86, 206, 240, 274].map((x, i) => <g key={x}><Screen x={x} y={8} w={28} h={18} c={[P.D, P.P, P.g, P.O, P.B, P.A][i]}>{R(x + 4, 20, 20, 2, "#FFFFFF")}{R(x + 4, 20, 6 + i * 2, 2, P.r)}</Screen></g>)}
    <Each n={12} f={(i) => R(20 + i * 25, 34, 8, 6, INK)} /><Blink x={116} y={6} c={P.y} s={3} /><Blink x={200} y={6} c={P.y} s={3} /><Owl x={196} y={20} />
  </g>],
  "netflix-recommendation-system": ["Shelves of glowing posters with one row sliding into focus", () => <g>
    <Strip sky="#14090C" floor="#2B2F36" />
    <Each n={18} f={(i) => <g><Box x={6 + i * 17.5} y={6 + (i % 2) * 2} w={14} h={22} c={[P.r, P.D, P.P, P.A, P.g, P.O][i % 6]} />{R(9 + i * 17.5, 10 + (i % 2) * 2, 8, 6, "#FFFFFF", { opacity: 0.5 })}{R(9 + i * 17.5, 22 + (i % 2) * 2, 8, 1, "#FFFFFF")}</g>} />
    <Box x={144} y={1} w={32} h={34} c={P.r} />{[151, 164].map((x) => <g key={x}>{R(x, 8, 5, 20, "#FFFFFF")}</g>)}<path d="M151 8 h5 l13 20 h-5 z" fill="#FFFFFF" />
    <Blink x={140} y={16} c={P.y} s={3} /><Blink x={177} y={16} c={P.y} s={3} /><Owl x={180} y={24} /><Packet x={4} y={35} dx={310} c={P.r} t={5} />
  </g>],
  "uber-eta-prediction": ["A city map from above-street level: cars racing between pins to meet riders", () => <g>
    <Strip sky="#D9F5BC" floor="#4A5160" edge={INK} />
    {[[10, 20], [44, 14], [88, 24], [132, 12], [178, 22], [216, 16], [264, 26], [292, 18]].map(([x, h], i) => <g key={i}><Box x={x} y={32 - h} w={20} h={h} c={i % 2 ? P.s : "#FFFFFF"} /><Each n={4} f={(j) => R(x + 4 + (j % 2) * 8, 35 - h + Math.floor(j / 2) * 6, 3, 3, P.D)} /></g>)}
    <Each n={16} f={(i) => R(i * 21, 37, 10, 1, P.y)} />
    <g className="px-walk-r"><S n="car" x={0} y={30} /></g><g className="px-walk-l"><S n="car" x={0} y={32} pal={{ y: P.r }} /></g>
    <g className="px-bob"><S n="pin" x={70} y={12} /></g><g className="px-bob" style={{ animationDelay: "-.6s" }}><S n="pin" x={240} y={8} /></g><Person x={160} y={21} shirt={P.O} /><Owl x={46} y={6} />
  </g>],
  "stripe-fraud-detection": ["Payment cards passing under a scanner that catches the suspicious one", () => <g>
    <Strip sky="#E4DBFF" floor="#635BFF" edge={INK} /><Belt x={30} w={260} />
    {[38, 76, 114, 210, 248].map((x, i) => <g key={x}><Box x={x} y={17} w={26} h={14} c={[P.B, P.G, P.A, P.p, P.G][i]} />{R(x + 1, 20, 24, 3, INK)}{R(x + 4, 26, 5, 3, P.y)}</g>)}
    <Box x={148} y={2} w={34} h={8} c={INK} />{R(150, 10, 30, 21, P.r, { opacity: 0.3, className: "px-blink" })}<Box x={152} y={17} w={26} h={14} c={P.r} /><S n="bug" x={160} y={20} pal={{ r: "#FFFFFF" }} />
    <S n="shield" x={12} y={6} s={2} /><Owl x={188} y={1} /><S n="coin" x={296} y={12} /><S n="coin" x={286} y={22} />
  </g>],
  "google-autocomplete": ["A search bar with suggestions dropping into place as letters are typed", () => <g>
    <Strip sky="#FFFFFF" floor="#E9F1F6" />
    <Box x={96} y={3} w={128} h={13} c="#FFFFFF" /><S n="magnifier" x={101} y={5} /><Each n={6} f={(i) => R(116 + i * 7, 7, 5, 5, [P.B, P.r, P.A, P.B, P.G, P.r][i])} /><Blink x={160} y={6} c={INK} s={1} />{R(160, 6, 1, 7, INK, { className: "px-blink" })}
    {[18, 26, 34].map((y, i) => <g key={y}><Box x={100} y={y - 1} w={120} h={8} c={i ? "#FFFFFF" : P.b} /><Lines x={106} y={y + 2} n={1} w={80 - i * 18} c={P.S} /></g>)}
    <Each n={6} f={(i) => <g className="px-bob" style={{ animationDelay: `-${i * 0.2}s` }}><Box x={[14, 44, 70, 236, 262, 292][i]} y={[18, 6, 24, 20, 6, 22][i]} w={12} h={12} c={[P.B, P.r, P.A, P.G, P.p, P.O][i]} />{R([14, 44, 70, 236, 262, 292][i] + 4, [18, 6, 24, 20, 6, 22][i] + 4, 4, 4, "#FFFFFF")}</g>} />
    <Owl x={224} y={2} />
  </g>],
  "amazon-product-recommendation": ["A warehouse: parcels on a belt, shelves of goods and a robot picking pairs", () => <g>
    <Strip sky="#F6E7C1" floor="#8A5A35" edge={INK} />
    {[6, 250].map((x) => <g key={x}><Each n={8} f={(i) => <Box x={x + 4 + (i % 4) * 15} y={4 + Math.floor(i / 4) * 14} w={12} h={10} c={i % 3 ? P.m : P.A} />} />{R(x, 14, 66, 2, INK)}{R(x, 28, 66, 2, INK)}</g>)}
    <Belt x={78} w={164} />{[84, 112, 196, 220].map((x, i) => <g key={x}><Box x={x} y={18 + (i % 2) * 2} w={18} h={13 - (i % 2) * 2} c={P.m} />{R(x + 8, 18 + (i % 2) * 2, 3, 12 - (i % 2) * 2, P.y)}</g>)}
    <Box x={146} y={8} w={28} h={18} c={P.s} /><Blink x={152} y={13} c={P.B} s={4} /><Blink x={164} y={13} c={P.B} s={4} />{R(159, 3, 2, 5, INK)}{R(157, 1, 6, 3, P.r)}{R(140, 18, 6, 3, INK)}{R(174, 18, 6, 3, INK)}<Owl x={181} y={2} />
  </g>],
  "instagram-feed": ["Polaroid photos strung on a line, with hearts floating up", () => <g>
    <Strip sky="#FF9E9E" floor="#B0457F" edge={INK} />{R(0, 5, 320, 1, INK)}
    {[18, 62, 106, 190, 234, 278].map((x, i) => <g key={x}>{R(x + 11, 3, 3, 5, P.A)}<Box x={x} y={7 + (i % 2) * 2} w={26} h={26} c="#FFFFFF" />{R(x + 3, 10 + (i % 2) * 2, 20, 17, ["#8EE0F5", P.y, P.p, P.L, "#FFC48A", P.b][i])}<Peak x={x + 12} y={17 + (i % 2) * 2} h={10} c={P.g} slope={2} />{R(x + 16, 12 + (i % 2) * 2, 4, 4, P.A)}</g>)}
    <Box x={146} y={10} w={30} h={23} c={INK} /><Box x={153} y={14} w={16} h={16} c={P.s} />{R(157, 18, 8, 8, P.D)}<Blink x={170} y={12} c="#FFFFFF" s={3} /><Owl x={177} y={20} />
    <Each n={4} f={(i) => <Packet x={[50, 138, 182, 266][i]} y={26} dy={-20} c={P.r} s={4} delay={i * 0.8} />} />
  </g>],
  "x-trending-topics": ["Birds chattering over a live bar chart of what's trending", () => <g>
    <Strip sky="#17191D" floor="#2B2F36" edge={P.B} /><Stars n={18} h={20} />
    <Each n={20} f={(i) => { const h = [6, 9, 7, 12, 10, 15, 13, 19, 17, 24, 21, 28, 22, 18, 20, 14, 16, 10, 12, 8][i]; return <g>{R(24 + i * 14, 32 - h, 9, h, i === 11 ? P.y : P.B)}{R(24 + i * 14, 32 - h, 9, 2, "#FFFFFF")}</g>; }} />
    <g className="px-bob"><S n="bird" x={30} y={6} /></g><g className="px-bob" style={{ animationDelay: "-.4s" }}><S n="bird" x={96} y={2} /></g><g className="px-bob" style={{ animationDelay: "-.8s" }}><S n="bird" x={262} y={4} pal={{ B: P.p }} /></g>
    <S n="flag" x={182} y={0} /><Owl x={206} y={1} /><Packet x={30} y={36} dx={260} c={P.y} t={4} />
  </g>],
  "whatsapp-messaging": ["Two phones passing chat bubbles back and forth", () => <g>
    <Strip sky="#CDEFE0" floor="#128C7E" edge={INK} />
    {[40, 258].map((x, i) => <g key={x}><Box x={x} y={2} w={22} h={34} c={INK} />{R(x + 2, 5, 18, 26, "#E7F6D5")}{[8, 16, 24].map((y, j) => <g key={y}>{R(x + ((i + j) % 2 ? 4 : 9), y, 10, 5, (i + j) % 2 ? "#FFFFFF" : P.G)}</g>)}</g>)}
    <Wire x={66} w={188} y={14} c={P.g} dot={INK} /><Wire x={66} w={188} y={26} c={P.g} dot="#FFFFFF" t={2.8} />
    <g className="px-bob"><S n="chat" x={94} y={4} s={2} /></g><g className="px-bob" style={{ animationDelay: "-.6s" }}><S n="chat" x={206} y={14} s={2} pal={{ L: "#FFFFFF" }} /></g>
    <Box x={148} y={12} w={24} h={20} c="#FFFFFF" /><S n="lock" x={156} y={17} /><Owl x={155} y={1} /><Person x={14} y={21} shirt={P.O} /><Person x={298} y={21} shirt={P.P} hair={INK} />
  </g>],
  "distributed-web-crawler": ["Spiders crawling a web that links pages together", () => <g>
    <Strip sky="#2D2147" floor="#46346B" edge={INK} /><Stars n={14} h={28} />
    <g fill="none" stroke="#C9CED6" strokeWidth="0.6"><path d="M160 18 L20 0 M160 18 L20 36 M160 18 L300 0 M160 18 L300 36 M160 18 L90 0 M160 18 L230 40 M160 18 L90 40 M160 18 L230 0 M0 18 H320" /><path d="M120 13 L134 5 L186 5 L200 13 L200 24 L186 32 L134 32 L120 24 Z M80 8 L108 1 M80 8 L80 28 L108 36 M240 8 L212 1 M240 8 L240 28 L212 36" /></g>
    {[24, 62, 250, 288].map((x, i) => <g key={x}><S n="doc" x={x} y={[14, 4, 22, 8][i]} /></g>)}
    <g className="px-bob"><S n="spider" x={148} y={12} s={2} /></g><g className="px-walk-r"><S n="spider" x={0} y={27} /></g><g className="px-bob" style={{ animationDelay: "-.6s" }}>{R(213, 0, 1, 9, "#C9CED6")}<S n="spider" x={209} y={9} /></g><Owl x={98} y={20} />
  </g>],
  "search-engine-indexer": ["A card catalogue of indexed drawers searched with a giant magnifier", () => <g>
    <Strip sky="#FFE9B8" floor="#B98A5A" edge={INK} />
    {[14, 186].map((x) => <g key={x}><Each n={24} f={(i) => { const dx = x + (i % 8) * 15, dy = 2 + Math.floor(i / 8) * 10; return <g><Box x={dx} y={dy} w={15} h={11} c={P.m} />{R(dx + 5, dy + 3, 5, 2, "#FFF6DC")}{R(dx + 6, dy + 7, 3, 1, INK)}</g>; }} /></g>)}
    <Box x={186 + 45} y={8} w={17} h={14} c={P.y} />{R(235, 3, 9, 8, "#FFFFFF")}
    <g className="px-bob"><S n="magnifier" x={144} y={5} s={3} /></g><Owl x={171} y={2} /><Packet x={136} y={30} dx={46} c={P.r} />
  </g>],
  "distributed-logging-system": ["Server racks feeding log lines down pipes into one collector", () => <g>
    <Strip sky="#1F2A24" floor="#3A4A40" edge={INK} />
    {[10, 32, 54].map((x) => <g key={x}><Rack x={x} y={6} h={27} /></g>)}
    <Wire x={68} w={80} y={12} c={P.S} dot={P.G} /><Wire x={68} w={80} y={20} c={P.S} dot={P.y} t={2.6} /><Wire x={68} w={80} y={28} c={P.S} dot={P.r} t={3.2} />
    <Box x={148} y={7} w={34} h={26} c={P.m} />{[12, 27].map((y) => <g key={y}>{R(149, y, 32, 2, INK)}</g>)}<Lines x={154} y={17} n={3} w={24} /><Owl x={196} y={3} />
    <Wire x={182} w={46} c={P.S} dot={P.G} t={1.4} />
    <Screen x={228} y={4} w={80} h={28} c="#0E1A12"><Lines x={234} y={8} n={7} w={66} c={P.G} />{R(234, 17, 40, 1, P.r, { className: "px-blink" })}</Screen>
  </g>],
  "metrics-monitoring-system": ["A watch room with live graphs and an alarm beacon", () => <g>
    <Strip sky="#101B33" floor="#2B2F36" edge={INK} />
    <Screen x={14} y={3} w={86} h={28} c="#0B1224"><path d="M18 25 l8 -4 8 2 8 -10 8 6 8 -3 8 5 8 -12 8 8 8 -2 8 -6" fill="none" stroke={P.G} strokeWidth="1.5" /></Screen>
    <Screen x={110} y={3} w={86} h={28} c="#0B1224"><Each n={10} f={(i) => R(116 + i * 8, 27 - [8, 12, 9, 16, 11, 20, 14, 18, 10, 13][i], 5, [8, 12, 9, 16, 11, 20, 14, 18, 10, 13][i], i === 5 ? P.r : P.B)} /></Screen>
    <Screen x={206} y={3} w={60} h={28} c="#0B1224"><Each n={12} f={(i) => <Blink x={212 + (i % 4) * 13} y={8 + Math.floor(i / 4) * 7} c={i === 6 ? P.r : P.G} s={5} />} /></Screen>
    {R(288, 18, 10, 14, P.S)}<Blink x={285} y={7} c={P.r} s={16} /><Person x={270} y={21} shirt={P.B} /><Owl x={196} y={22} />
  </g>],
  "job-scheduler": ["A clock tower driving gears that send jobs off to workers on time", () => <g>
    <Strip sky="#FFC48A" floor="#8A5A35" edge={INK} />
    <Box x={144} y={4} w={34} h={29} c={P.s} /><S n="clock" x={151} y={8} s={2} /><S n="gear" x={128} y={21} /><S n="gear" x={184} y={21} /><Owl x={180} y={5} />
    <Belt x={194} w={96} />{[200, 228, 256].map((x, i) => <g key={x}><Box x={x} y={20} w={14} h={11} c={[P.B, P.G, P.p][i]} />{R(x + 3, 24, 8, 2, "#FFFFFF")}</g>)}
    <Person x={296} y={21} shirt={P.O} hair={P.y} />
    {[14, 44, 74, 104].map((x, i) => <g key={x}><Box x={x} y={8} w={22} h={24} c="#FFFFFF" />{R(x + 1, 9, 20, 6, P.r)}<Each n={9} f={(j) => R(x + 4 + (j % 3) * 6, 18 + Math.floor(j / 3) * 4, 3, 2, j === i * 2 ? P.r : P.S)} /></g>)}
  </g>],
};

// ── auth backdrops, 320×150 cover; tall boxes crop the sides, so focal art stays between x=115 and x=205 ──
const AuthBack = () => <g><Back sky="#00C7E8" low="#2FC0F0" floor={P.L} edge={P.g} g={128} h={150} /><Cloud x={90} y={30} slow /><Cloud x={170} y={52} /><Flowers y={136} n={50} /></g>;
const AUTH = {
  login: ["A lantern-lit doorway into the owl's library tower", () => <g>
    <AuthBack /><Peak x={96} y={96} h={32} c="#3FAE4A" slope={3} /><Peak x={228} y={90} h={38} c="#3FAE4A" slope={3} />
    <Box x={134} y={78} w={52} h={50} c={P.s} /><Peak x={160} y={58} h={21} c={P.P} slope={3} /><Box x={150} y={102} w={20} h={26} c={P.y} />{R(150, 102, 7, 26, P.t)}
    <Box x={154} y={83} w={12} h={11} c={P.b} /><Owl x={155} y={82} /><Blink x={142} y={106} c={P.A} s={4} /><Blink x={174} y={106} c={P.A} s={4} />
    {R(154, 128, 12, 6, "#E8CFA0")}{R(150, 134, 20, 8, "#E8CFA0")}{R(144, 142, 32, 8, "#E8CFA0")}
    <Tree x={118} y={110} /><Tree x={189} y={110} /><S n="key" x={178} y={134} /><Person x={142} y={132} shirt={P.O} />
  </g>],
  signup: ["A new owlet hatching in a big nest while balloons rise", () => <g>
    <AuthBack /><Peak x={110} y={104} h={24} c="#3FAE4A" slope={4} /><Peak x={216} y={100} h={28} c="#3FAE4A" slope={4} />
    <S n="egg" x={126} y={102} s={2} /><S n="egg" x={174} y={102} s={2} /><g className="px-bob"><S n="owl" x={150} y={94} s={2} /></g>
    {R(150, 114, 20, 4, P.C)}<S n="nest" x={120} y={112} s={5} />
    {[[118, 76, P.r], [130, 64, P.A], [190, 68, P.P], [180, 82, P.G]].map(([x, y, c], i) => <g key={i} className="px-bob" style={{ animationDelay: `-${i * 0.3}s` }}><Box x={x} y={y} w={10} h={12} c={c} />{R(x + 2, y + 2, 2, 3, "#FFFFFF")}{R(x + 5, y + 12, 1, 16, INK)}</g>)}
    <S n="star" x={136} y={80} /><S n="star" x={184} y={76} />
  </g>],
};

export const SCENES = {
  ...Object.fromEntries(Object.entries(PAGES).map(([k, v]) => [k, [...v, 90]])),
  ...Object.fromEntries(Object.entries(PROBLEMS).map(([k, v]) => [k, [...v, 40]])),
  ...Object.fromEntries(Object.entries(AUTH).map(([k, v]) => [k, [...v, 150]])),
};

export function PixelScene({ kind, cover = false }) {
  // shortcut: a problem added without art gets the 90-tall architecture scene, not a 40-tall strip; draw one in PROBLEMS when adding it
  const [label, draw, h] = SCENES[kind] ?? SCENES.systemDesign;
  return <Scene w={320} h={h} label={label} cover={cover}>{draw()}</Scene>;
}
