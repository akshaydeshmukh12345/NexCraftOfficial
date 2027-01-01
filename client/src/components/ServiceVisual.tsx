import { audienceCopy } from "../pages/services/serviceTopics";
import ServiceCardLink from "../pages/services/ServiceCardLink";
import { createElement } from "react";
import {
  AppWindow, ArrowUpRight, AudioLines, BadgeCheck, Blocks, BriefcaseBusiness,
  Building2, CalendarDays, ChartNoAxesCombined, Check, CirclePlay, Clapperboard,
  Code2, Compass, Database, Film, Gauge, Globe2, Heart, Image, Layers, LayoutPanelTop,
  Megaphone, MessagesSquare, MonitorSmartphone, MousePointer2, Palette, PanelsTopLeft,
  PenTool, Plug, Presentation, Radio, Rocket, Scissors, Search, Server, Shapes,
  ShoppingBag, Smartphone, Sparkles, Speech, Star, Store, SwatchBook, Target, Type, UserRound,
  Users, Video, WandSparkles, Wrench, type LucideIcon,
} from "lucide-react";
import type { Service } from "../services/baseApi";
import HoverArrow from "./HoverArrow";
import "./ServiceVisual.css";

const categories = {
  "web-development": Code2, "digital-marketing": Megaphone,
  "video-editing": Clapperboard, "graphic-design": Palette,
};

const details = new Map<string, LucideIcon>([
  ["Frontend Development", Code2], ["Backend Development", Server],
  ["Database Integration", Database], ["Performance & Experience", Gauge],
  ["Responsive Website Interface", MonitorSmartphone], ["Custom Website Functionality", Blocks],
  ["User-friendly Navigation", Compass], ["Backend Integration", Plug], ["Testing & Refinement", BadgeCheck],
  ["Visual Identity", SwatchBook], ["Creative Composition", Shapes],
  ["Typography Systems", Type], ["Digital & Print Design", LayoutPanelTop],
  ["Logo & Brand Identity", PenTool], ["Brand Visual Elements", Palette],
  ["Social Media Creatives", PanelsTopLeft], ["Marketing Collateral", Megaphone],
  ["Typography & Layout", Type], ["Digital Graphics", Image],
  ["Social Media Strategy", Target], ["Audience Research", Search],
  ["Creative Content", Sparkles], ["Campaign Performance", ChartNoAxesCombined],
  ["Content Planning", CalendarDays], ["Campaign Management", Megaphone],
  ["Performance Reporting", Presentation], ["Video Storytelling", Film],
  ["Creative Editing", Scissors], ["Motion & Visuals", WandSparkles], ["Audio & Colour", AudioLines],
  ["Edited Video Content", Clapperboard], ["Social Media Reels", Smartphone],
  ["YouTube Videos", CirclePlay], ["Cinematic Edits", Video],
  ["Motion & Sound Design", AudioLines], ["Colour Grading", Palette],
]);

const audiences: [RegExp, LucideIcon][] = [
  [/visibility/i, Globe2], [/digital products/i, AppWindow], [/promotional/i, Megaphone],
  [/marketing|teams/i, Users], [/personal brand|influencer/i, UserRound],
  [/creator/i, Video], [/small businesses|small and medium/i, Store], [/startup/i, Rocket],
  [/growing/i, ChartNoAxesCombined], [/established/i, Building2],
];

export function DetailIcon({ title }: { title: string }) {
  const Icon = details.get(title) ?? BadgeCheck;
  return createElement(Icon, {
    className: "service-detail-icon", size: 38, strokeWidth: 1.65, "aria-hidden": true,
  });
}

function Portrait({ x, shirt, skin, hair }: {
  x: number; shirt: string; skin: string; hair: "bun" | "short" | "long";
}) {
  return (
    <g transform={`translate(${x} 0)`}>
      {hair === "bun" && <circle cx="-9" cy="25" r="10" fill={navy} />}
      {hair === "long" && <rect x="-20" y="24" width="40" height="49" rx="18" fill={navy} />}
      <path d="M-34 100l3-19Q-28 64 0 64T31 81l3 19Z" fill={shirt} />
      <path d="M-7 55v13q7 10 14 0V55Z" fill={skin} />
      <rect x="-16" y="26" width="32" height="36" rx="16" fill={skin} />
      <path d="M-16 47Q-24 20 1 21Q21 21 16 44L9 32Q2 40-12 38Z" fill={navy} />
      <g fill="#14213f"><circle cx="-6" cy="45" r="1.4"/><circle cx="6" cy="45" r="1.4"/></g>
      <path d="M-4 53q4 4 8 0" stroke="#803f37" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M-19 85v15m38-15v15" stroke={navy} strokeWidth="2" opacity=".25" />
    </g>
  );
}

export function AudienceIllustration({ title, category }: { title: string; category: Service["category"] }) {
  const symbol = audiences.find(([pattern]) => pattern.test(title))?.[1] ?? BriefcaseBusiness;
  const team = symbol === Users || symbol === Rocket;
  const creator = /creator|influencer/i.test(title);
  const web = category === "web-development";
  const design = category === "graphic-design";
  return (
    <svg className="audience-preview" viewBox="0 0 200 100" aria-hidden="true">
      <circle cx="89" cy="70" r="62" fill="#c2d9ff" />
      <circle cx="134" cy="59" r="35" fill="#d4d1ff" />
      {symbol === Store ? <>
        <rect x="93" y="30" width="88" height="66" rx="4" fill="white" />
        <rect x="105" y="48" width="31" height="32" rx="3" fill="#94b9ff" />
        <rect x="143" y="48" width="25" height="48" rx="3" fill={navy} />
        <path d="M90 35l8-19h78l8 19Z" fill="#ff9868" />
        {[0,1,2,3,4,5].map(i => <rect key={i} x={89+i*16} y="28" width="16" height="13" rx="5" fill={i%2 ? "white" : "#ff9868"} />)}
      </> : symbol === Building2 ? <>
        {[42,76,55].map((h,i) => <g key={h} transform={`translate(${89+30*i} ${94-h})`}>
          <rect width="30" height={h} rx="3" fill={[blue,navy,lilac][i]} />
          {Array.from({length: Math.floor(h/14)}, (_, j) =>
            <path key={j} d={`M6 ${10+j*13}h18`} stroke="#b6e8ff" strokeWidth="5" strokeDasharray="7 4" />)}
        </g>)}
      </> : symbol === Rocket ? <>
        <path d="M117 85Q162 75 163 40" stroke="white" strokeWidth="10" fill="none"/>
        <Rocket x="139" y="8" size="51" color={blue} fill="white" strokeWidth="1.6"/>
        <Star x="17" y="22" size="15" color={peach} fill={peach} />
      </> : symbol === AppWindow || symbol === ChartNoAxesCombined ? <>
        <Screen />
        {symbol === AppWindow
          ? <><rect x="87" y="33" width="72" height="25" rx="4" fill={lilac}/><path d="M95 41h44m-44 8h24" stroke="white" strokeWidth="3"/></>
          : <ChartNoAxesCombined x="96" y="28" size="47" color={blue} />}
      </> : (
        <g transform={team ? "translate(139 10)" : "translate(112 10)"}>
          <rect width="48" height="46" rx="12" fill="white" />
          {createElement(symbol, { x: 9, y: 8, size: 30, color: blue, strokeWidth: 1.7 })}
        </g>
      )}
      <Portrait x={team ? 55 : creator || symbol === UserRound ? 75 : 54} hair={creator ? "long" : web ? "short" : "bun"}
        skin={creator || design ? "#cb8059" : "#ffbd91"} shirt={design ? lilac : blue} />
      {team && <Portrait x={111} hair={web ? "bun" : "short"} skin={web ? "#ba714c" : "#f4a579"} shirt={web ? lilac : navy} />}
      {web ? <>
        <path d="M65 71h67l-5 26H70Z" fill={navy} />
        <path d="M62 97h74" stroke="white" strokeWidth="4" strokeLinecap="round" />
        <Code2 x="90" y="76" size="17" color="white" />
      </> : design ? <>
        <g transform="translate(95 76) rotate(-10)">
          {[blue, lilac, peach, "#72e2ce"].map((color, i) =>
            <rect key={color} x={i*13} width="15" height="25" rx="3" fill={color} stroke="white" strokeWidth="2" />)}
        </g>
        <PenTool x="20" y="13" size="22" color={blue} fill="white" />
      </> : category === "video-editing" ? <>
        <path d="M119 100l12-22 12 22" stroke={navy} strokeWidth="3" fill="none" />
        <rect x="109" y="59" width="44" height="26" rx="5" fill={navy} />
        <circle cx="131" cy="72" r="9" fill="white" />
        <circle cx="131" cy="72" r="6" fill={blue} />
        <circle cx="147" cy="65" r="2" fill="#ff8179" />
      </> : <>
        <rect x="116" y="63" width="49" height="27" rx="9" fill="white" />
        <Heart x="123" y="69" size="15" fill="#ff7394" color="#ff7394" />
        <path d="M143 74h15m-15 6h10" stroke={blue} strokeWidth="3" strokeLinecap="round" />
      </>}
    </svg>
  );
}

export function AudienceCards({ audience, category, prefix }: {
  audience: { title: string; description: string }[];
  category: Service["category"];
  prefix: string;
}) {
  return audience.map(({ title, description }) => {
    const copy = description || audienceCopy[category]?.[title];
    return (
      <ServiceCardLink title={title} className={`${prefix}__card audience-card`} key={title}>
        <div className={`${prefix}__card-top`}>
          <HoverArrow size={20} />
        </div>
        <AudienceIllustration title={title} category={category} />
        <h3>{title}</h3>
        {copy && <p>{copy}</p>}
      </ServiceCardLink>
    );
  });
}

export function CategoryVisual({ category }: { category: Service["category"] }) {
  const Icon = categories[category] ?? Layers;
  return (
    <svg className="service-category-art" viewBox="0 0 200 100" aria-hidden="true">
      <ServiceArtwork icon={Icon} />
    </svg>
  );
}

const blue = "#315cff";
const navy = "#203b78";
const lilac = "#9974fa";
const peach = "#ffb56d";

function Screen() {
  return <>
    <rect x="31" y="11" width="138" height="78" rx="8" fill="white" />
    <path d="M31 26h138" stroke="#dfebff" />
    {[40,47,54].map((x,i) => <circle key={x} cx={x} cy="19" r="2" fill={[peach,lilac,blue][i]} />)}
    <path d="M124 19h34" stroke="#d4e3ff" strokeWidth="4" strokeLinecap="round" />
  </>;
}

function Poster({ x, y, color }: { x: number; y: number; color: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width="53" height="72" rx="6" fill={color} />
    <circle cx="34" cy="25" r="13" fill={peach} />
    <path d="M5 44l15-24 16 24Z" fill="white" opacity=".9" />
    <path d="M8 55h36m-36 6h21" stroke="white" strokeWidth="3" />
  </g>;
}

// Use the same canvas and palette for the different types of work.
export function ServiceArtwork({ icon: Icon, design = false }: { icon: LucideIcon; design?: boolean }) {
  if (design && (Icon === Target || Icon === Megaphone)) return <>
    <rect x="25" y="16" width="150" height="68" rx="8" fill={Icon === Target ? navy : lilac} />
    <circle cx="134" cy="50" r="28" fill={peach} />
    {Icon === Target ? <ShoppingBag x="116" y="32" size="36" color={navy} fill="white" />
      : <Megaphone x="116" y="32" size="36" color={navy} fill="white" />}
    <path d="M39 34h57m-57 10h40" stroke="white" strokeWidth="5" />
    <rect x="39" y="57" width="36" height="12" rx="6" fill="#a6ebff" />
    <MousePointer2 x="63" y="60" size="22" fill="white" color={navy} />
  </>;
  switch (Icon) {
    case Clapperboard:
      return <>
        <rect x="28" y="12" width="144" height="76" rx="9" fill={navy} />
        <Clapperboard x="78" y="18" size="44" color="white" strokeWidth="1.6" />
        <path d="M40 72h24m4 0h45m4 0h43" stroke="#79caff" strokeWidth="9" />
        <path d="M89 62v20" stroke={peach} strokeWidth="3" />
      </>;
    case MessagesSquare:
    case Speech:
      return <>
        <rect x="32" y="13" width="102" height="44" rx="12" fill="white" />
        <circle cx="54" cy="35" r="12" fill={peach} />
        <path d="M74 31h47m-47 9h30" stroke="#99baff" strokeWidth="5" />
        <rect x="68" y="48" width="99" height="39" rx="11" fill={blue} />
        <path d="M79 63h38m-38 9h26" stroke="white" strokeWidth="4" />
        <Icon x="127" y="54" size="26" color="white" />
      </>;
    case Radio:
      return <>
        <Screen />
        {[0, 1, 2].map(i => <g key={i} transform={`translate(46 ${37 + 17*i})`}>
          <circle r="5" fill={[blue, lilac, peach][i]} />
          <path d="M12 0h56" stroke="#a9c8ff" strokeWidth="5" />
          <Check x="73" y="-6" size="14" color={blue} />
        </g>)}
        <circle cx="155" cy="65" r="25" fill={navy}/>
        <Radio x="138" y="48" size="34" color="white" />
      </>;
    case Code2:
    case Globe2:
    case MonitorSmartphone:
    case AppWindow:
    case Wrench:
      return <>
        <Screen />
        <rect x="39" y="33" width="73" height="48" rx="5" fill={Icon === Code2 ? navy : blue}/>
        {Icon === Code2 ? <Code2 x="56" y="37" size="40" color="white" /> :
          <path d="M41 77l23-30 13 16 11-11 22 25Z" fill="#9bbaff" />}
        <path d="M121 40h39m-39 9h30m-30 9h36" stroke="#b7cfff" strokeWidth="4" />
        <rect x="121" y="68" width="24" height="8" rx="4" fill={lilac} />
        {Icon === MonitorSmartphone ? <>
          <rect x="126" y="27" width="37" height="67" rx="6" fill={navy} />
          <rect x="129" y="31" width="31" height="55" rx="3" fill="#8fafff" />
          <path d="M133 64h22m-22 7h14" stroke="white" strokeWidth="3" />
        </> : Icon !== Code2 && <><circle cx="158" cy="72" r="21" fill="white" /><Icon x="141" y="55" size="34" color={navy} /></>}
      </>;
    case Database:
    case Server:
    case Plug:
      return <>
        <path d="M24 50h152" stroke={blue} strokeDasharray="4 4" strokeWidth="2"/>
        <AppWindow x="9" y="32" size="36" color={blue} fill="white" />
        <rect x="66" y="16" width="68" height="68" rx="15" fill={navy}/>
        <Icon x="78" y="28" size="44" color="#98eaff" strokeWidth="1.6" />
        {Icon === Database ? <Server x="155" y="32" size="36" color={blue} fill="white" /> :
          <Database x="155" y="32" size="36" color={blue} fill="white" />}
      </>;
    case CalendarDays:
      return <>
        <rect x="41" y="12" width="118" height="76" rx="8" fill="white" />
        <path d="M42 24h116" stroke={blue} strokeWidth="14" />
        {Array.from({length: 21}, (_, i) => <rect key={i} x={49+i%7*15} y={38+Math.floor(i/7)*15}
          width="11" height="11" rx="3" fill={i%5 ? "#d9e7ff" : lilac} />)}
        <Check x="134" y="56" size="37" color={navy} strokeWidth="3" />
      </>;
    case ChartNoAxesCombined:
    case Presentation:
      return <>
        <Screen />
        {[15,26,21,32,41].map((h,i) => <rect key={h} x={47+i*16} y={80-h} width="11" height={h} rx="2" fill={i%2 ? lilac : blue} />)}
        {Icon === Presentation ? <><path d="M85 89l-6 9m36-9 6 9" stroke={navy} strokeWidth="3" />
          <circle cx="142" cy="50" r="12" fill="none" stroke={peach} strokeWidth="6" strokeDasharray="60 15"/></> :
          <ArrowUpRight x="110" y="24" size="50" color={navy} />}
      </>;
    case Image:
    case PanelsTopLeft:
    case LayoutPanelTop:
      return <>
        {Icon === LayoutPanelTop ? <rect x="24" y="27" width="118" height="47" rx="6" fill={navy}/> :
          <Poster x={22} y={17} color={Icon === Image ? navy : lilac} />}
        {Icon === LayoutPanelTop ? <path d="M35 44h65m-65 12h41" stroke="white" strokeWidth="6"/> :
          <Poster x={74} y={9} color={blue} />}
        <Poster x={126} y={17} color={Icon === PanelsTopLeft ? navy : lilac} />
      </>;
    case Palette:
    case SwatchBook:
    case PenTool:
    case Shapes:
      return <>
        <rect x="32" y="13" width="136" height="74" rx="9" fill="white" />
        <rect x="43" y="23" width="56" height="54" rx="7" fill={Icon === PenTool ? navy : blue} />
        <Icon x="51" y="30" size="40" color="white" strokeWidth="1.6" />
        {Icon === Shapes ? <><Star x="112" y="21" size="26" color={peach} fill={peach} />
          <Heart x="133" y="49" size="22" color={lilac} fill={lilac}/></> :
          <><text x="111" y="48" fontWeight="800" fontSize="27" fill={navy}>Aa</text>
            {[blue,lilac,peach].map((c,i) => <circle key={c} cx={117+i*16} cy="66" r="7" fill={c} />)}</>}
      </>;
    default:
      return <>
        <circle cx="99" cy="50" r="44" fill="#b6cfff" />
        <rect x="62" y="14" width="74" height="72" rx="16" fill={blue}/>
        <Icon x="76" y="27" size="46" strokeWidth="1.6" color="white" />
        <rect x="27" y="22" width="40" height="28" rx="9" fill="white" />
        <Heart x="38" y="27" size="18" fill="#fe8198" color="#fe8198" />
        <rect x="125" y="54" width="48" height="29" rx="8" fill="white" />
        <path d="M134 75l10-9 7 4 12-10" stroke={lilac} strokeWidth="3" fill="none"/>
      </>;
  }
}
