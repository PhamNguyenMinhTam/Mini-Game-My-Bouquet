import React, {memo} from 'react';
import {Blossom} from '../pixel-art.jsx';
const landscape = [-480, -320, -160, 0, 160, 320, 480, 640, 800];
const stars = landscape.flatMap((origin, index) => [
  [origin + 48, -108 + index % 4 * 13, 1],
  [origin + 106, -65 - index % 3 * 13, 3],
  [origin + 152, -52 + index % 3 * 9, 1],
  [origin + 18, -22 + index % 3 * 15, 2],
  [origin + 80, 17 + index % 4 * 8, 1],
  [origin + 137, -11 + index % 4 * 14, 3],
]);

function Cottage() {
 return <svg className="title-cottage" viewBox="0 0 320 210" role="img" aria-labelledby="title-cottage-description" shapeRendering="crispEdges">
 <title id="title-cottage-description">Căn nhà nhỏ và cô bé vẫy tay giữa vườn hoa</title>
 <path d="M-3000 -3000H3320V210H-3000Z" fill="var(--scene-sky)"/>
 <path d="M-3000 70H3320V132H-3000Z" fill="var(--scene-horizon)"/>
 <path d="M-3000 132H3320V3200H-3000Z" fill="var(--scene-ground)"/>
 <g className="scene-extension-clouds cottage-clouds" fill="var(--scene-cloud)" stroke="var(--scene-cloudEdge)">
   {landscape.filter(x => x < 0 || x >= 320).map((x, i) =>
     <path key={x} transform={`translate(${x} ${i % 3 * 18 - 14})`} d="M31 34H49V27H67V31H81V38H93V44H31Z"/>)}
 </g>
 <g className="night-sky" fill="var(--scene-sparkle)" aria-hidden="true">
   {stars.map(([x, y, size], index) => <path key={x} className="night-star"
     style={{animationDelay: `${-(index % 9) * .53}s`}} transform={`translate(${x} ${y})`}
     d={size === 3 ? 'M0-3H1V-1H3V1H1V3H0V1H-2V-1H0Z' : `M0 0h${size}v${size}H0Z`}/>)}
 </g>
 <g stroke="var(--scene-treeEdge)" strokeWidth="1.4">
   {landscape.filter(x => x < 0 || x >= 320).map((x, index) =>
     <g key={x} transform={`translate(${x} 0)`}>
       <path d="M12 138V104H19V93H29V85H51V91H63V107H73V143Z" fill="var(--scene-tree)"/>
       <path d="M58 143V117H70V106H91V100H106V108H121V123H132V143Z" fill="var(--scene-treeLight)"/>
       <path d="M-7 145V131H10V124H27V130H43V145ZM103 144V131H117V124H143V131H162V144Z" fill="var(--scene-bush)"/>
       <path d="M34 146V129M92 149V132" fill="none"/>
       <g className="title-flower" style={{transformOrigin: '51px 191px', animationDelay: `${-index*.43}s`}}>
         <path d="M51 169V191M51 184H43V180" fill="none" stroke="var(--scene-stem)"/>
         <Blossom id={[3,0,1,10,16,7][index % 6]} x={42} y={155} scale={.75}/>
       </g>
       <path d="M12 187h6v2h-6ZM104 192h9v2h-9ZM135 169h6v2h-6Z" fill="var(--scene-grass)" stroke="none"/>
       <path d="M19 166h3v-3h3v3h3v3h-3v3h-3v-3h-3ZM114 180h3v-3h3v3h3v3h-3v3h-3v-3h-3Z"
         fill="var(--scene-sparkle)" stroke="none"/>
     </g>)}
 </g>
 <g className="cottage-clouds" fill="var(--scene-cloud)" stroke="var(--scene-cloudEdge)"><path d="M24 36H31V29H45V33H54V40H61V47H24Z"/><path d="M245 52H252V43H267V47H276V55H283V61H245Z"/></g>
 <g className="day-sky"><path className="cottage-sun" d="M268 21H282V25H287V39H282V43H268V39H263V25H268Z" fill="var(--scene-sun)"/></g>
 <g className="night-sky">
   <path d="M260 20H264V16H285V20H290V43H286V48H264V44H260Z" fill="var(--scene-sun)" opacity=".12"/>
   <path d="M270 21H280V24H275V28H272V35H276V38H284V34H288V40H284V43H271V40H266V35H264V28H267V24H270Z"
     fill="var(--scene-sun)"/>
 </g>
 <g stroke="var(--scene-treeEdge)" strokeWidth="2"><path d="M45 138V70H55V56H81V64H95V137Z" fill="var(--scene-tree)"/><path d="M225 140V80H231V63H259V73H270V138Z" fill="var(--scene-treeLight)"/></g>
 <g fill="var(--scene-bush)"><path d="M0 120h18v-8h29v14h31v15H0ZM266 122h19v-12h35v34h-54Z"/></g>
 <path d="M61 107H260V157H61Z" fill="var(--scene-hedge)"/>
 <g fill="var(--scene-smoke)" className="chimney-smoke">{[0,1,2].map(i=><path key={i} className="smoke-puff" style={{animationDelay:`${-i*1.8}s`}} d="M224 43h3v-3h7v3h3v6h-13Z"/>)}</g>
 <path d="M221 52H239V86H221Z" fill="var(--scene-chimney)" stroke="#654f59" strokeWidth="2"/><path d="M218 50H241V56H218Z" fill="var(--scene-chimneyCap)" stroke="#654f59"/>
 <path d="M84 87L158 31L237 90V160H84Z" fill="var(--scene-wall)" stroke="#55485d" strokeWidth="3"/>
 <path d="M71 91V83H82V75H93V67H104V59H116V50H128V42H140V34H153V26H165V33H176V41H188V50H200V59H212V68H224V77H237V85H246V97H232L159 45L85 99H71Z" fill="var(--scene-roof)" stroke="#59465b" strokeWidth="2"/>
 <g fill="var(--scene-tile)"><path d="M117 61h11v3h-11ZM141 44h12v3h-12ZM180 49h9v3h-9ZM204 69h10v3h-10ZM88 83h10v3H88Z"/></g>
 <path d="M84 84L159 32L234 86" fill="none" stroke="var(--scene-roofLight)" strokeWidth="3"/>
 <path d="M92 98L159 51L225 99" fill="none" stroke="var(--scene-gable)" strokeWidth="3"/>
 <g className="night-sky" fill="var(--scene-window)" fillOpacity=".22">
   <path d="M139 64H178V103H139ZM95 108H134V145H95ZM187 108H226V145H187Z"/>
   <path d="M145 151H176L185 174H135Z"/>
 </g>
 <path d="M144 69H173V98H144Z" fill="var(--scene-window)" stroke="#8e695f" strokeWidth="3"/><path d="M158 71V96M146 83H171" stroke="var(--scene-mullion)" strokeWidth="2"/>
 <path d="M86 142h56v14H86ZM179 144h56v12h-56Z" fill="var(--scene-foundation)"/><g fill="var(--scene-brick)"><path d="M90 145h11v3H90ZM111 151h16v3h-16ZM193 147h13v3h-13ZM215 152h16v3h-16Z"/></g>
 <path d="M100 113H129V140H100ZM192 113H221V140H192Z" fill="var(--scene-window)" stroke="#997267" strokeWidth="3"/><path d="M114 114V139M206 114V139M101 127H128M193 127H220" stroke="var(--scene-mullion)" strokeWidth="2"/>
 <path d="M145 111H176V161H145Z" fill="var(--scene-doorway)" stroke="#66506b" strokeWidth="2"/>
 <g className="welcome-girl">
  <path d="M150 151h21v10h-21Z" fill="#e98cac"/><path d="M158 150h6v5h-6Z" fill="#ffdab3"/>
  <path d="M149 133v-8h4v-4h14v3h5v8h2v18h-7v-4h-14v4h-6v-17Z" fill="#e0aa47" stroke="#846039" strokeWidth="1"/>
  <path d="M153 132h15v13h-3v4h-9v-4h-3Z" fill="#ffe0b7"/>
  <path d="M151 132v-5h5v-3h9v3h4v7h-4v-4h-4v3h-5v2h-5Z" fill="#ffe18b"/><path d="M149 134h3v13h-3ZM168 132h3v16h-3Z" fill="#f3c75e"/>
  <g className="girl-eyes" fill="#71482f"><path d="M155 137h2v3h-2ZM164 137h2v3h-2Z"/></g>
  <g className="girl-smile-eyes" fill="none" stroke="#71482f" strokeWidth="1"><path d="M154 139v-1h3v1M163 139v-1h3v1"/></g>
  <path d="M153 142h3v2h-3ZM165 142h3v2h-3Z" fill="#f1a29b"/><path d="M159 143v2h3v-2" fill="#c46f78"/>
  <g className="girl-wave"><path d="M171 155h4v-10h-1v-5h2v-3h2v2h2v6h-2v12h-7Z" fill="#ffdab3" stroke="#bd896f" strokeWidth=".6"/><path d="M169 153h6v7h-6Z" fill="#ec9dba"/></g>
 </g>
 <g className="cottage-door"><path d="M145 111H176V161H145Z" fill="var(--scene-door)" stroke="#66506b" strokeWidth="2"/><path d="M150 117H171V137H150Z" fill="var(--scene-doorTop)"/><path d="M150 142h13v14h-13Z" fill="var(--scene-doorBase)"/><path d="M167 145H170V148H167Z" fill="#fff3ab"/></g>
 <path d="M81 157H239V164H81ZM137 164H182V171H137Z" fill="var(--scene-step)" stroke="#766252"/>
 <path d="M143 173H178V181H188V190H203V200H211V210H117V201H127V189H136V180H143Z" fill="var(--scene-path)"/>
 <g fill="var(--scene-grass)">{Array.from({length:24},(_,i)=><path key={i} d={`M${8+i*13} ${180+i%3*6}h5v2h-5Z`}/>)}</g>
 <g stroke="var(--scene-stem)" strokeWidth="2">{[27,54,79,246,275,300].map((x,i)=><g key={x} className="title-flower" style={{transformOrigin:`${x}px 191px`,animationDelay:`${-i*.55}s`}}><path d={`M${x} 155V191`} fill="none"/><path d={`M${x} 178h-7v-5h5v3h2`} fill="var(--scene-leaf)"/><Blossom id={[3,0,1,10,16,7][i]} x={x-11} y={146+(i%2)*5} scale={.85}/></g>)}</g>
 <path d="M-3000 201H3320V210H-3000Z" fill="var(--scene-stream)"/><g className="stream-ripples" fill="var(--scene-ripple)">{Array.from({length:18},(_,i)=><rect key={i} x={i*24-48} y={203+i%2*4} width={8+i%3*3} height="1"/>)}</g><path d="M-3000 199H3320" stroke="var(--scene-bank)" strokeWidth="3"/>
 <g fill="var(--scene-grass)">
   {Array.from({length:44},(_,i)=><path key={i} d={`M${-408 + i * 27} ${220 + i % 6 * 12}h3v4h3v-3h2v5h-8Z`}/>)}
 </g>
 <g fill="var(--scene-path)">
   <path d="M151 218h17v3h4v3h-24v-3h3ZM139 236h14v3h5v3h-22v-3h3ZM166 251h16v3h3v3h-22v-3h3Z"/>
 </g>
 <g className="twinkles" fill="var(--scene-sparkle)"><path d="M28 83h3v4h4v3h-4v4h-3v-4h-4v-3h4ZM288 104h2v3h3v2h-3v3h-2v-3h-3v-2h3Z"/></g>
 </svg>;
}

export default memo(Cottage);
