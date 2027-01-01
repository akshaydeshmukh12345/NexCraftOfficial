import ServiceCardLink from "./ServiceCardLink";
import { ServiceArtwork } from "../../components/ServiceVisual";
import HoverArrow from "../../components/HoverArrow";
import { Clapperboard, Palette, Sparkles, Blocks } from "lucide-react";
import { offerings, type Preview } from "./serviceTopics";

export function VideoArtwork({ preview }: { preview: Preview }) {
  const landscape = <>
    <circle cx="136" cy="28" r="13" fill="#ffd595" />
    <path d="M22 73L77 22l32 34 19-14 52 32v20H22Z" fill="#719aff" />
    <path d="M22 88l46-31 28 14 50-24 36 32v15H22Z" fill="#315cff" />
  </>;
  switch (preview) {
    case "reel":
      return <>
        <rect x="76" y="5" width="48" height="90" rx="9" fill="#163471" />
        <svg x="79" y="9" width="42" height="82" viewBox="80 8 42 82" overflow="hidden">{landscape}</svg>
        <path d="M85 73h30m-26 5h22M48 36h21m-14 6h14m62 15h21m-21 6h13" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        <path d="M95 36v18l14-9Z" fill="white"/>
      </>;
    case "promo":
      return <>
        <rect x="32" y="12" width="136" height="76" rx="10" fill="#315cff"/>
        <circle cx="85" cy="50" r="31" fill="#759fff"/>
        <svg x="58" y="23" width="54" height="54" viewBox="0 0 24 24"><path fill="white" d="M6 6h12l2 15H4Z"/><path d="M9 8V5a3 3 0 0 1 6 0v3" stroke="#163471" strokeWidth="1.5" fill="none"/></svg>
        <path d="M116 36h38m-38 8h25" stroke="white" strokeWidth="4" strokeLinecap="round"/>
        <rect x="114" y="55" width="33" height="11" rx="5" fill="#ffd595"/>
        <Clapperboard x="14" y="53" width="40" height="40" fill="white" />
      </>;
    case "motion":
      return <>
        <path d="M20 72C65 -48 120 143 180 22" stroke="currentColor" strokeDasharray="4 4" fill="none"/>
        <circle cx="46" cy="36" r="17" fill="#315cff"/>
        <rect x="85" y="36" width="31" height="31" rx="5" transform="rotate(35 100 52)" fill="#9974fa"/>
        <path d="M135 76l13-32 21 27Z" fill="#ffaa68"/>
        <path d="M30 88h140" stroke="white" strokeWidth="3"/>
        {[46,100,148].map(x=><rect key={x} x={x-4} y="84" width="8" height="8" transform={`rotate(45 ${x} 88)`} fill="currentColor"/>)}
      </>;
    case "effects":
      return <>
        <rect x="22" y="9" width="156" height="82" rx="9" fill="#183677"/>
        <path d="M22 80L62 33l27 30 18-14 45 42H22Z" fill="#527aff"/>
        <path d="M103 9h24L91 91H67Z" fill="#9b88ff"/>
        <path d="M127 9h42a9 9 0 0 1 9 9v64a9 9 0 0 1-9 9H91Z" fill="#5e40d1"/>
        <path d="M127 9L91 91" stroke="white" strokeWidth="3"/>
        <Sparkles x="119" y="28" width="44" height="44" color="white"/>
        <path d="M42 22h32m-12 6h20m34 51h28" stroke="#92eaff" strokeWidth="3" strokeLinecap="round"/>
      </>;
    case "grading":
      return <>
        {landscape}
        <path d="M120 7h60v87H78Z" fill="#992ccc" opacity=".45" style={{mixBlendMode:"multiply"}}/>
        <path d="M120 7L78 94" stroke="white" strokeWidth="3"/>
        <Palette x="125" y="47" width="37" height="37" color="white"/>
      </>;
    case "audio":
      return (
        Array.from({length: 37}, (_, i) => {
          const h = 4 + Math.abs(Math.sin(i * .56) * Math.cos(i * .23)) * 32;
          return <path key={i} d={`M${10+i*5} ${50-h}v${2*h}`} stroke={i<22?"currentColor":"#829ffc"} strokeWidth="3" strokeLinecap="round"/>;
        })
      );
    case "social":
      return <>
        {[0,1,2].map(i => (
          <g key={i} transform={`translate(${18+i*57} ${i===1?10:20})`}>
            <rect width="50" height="70" rx="7" fill="white"/>
            <rect x="4" y="4" width="42" height="48" rx="4" fill={["#759fff","#315cff","#9974fa"][i]}/>
            <path d="M7 60h24" stroke="#b7ceff" strokeWidth="4" strokeLinecap="round"/>
          </g>
        ))}
        <path d="M95 28v20l15-10Z" fill="white"/>
      </>;
    case "timeline":
      return <>
        <rect x="22" y="12" width="156" height="76" rx="10" fill="#163471"/>
        {[34,80,126].map(x=><rect key={x} x={x} y="27" width="40" height="27" rx="4" fill={x===80?"#ffd595":"#719aff"}/>)}
        <path d="M34 66h83m4 0h45" stroke="#75dfeb" strokeWidth="9"/>
        <path d="M91 18v62" stroke="white" strokeWidth="2"/>
      </>;
  }
}

export default function OfferingCards({ details, prefix }: {
  details: string[];
  prefix: "nxc-web" | "nxc-smm" | "nxc-video" | "nxc-graphic";
}) {
  return details.map((line, index) => {
    const [title, description, tags] = line.split(" | ").map(part => part.trim());
    const [Icon, copy, labels] = offerings.get(title) ?? [Blocks, "", []];
    const chips = tags ? tags.split(",").map(tag => tag.trim()).filter(Boolean) : labels;
    return (
      <ServiceCardLink title={title} key={title} className={`${prefix}__card offering-card${index === 0 ? " is-featured" : ""}`}>
        <div className={`${prefix}__card-top`}>
          <Icon size={27} strokeWidth={1.5} />
        </div>
        <OfferingPreview title={title} design={prefix === "nxc-graphic"} />
        <h3>{title}</h3>
        {(description || copy) && <p>{description || copy}</p>}
        <div className={`${prefix}__tags`}>
          {chips.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <HoverArrow className={`${prefix}__card-arrow`} size={20} />
      </ServiceCardLink>
    );
  });
}

export function OfferingPreview({ title, design }: { title: string; design: boolean }) {
  const [Icon, , , preview] = offerings.get(title) ?? [Blocks];
  return (
    <svg aria-hidden="true" className="offering-preview" viewBox="0 0 200 100">
      {preview ? <VideoArtwork preview={preview} /> : <ServiceArtwork icon={Icon} design={design} />}
    </svg>
  );
}
