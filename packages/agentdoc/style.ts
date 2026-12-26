/**
 * The page's one stylesheet. Each design is drawn under its own letter (L the
 * label, M the map, O the overview), and S is what all three share below. The
 * switch is the three radio buttons at the top of the body: the checked one
 * shows its design. Every result is a shape as well as a color.
 */
import { FONTS } from "./fonts.js";

export const FONT_CSS = FONTS.map((f) => `@font-face{font-family:"${f.family}";font-weight:${f.weight};${f.stretch ? `font-stretch:${f.stretch};` : ""}font-display:swap;src:url(data:font/woff2;base64,${f.woff2}) format("woff2")}`).join("\n");

export const CSS = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#0B0B0B;font:400 16px/1.4 "Archivo",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
h1,h2,h3,h4,p,ul,ol,dl,dd{margin:0}
ul,ol{padding:0;list-style:none}
code{font:inherit}
.defs{position:absolute}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.pick{position:fixed;top:0;opacity:0;pointer-events:none}
.bar{background:#0B0B0B;color:#fff;font:600 16px/1 "Archivo",system-ui,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:10px 20px;flex-wrap:wrap;padding:9px max(20px,calc((100vw - 1240px)/2))}
.bar a{color:#fff;text-underline-offset:3px;padding:14px 0}
.picks{display:flex;gap:2px;background:#333;border-radius:9px;padding:3px}
.picks label{padding:14px 20px;border-radius:7px;cursor:pointer}
#ad-label:checked~.bar [for=ad-label],#ad-map:checked~.bar [for=ad-map],#ad-overview:checked~.bar [for=ad-overview]{background:#fff;color:#0B0B0B}
#ad-label:focus-visible~.bar [for=ad-label],#ad-map:focus-visible~.bar [for=ad-map],#ad-overview:focus-visible~.bar [for=ad-overview]{outline:3px solid #fff;outline-offset:2px}
.L,.M,.O{display:none}
#ad-label:checked~main .L,#ad-map:checked~main .M,#ad-overview:checked~main .O{display:block}
main{--ink:#0B0B0B;--soft:#4A4A4A;--line:#0B0B0B;--paper:#fff;--wash:#F1F1EF;--round:0;--side:20px;background:#FF6A3D;color:var(--ink);padding:36px 24px 44px;color-scheme:light}
#ad-map:checked~main{--ink:#0B1846;--soft:#3A4672;--line:#CDD4EA;--wash:#EEF1FB;--round:4px;--side:0;background:#fff;padding:0;font-family:"Schibsted Grotesk",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#ad-overview:checked~main{--ink:#14211F;--soft:#4F5F5C;--line:#DAD9D2;--wash:#F5F5F0;--round:50%;--side:0;background:var(--paper);padding:0;font-family:"Schibsted Grotesk",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main a{color:inherit;text-underline-offset:3px}
a:focus-visible,summary:focus-visible,.scroll:focus-visible{outline:3px solid currentColor;outline-offset:3px}
i{display:block;width:13px;height:13px;position:relative;flex:none;border-radius:var(--round)}
i.p{background:var(--ink)}
i.u{border:1.8px solid var(--soft)}
i.f{border-radius:0}
i.f::before,i.f::after{content:"";position:absolute;left:calc(50% - 1.5px);top:-4%;width:3px;height:108%;background:var(--ink);transform:rotate(45deg)}
i.f::after{transform:rotate(-45deg)}
mark{background:var(--ink);color:var(--paper);font-weight:700;padding:1px 7px 2px;white-space:nowrap}
.ql{display:grid;gap:5px}
.rest{color:var(--soft)}
.ns li{padding-left:16px;position:relative}
.ns li::before{content:"";position:absolute;left:0;top:.62em;width:8px;border-top:2px dotted currentColor}
.addr{display:flex;gap:8px;flex-wrap:wrap;align-items:stretch}
.addr code{user-select:all;overflow-wrap:anywhere;min-width:0;flex:1 1 260px}
.addr .go{flex:1 0 auto;display:flex;align-items:center;justify-content:center;font-weight:700;text-decoration:none;padding:0 18px;min-height:46px;white-space:nowrap}

.sheet{background:var(--paper);max-width:1240px;margin:0 auto;border:3px solid var(--ink);border-bottom:0;padding:14px 20px 0;line-height:1.3}
.L .head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,380px);gap:32px;align-items:end;border-bottom:16px solid var(--ink);padding-bottom:16px}
.L h1{font:900 clamp(54px,9.6vw,128px)/.94 "Archivo","Arial Narrow",Impact,sans-serif;font-stretch:75%;letter-spacing:-.025em;padding-top:8px;overflow-wrap:break-word}
.L h1.long{font-size:clamp(44px,6.4vw,84px);line-height:.96}
.L .lede{font-size:19px}
.L .by{margin-top:6px;font-weight:600}
.cols{columns:3 330px;column-gap:37px;column-rule:1.5px solid var(--ink)}
.b{padding-bottom:12px;break-inside:avoid}
.b h2{font:800 25px/1.08 "Archivo",Arial,sans-serif;font-stretch:88%;padding:12px 0 7px;border-bottom:6px solid var(--ink);break-after:avoid;overflow-wrap:break-word}
.b h2 small,.r dt small{display:block;font-weight:400;font-size:14.5px;line-height:1.3;font-stretch:100%}
.r{display:flex;gap:10px;align-items:baseline;padding:6px 0;border-bottom:1px solid var(--ink);break-inside:avoid}
.r dt{font-weight:700;flex:1 1 0;min-width:35%;overflow-wrap:break-word}
.r dd{text-align:right;max-width:62%;overflow-wrap:break-word}
.r>b{font-weight:600;font-size:14px;color:var(--soft);min-width:12px;text-align:right}
.r.in dt{font-weight:400;padding-left:16px}
.r.big dt{font-weight:800;font-size:20px}
.r.big dd{font:900 40px/1 "Archivo",Arial,sans-serif;font-stretch:75%}
.r.big small{font:600 16px/1 "Archivo",Arial,sans-serif}
.a{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:6px 0;border-bottom:1px solid var(--ink);break-inside:avoid;font-weight:700}
.m{display:grid;grid-template-columns:repeat(8,13px);gap:3px}
.key{display:flex;gap:7px 16px;flex-wrap:wrap;font-size:15px}
.L .key{padding:7px 0;border-bottom:1px solid var(--ink)}
.key span{display:flex;gap:6px;align-items:center}
.offers li{padding:6px 0;border-bottom:1px solid var(--ink);font-weight:700;break-inside:avoid}
.L .ns{padding-top:7px;display:grid;gap:4px}
.words{border-top:16px solid var(--ink);padding:12px 0 16px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px 28px;font-size:17px;line-height:1.35}
.words h3{font:800 17px/1.2 "Archivo",Arial,sans-serif;margin-bottom:5px}
.L .addr code,.L .addr span{font-weight:600;border:2px solid var(--ink);padding:11px 12px}
.L .addr .go{background:var(--ink);color:var(--paper)}

.wrap{max-width:1296px;margin:0 auto;padding:0 28px}
.stage{background:#1B3BC8;color:#fff;padding:34px 0 40px}
.M .head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px 60px;flex-wrap:wrap;padding-bottom:26px}
.M .head>div:first-child{flex:1 1 440px;min-width:0}
.M h1{font-weight:800;font-size:clamp(40px,5vw,60px);line-height:1;letter-spacing:-.035em;overflow-wrap:break-word}
.M .lede{font-size:20px;margin-top:10px;max-width:56ch}
.M .by{margin-top:6px}
.M .addr{background:#fff;color:var(--ink);border-radius:12px;padding:5px;font-size:17px;font-weight:600}
.M .addr code,.M .addr span{padding:11px 14px}
.M .addr code{flex:0 1 auto}
.M .addr .go{border-radius:8px;background:var(--ink);color:#fff}
.scroll{overflow-x:auto}
.map{display:block;width:100%;min-width:1000px;height:auto}
.map text{font:500 16.5px "Schibsted Grotesk",system-ui,sans-serif;fill:#3A4672}
.map .t{font-weight:700;font-size:19px;fill:#0B1846}
.map .n rect{fill:#fff}
.map .gap rect{fill:none;stroke:#fff;stroke-width:2.5;stroke-dasharray:3 7;stroke-linecap:round}
.map .gap text,.map .w,.map .wb,.map .me text{fill:#fff}
.map .wb{font-weight:700;font-size:19px}
.map .l{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.map .wide{stroke-width:5}
.map .dot{stroke-width:4;stroke-dasharray:.1 11}
.map .zone{fill:#3152E4}
.map .unsaid{stroke:#fff;stroke-width:2.5;stroke-dasharray:3 7;stroke-linecap:round}
.map .me rect{fill:#0B1846}
.map .me .t{font-size:28px;font-weight:800;letter-spacing:-.02em}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:26px 40px;padding:34px 0 30px}
.facts .all{grid-column:1/-1}
.facts .all ul{columns:4 230px;column-gap:32px;margin-top:10px}
.facts .all li{break-inside:avoid;padding-bottom:7px;font-weight:600}
.facts h2{font-weight:600;font-size:17px;color:var(--soft)}
.facts p{font-weight:800;font-size:42px;line-height:1.1;letter-spacing:-.03em;margin-top:3px}
.facts p.sm{font-size:21px;line-height:1.3;letter-spacing:0}
.facts small{font-weight:500;font-size:17px;letter-spacing:0}
.facts span,.scans span{display:block;color:var(--soft);margin-top:3px}
.line{font-size:18px;padding:0 0 22px}
.checks,.scans,.silent{border-top:2px solid var(--ink);padding:22px 0 28px}
.ch{display:flex;justify-content:space-between;align-items:baseline;gap:8px 30px;flex-wrap:wrap;margin-bottom:20px}
.ch h2,.scans h2,.silent h2{font-weight:700;font-size:24px;line-height:1.2;letter-spacing:-.015em}
.ch small{display:block;font-weight:400;font-size:16px;letter-spacing:0;color:var(--soft);margin-top:3px}
.M .key{gap:8px 20px;font-size:16px}
.M .key i{width:24px}
.M i{height:15px}
.M i.p{background:#1B3BC8}
.M i.f{border:2px solid var(--ink);border-radius:4px;background:repeating-linear-gradient(135deg,var(--ink) 0 4px,#fff 4px 8px)}
.M i.f::before,.M i.f::after{content:none}
.towers{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:14px;align-items:end}
.tw{display:grid;gap:10px}
.tw div{display:flex;flex-direction:column-reverse;gap:4px}
.tw i{width:auto}
.tw span{font-size:15px;line-height:1.2;font-weight:600;min-height:2.4em}
.scans{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px 32px;align-items:start}
.scans h3{font-weight:600;font-size:17px;color:var(--soft)}
.scans p{font-weight:700;font-size:21px;line-height:1.3}
.scans .no{border:2px dashed var(--soft);border-radius:12px;padding:9px 14px;margin:-11px 0}
.silent .ns{columns:3 260px;column-gap:32px;margin-top:12px}
.silent .ns li{break-inside:avoid;padding-bottom:6px}

.O{line-height:1.5}
.O .wrap{max-width:1160px}
.O h1,.O h2,.O h3,.deal dd,.also .p{font-family:"Space Grotesk","Schibsted Grotesk",system-ui,sans-serif}
.top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,370px);gap:30px 56px;align-items:end;padding:44px 0 38px}
.O h1{font-weight:700;font-size:clamp(44px,7vw,82px);line-height:.98;letter-spacing:-.035em;overflow-wrap:break-word}
.O .lede{margin-top:18px;font-size:22px;line-height:1.42;max-width:38ch}
.O .by{margin-top:14px;color:var(--soft)}
.reach{border-left:3px solid #F5BE2E;padding:2px 0 2px 20px;display:grid;gap:9px}
.reach h2{font-weight:600;font-size:17px;line-height:1.3}
.O .addr code,.O .addr span{background:var(--wash);padding:11px 12px;border-radius:6px;font-weight:500}
.O .addr .go{background:var(--ink);color:var(--paper);border-radius:6px}
sup{font:500 .62em/0 "Schibsted Grotesk",system-ui,sans-serif;letter-spacing:0;margin-left:.16em;vertical-align:super}
.reach sup,.also sup,.prose sup{font-size:.72em}
.desk{background:#F5BE2E;color:#14211F;border-radius:14px;padding:30px 36px 0;overflow:hidden}
.desk h2{font-weight:700;font-size:28px;line-height:1.15;letter-spacing:-.015em}
.scope{margin-top:6px;font-size:17px}
.flow{display:grid;grid-template-columns:minmax(0,1fr) 84px minmax(0,1fr);gap:20px;align-items:start;padding:22px 0 30px}
.flow h3{font-weight:600;font-size:17px;margin-bottom:16px}
.papers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px 18px}
.papers svg{display:block;width:100%;max-width:118px;height:auto;overflow:visible;filter:drop-shadow(0 5px 9px rgba(80,55,0,.26))}
.papers b{display:block;margin-top:13px;font-weight:600;line-height:1.25;overflow-wrap:break-word}
.papers span{display:block;font-size:15px;line-height:1.35;margin-top:2px}
.desk .rest{color:inherit;margin-top:14px}
.arrow{justify-self:center;width:84px;margin-top:86px}
.desk>.scope:not(h2+.scope){padding-bottom:18px}
.deal{display:flex;flex-wrap:wrap;margin:0 -36px;border-top:1.5px solid #B98500}
.deal div{flex:1 1 220px;padding:18px 36px 20px;box-shadow:-1.5px 0 0 #B98500}
.deal dt{font-size:15px}
.deal dd{font-weight:700;font-size:27px;line-height:1.15;letter-spacing:-.02em;margin-top:2px}
.deal small{font:500 16px/1.2 "Schibsted Grotesk",system-ui,sans-serif;letter-spacing:0}
.deal .h{font:400 15px/1.35 "Schibsted Grotesk",system-ui,sans-serif;letter-spacing:0;margin-top:5px}
.also{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 28px;align-items:center;border:1.5px solid var(--line);border-radius:14px;padding:18px 26px;margin-top:14px}
.also h3{font-weight:600;font-size:20px;line-height:1.25}
.also p{color:var(--soft);margin-top:3px}
.also .p{font-weight:700;font-size:22px;line-height:1.1}
.also .p small{font:500 15px/1.2 "Schibsted Grotesk",system-ui,sans-serif}
.also.many{grid-template-columns:minmax(0,1fr)}
.also.many small{font:400 15px/1.3 "Schibsted Grotesk",system-ui,sans-serif;color:var(--soft);margin-left:10px}
.also.many ul{columns:3 260px;column-gap:32px}
.also.many li{break-inside:avoid;padding-bottom:6px}
.body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,390px);gap:40px 64px;padding:44px 0;align-items:start}
.body.alone{grid-template-columns:minmax(0,1fr)}
.prose{font-size:19px;display:grid;gap:12px;max-width:38em}
.prose>p:not(:first-child){margin-top:6px}
.prose .ql{padding-left:18px;border-left:3px solid var(--line)}
.panel{display:grid;gap:26px}
.panel h2,.gapbox h2{font-weight:600;font-size:19px;line-height:1.2;margin-bottom:10px}
.dots{display:grid;grid-template-columns:repeat(25,minmax(0,1fr));gap:6px 4px;margin-bottom:12px}
.dots i{width:auto;height:auto;aspect-ratio:1}
.tally{display:flex;gap:6px 20px;flex-wrap:wrap}
.tally span{display:flex;align-items:center;gap:6px;white-space:nowrap}
.tally b{font:700 20px/1 "Space Grotesk",system-ui,sans-serif}
.one{margin-top:7px;color:var(--soft)}
.sc{display:grid;gap:9px}
.sc div{display:flex;justify-content:space-between;gap:16px}
.sc small{display:block;font-size:14.5px;color:var(--soft)}
.sc dd{font-weight:600;text-align:right}
.gapbox{border:1.5px dashed var(--soft);border-radius:10px;padding:15px 18px 16px;margin-top:10px}
.gapbox .ns{columns:2 220px;column-gap:28px;font-size:16px}
.gapbox .ns li{break-inside:avoid;padding-bottom:4px}

.base{background:var(--paper);max-width:1240px;margin:0 auto;padding:0 var(--side) 14px}
#ad-label:checked~main .base{border:3px solid var(--ink);border-top:0}
#ad-map:checked~main .base{max-width:1296px;padding:0 28px 40px}
#ad-overview:checked~main .base{max-width:1160px;padding:0 28px 40px}
.S details{border-top:1.5px solid var(--line)}
.S>.base>details>summary{cursor:pointer;padding:14px 0;font-weight:700;font-size:17px;min-height:44px}
.names{columns:4 220px;column-gap:32px;padding:4px 0 14px}
.names section{break-inside:avoid;padding-bottom:18px}
.names h3{font-size:16px;line-height:1.3;margin-bottom:6px}
.names ul{display:grid;gap:5px;font-size:15px;line-height:1.35}
.names li{display:grid;grid-template-columns:13px minmax(0,1fr);gap:9px}
.names i{height:13px;margin-top:3px}
.notices{background:#0B0B0B;color:#fff;max-width:1240px;margin:0 auto 20px;padding:14px 20px;font-size:17px;line-height:1.4;display:grid;gap:6px}
.notices p{padding-left:30px;position:relative;font-weight:600}
.notices p::before{content:"!";position:absolute;left:0;top:1px;width:20px;height:20px;line-height:20px;text-align:center;font-size:15px;font-weight:800;background:#fff;color:#0B0B0B;border-radius:3px}
#ad-map:checked~main .notices,#ad-overview:checked~main .notices{max-width:none;margin:0;padding:14px max(28px,calc((100vw - 1240px)/2))}
.part{padding-bottom:4px}
.part ul{list-style:disc;padding:0 0 12px 20px}
.part .note{padding-bottom:8px}
.part pre{margin:0 0 14px;padding:14px;background:var(--wash);overflow-x:auto;font:14px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.pkg{padding:14px 0;font-size:17px;border-top:1.5px solid var(--line)}
.bands{padding-bottom:12px;line-height:1.5}
.band{border-top:1px solid var(--line)}
.band:first-child{border-top:0!important}
.band>summary{cursor:pointer;padding:12px 0;min-height:44px}
.band h2{display:inline;font-size:17px}
.band .from{color:var(--soft);font-size:15px;margin-left:10px}
.band .body{display:block;padding:0 0 16px 16px}
.bands h4{margin:14px 0 5px;font-size:16px}
.bands p{margin:8px 0;max-width:80ch}
.bands ul,.bands ol{padding-left:20px;list-style:disc;margin:6px 0}
.bands ol{list-style:decimal}
.bands table{border-collapse:collapse;width:100%;margin:8px 0;font-size:15px;display:block;overflow-x:auto}
.bands th,.bands td{text-align:left;vertical-align:top;padding:6px 14px 6px 0;border-bottom:1px solid var(--line)}
.bands th{color:var(--soft);font-weight:600}
.bands code{font:14px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow-wrap:anywhere}
.offering{border-top:1px solid var(--line);padding:8px 0}
.offering>summary{cursor:pointer;font-weight:600;min-height:32px}
.tag{display:inline-block;background:var(--wash);border-radius:4px;padding:0 6px;font-size:14px;font-weight:500}
.note{color:var(--soft);font-size:15px}
footer{border-top:1.5px solid var(--line);padding-top:12px;font-size:14.5px;line-height:1.5;display:flex;justify-content:space-between;gap:12px 40px;flex-wrap:wrap}
footer ol{list-style:decimal;padding-left:20px}

@media (max-width:900px){
.L .head,.top,.body{grid-template-columns:minmax(0,1fr)}
.words{grid-template-columns:minmax(0,1fr)}
.flow{grid-template-columns:minmax(0,1fr)}
.arrow{transform:rotate(90deg);justify-self:start;width:56px;margin:0 0 0 20px}
.towers{grid-template-columns:minmax(0,1fr);gap:9px}
.tw{grid-template-columns:130px minmax(0,1fr);align-items:center}
.tw div{order:2;flex-direction:row}
.tw i{width:20px}
.tw span{min-height:0}
}
@media (max-width:560px){
main{padding:14px 10px;--side:12px}
.sheet{padding:10px 12px 0}
.bar{padding:8px 12px}
.picks label{padding:14px 13px}
.wrap,#ad-map:checked~main .base,#ad-overview:checked~main .base{padding-left:18px;padding-right:18px}
.desk{padding:24px 20px 0}
.deal{margin:0 -20px}
.deal div{padding:13px 20px;flex-basis:100%;box-shadow:0 -1.5px 0 #B98500}
.papers{gap:16px 12px}
.also{grid-template-columns:minmax(0,1fr);padding:16px 18px}
.O .lede{font-size:20px}
}
@media (prefers-color-scheme:dark){
#ad-overview:checked~main{--paper:#10191C;--ink:#E9F0EE;--soft:#A7B6B2;--line:#2F4046;--wash:#18252B;color-scheme:dark}
}
.embed{background:none}
.embed .bar{border-radius:10px 10px 0 0;padding:6px 14px}

@media print{.bar{display:none}main{background:none!important;padding:0!important}}
`;
