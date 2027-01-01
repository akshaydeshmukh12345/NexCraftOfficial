import { AppWindow, Check, Clapperboard, Code2, Database, Heart, MousePointer2, Server, ShoppingBag, Smartphone } from "lucide-react";
import { OfferingPreview, VideoArtwork } from "./OfferingCards";
import { offerings } from "./serviceTopics";

const navy = "#142855";
const blue = "#315cff";
const mint = "#79e3da";
const peach = "#ffc58a";

function Landscape() {
  return <>
    <rect width="160" height="80" fill="#c0e2ff"/>
    <circle cx="106" cy="27" r="20" fill={peach}/>
    <path d="M0 45L29 21l32 22 18-16 43 17 38-19v55H0Z" fill="#7297ed"/>
    <path d="M0 35l56 15 33-14 35 16 36-9v37H0Z" fill="#3658bb"/>
    <path d="M0 53h160v27H0Z" fill="#60c5df"/>
    <path d="M94 55h20m-15 4h24m-32 4h19" stroke="#f8faff" strokeWidth="1.5"/>
    <path d="M0 40l19 16 39 10 35 14H0ZM160 54l-23 10-17 16h40Z" fill={navy}/>
  </>;
}

function Device({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="4" fill={navy}/>
      <rect x="2" y="2" width={w-4} height={h-4} rx="2" fill="white"/>
      <circle cx="7" cy="7" r="2" fill={blue}/>
      <path d={`M${w-13} 7h7`} stroke={blue} strokeWidth="1.5"/>
      <svg x="4" y="12" width={w-8} height={h-28} viewBox="0 0 160 80" preserveAspectRatio="xMidYMid slice">
        <Landscape />
      </svg>
      <rect x="5" y={h-12} width={(w-10)*.52} height="3" rx="1.5" fill="#adc1e7"/>
      <rect x={w*.64} y={h-13} width={w*.24} height="6" rx="2" fill={blue}/>
    </g>
  );
}

function WebScene({ title }: { title: string }) {
  switch (title) {
    case "Responsive Web Design":
      return <>
        <path d="M97 70v13M78 85h38" stroke={navy} strokeWidth="5" strokeLinecap="round"/>
        <Device x={38} y={9} w={118} h={65} />
        <Device x={13} y={25} w={53} h={66} />
        <Device x={141} y={35} w={31} h={54} />
      </>;
    case "Custom Website Development":
      return <>
        <Device x={32} y={7} w={134} h={84}/>
        <rect x="9" y="21" width="49" height="47" rx="5" fill="white" stroke="#c3d5ff"/>
        <path d="M15 30h36m-36 6h23" stroke={navy} strokeWidth="3"/>
        <path d="M15 44h32m-32 4h35" stroke="#b3c8f8" strokeWidth="2"/>
        <rect x="15" y="54" width="19" height="7" rx="3" fill={blue}/>
        <MousePointer2 x="29" y="55" size="14" fill="white" color={navy}/>
        <rect x="141" y="33" width="44" height="28" rx="6" fill={blue}/>
        <Code2 x="152" y="36" size="22" color="white"/>
      </>;
    case "Frontend Development":
      return <>
        <rect x="14" y="16" width="102" height="67" rx="6" fill={navy}/>
        <Code2 x="21" y="21" size="13" color={mint}/>
        {[48,32,51,24,43,30].map((w,i) =>
          <path key={w} d={`M${24+i%3*5} ${40+i*7}h${w}`} stroke={[peach,mint,"#93aaff"][i%3]} strokeWidth="3" strokeLinecap="round"/>)}
        <rect x="90" y="9" width="86" height="76" rx="7" fill="white"/>
        <circle cx="106" cy="25" r="7" fill="#9fbaff"/>
        <path d="M119 23h44m-44 5h28" stroke="#8ea9db" strokeWidth="3"/>
        <rect x="99" y="40" width="68" height="13" rx="3" fill="#eff5ff" stroke="#c8d9ff"/>
        <Check x="154" y="41" size="11" color={blue}/>
        <rect x="99" y="61" width="40" height="14" rx="4" fill={blue}/>
        <MousePointer2 x="126" y="66" size="16" color={navy} fill="white"/>
        <rect x="147" y="64" width="20" height="9" rx="5" fill="#0aa581"/>
        <circle cx="162" cy="68.5" r="3" fill="white"/>
      </>;
    default:
      return <>
        <path d="M31 50H169M100 22V77" stroke={blue} strokeWidth="1.6" strokeDasharray="3 3"/>
        {[AppWindow,Server,Database].map((Icon,i) =>
          <g key={i} transform={`translate(${12+i*63} 29)`}>
            <rect width="48" height="42" rx="7" fill={i===1?navy:"white"}/>
            <Icon x="12" y="5" size="24" color={i===1?mint:blue} strokeWidth="1.6"/>
            <text x="24" y="36" textAnchor="middle" fontSize="5" fontWeight="700" fill={i===1?"white":navy}>
              {["Client","API server","Database"][i]}
            </text>
          </g>)}
        <rect x="74" y="8" width="52" height="13" rx="5" fill={blue}/>
        <text x="100" y="17" textAnchor="middle" fill="white" fontSize="6">Validation</text>
        <rect x="76" y="78" width="48" height="13" rx="5" fill="white"/>
        <text x="100" y="87" textAnchor="middle" fill={navy} fontSize="6">Business rules</text>
      </>;
  }
}

function EditingScene({ title }: { title: string }) {
  const preview = offerings.get(title)?.[3] ?? "timeline";
  return <>
    <rect x="11" y="6" width="178" height="88" rx="6" fill="#102042"/>
    <path d="M12 68h176" stroke="#3c517c"/>
    <svg x="19" y="12" width="115" height="51" viewBox="0 0 200 100">
      {preview === "timeline" || preview === "reel"
        ? <svg width="200" height="100" viewBox="0 0 160 80"><Landscape /></svg>
        : <VideoArtwork preview={preview}/>}
    </svg>
    {preview === "reel" ? <>
      <rect x="123" y="8" width="47" height="84" rx="6" fill="white"/>
      <svg x="126" y="12" width="41" height="75" viewBox="0 0 160 80" preserveAspectRatio="xMidYMid slice">
        <Landscape/>
      </svg>
      <path d="M142 34v14l11-7Z" fill="white"/>
      <path d="M132 67h28m-23 5h18" stroke="white" strokeWidth="3"/>
      <Heart x="156" y="49" size="7" fill="white" color="white"/>
      <Smartphone x="172" y="14" size="12" color={mint}/>
    </> : <>
      <rect x="139" y="13" width="41" height="51" rx="4" fill="#263e69"/>
      {preview === "promo" ? <><ShoppingBag x="149" y="17" size="21" color={peach}/>
        <Clapperboard x="149" y="40" size="20" color="white"/></> :
        [0,1,2,3,4].map(i=><g key={i}>
          <path d={`M145 ${21+i*9}h28`} stroke="#87a4df" strokeWidth="1.5"/>
          <circle cx={149+(i*7)%19} cy={21+i*9} r="2.5" fill={i%2?peach:mint}/>
        </g>)}
    </>}
    <path d="M19 72h99" stroke="#819ed9" strokeDasharray="1 4" />
    <path d="M19 78h26m3 0h40m3 0h27" stroke="#729aff" strokeWidth="6"/>
    <path d="M19 86h56m3 0h40" stroke={mint} strokeWidth="4"/>
    <path d="M66 69v21" stroke={peach} strokeWidth="1.6"/>
  </>;
}

export default function TopicArtwork({ title, design }: { title: string; design: boolean }) {
  const webScene = ["Custom Website Development", "Frontend Development", "Responsive Web Design", "Backend Development"].includes(title);
  if (!webScene && !offerings.get(title)?.[3]) return <OfferingPreview title={title} design={design} />;
  return <svg className="offering-preview" viewBox="0 0 200 100" aria-hidden="true">
    {webScene ? <WebScene title={title}/> : <EditingScene title={title}/>}
  </svg>;
}
