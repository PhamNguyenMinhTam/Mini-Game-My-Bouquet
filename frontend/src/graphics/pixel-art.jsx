import {vaseProfiles, TABLETOP_Y, TABLE_ANCHORS, windowLightAnchor} from './scene/sceneGeometry.js';
import {PatternFill, WallPattern, vaseMotifs} from './scene/RoomPatterns.jsx';
import ExtraSideItem from './scene/ExtraSideItem.jsx';
import RoomWindow from './scene/RoomWindow.jsx';
import {CareScene, OlderLeaf, fallenLeafPosition} from './scene/CareScene.jsx';
import {RoomDecoration, RoomShelves, RoomTable} from './scene/RoomFurniture.jsx';
import {FlowerArt} from './sprites/FlowerArt.jsx';
import BouquetRenderer from './bouquet/BouquetRenderer.jsx';
import {SCENE_WIDTH, SCENE_HEIGHT, vaseGeometry, bouquetPlacements, carePlacement, stemJoint} from './bouquet/arrangementEngine.js';
import React, {useRef,useId} from 'react';
import {sprites} from './sprites/flowerSprites.js';
import legacyFlowers from '../features/flowers/flowers.json' with {type:'json'};
import {vaseColors,wallColors} from '../config/customization.js';
import {arrangementDefaults,flowerIds} from '../features/bouquet/utils/arrangement.js';

const glyphs={M:['10001','11011','10101','10101','10001','10001','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],B:['11110','10001','10001','11110','10001','10001','11110'],O:['01110','10001','10001','10001','10001','10001','01110'],U:['10001','10001','10001','10001','10001','10001','01110'],Q:['01110','10001','10001','10001','10101','10010','01101'],E:['11111','10000','10000','11110','10000','10000','11111'],T:['11111','00100','00100','00100','00100','00100','00100']};
export function PixelTitle(){const uid=useId().replaceAll(':',''),text='MY BOUQUET';const cells=[...text].flatMap((c,i)=>(glyphs[c]||[]).flatMap((row,y)=>[...row].flatMap((v,x)=>v==='1'?[{x:i*6+x,y}]:[])));return <svg className="pixel-title" viewBox="-2 -2 64 13" role="img" aria-label="My Bouquet" shapeRendering="crispEdges"><defs><linearGradient id={uid} x1="0" y1="0" x2="0" y2="7" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fff2cf"/><stop offset=".32" stopColor="#f9abc7"/><stop offset="1" stopColor="#c26998"/></linearGradient></defs><g fill="#53374f" stroke="#53374f" strokeWidth=".7" transform="translate(.7 1.2)">{cells.map((p,i)=><rect key={i} {...p} width="1" height="1"/>)}</g><g fill={`url(#${uid})`} stroke="#765069" strokeWidth=".12">{cells.map((p,i)=><rect key={i} {...p} width="1" height="1"/>)}</g><g className="logo-glints" fill="#fffce6"><path d="M2 0h1v1H2zM18 0h2v.4h-2zM30 0h2v.4h-2zM48 0h2v.4h-2z"/></g></svg>}
const iconPaths={
 bell:'M7 0H10V2H12V4H14V11H16V13H1V11H3V4H5V2H7ZM6 14H11V16H6Z',
 flower:'M6 1H10V5H14V9H10V13H6V9H2V5H6ZM7 13H9V16H7Z',
 heart:'M1 3H6V5H8V3H13V5H15V10H13V12H11V14H5V12H3V10H1Z',
 book:'M1 2H7V3H9V2H15V14H9V15H7V14H1ZM7 4H9V13H7Z',
 home:'M0 7L8 0L16 7H14V15H10V10H6V15H2V7Z',
 water:'M7 0H9V3H11V6H13V12H11V14H5V12H3V6H5V3H7Z',
 sun:'M6 0H10V2H6ZM6 14H10V16H6ZM0 6H2V10H0ZM14 6H16V10H14ZM5 4H11V5H12V11H11V12H5V11H4V5H5Z',
 scissors:'M2 1H5V5H7V7H9V5H11V1H14V6H12V8H10V10H12V15H8V11H6V15H2V10H4V8H2Z',
 letter:'M1 3H15V13H1ZM2 4V6H4V8H6V10H10V8H12V6H14V4H12V6H10V8H6V6H4V4Z',
 music:'M6 2H14V11H12V13H8V10H11V5H8V13H6V15H2V12H6Z',
 brush:'M10 0H14V4H12V6H10V8H8V11H5V14H1V10H3V8H6V6H8V4H10Z',
 lock:'M5 1H11V3H13V7H15V15H1V7H3V3H5ZM6 3V7H10V3ZM7 10V13H9V10Z',
 star:'M7 0H9V5H11V7H16V9H11V11H9V16H7V11H5V9H0V7H5V5H7Z',
 arrow:'M8 2H10V4H12V6H14V10H12V12H10V14H8V10H1V6H8Z',
};
export function Icon({name='flower',size=20,...props}){return <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges" {...props}><path d={iconPaths[name]||iconPaths.flower} fill="currentColor"/></svg>}
export function Blossom({id=0,x=0,y=0,scale=1}) {
  return <g stroke="none" transform={`translate(${x} ${y}) scale(${scale})`}>
    {sprites[id]?.map(([px,py,color],i)=><rect key={i} x={px} y={py} width="1" height="1" fill={color}/>)}
  </g>;
}
export function FlowerIcon({id=0,flowerId,locked=false,stem=true,name}) {
  if (flowerId) return <FlowerArt flowerId={flowerId} name={name} locked={locked} stem={stem}/>;
  return <svg className={`flower-icon ${locked?'locked':''}`} viewBox={stem?'0 0 29 42':'0 0 29 29'}
    role="img" aria-label={locked?'Hoa ch?a m? kh?a':name||legacyFlowers[id]?.name||'Hoa'} shapeRendering="crispEdges">
    {stem&&<><path d="M14 19V39" stroke="#71846e" strokeWidth="2"/><path d="M13 32H7V29H4V26H9V29H13ZM15 29H21V26H24V23H19V26H15Z" fill="#9fba8a"/></>}
    <Blossom id={id} x={2} y={1}/>
  </svg>;
}
export function Vase({custom, x = 0, y = 0, mini = false, expanded = false}) {
  const uid = useId();
  const {path, accents, material, height, mouth, lip = 0} = vaseProfiles[custom.shape] ?? vaseProfiles[0];
  const tint = vaseColors[custom.color];
  return <g transform={`translate(${x} ${y})`}>
    <defs><clipPath id={uid}><path d={path}/></clipPath></defs>
    {accents && <path d={accents} fill={tint} stroke="#645065"/>}
    <path d={path} fill={tint} stroke="#49415e" strokeWidth={mini ? 1.5 : 2}/>
    <g clipPath={`url(#${uid})`}>
      <path className="care-vase-water" d={`M-24 ${height*.58}H24V${height}H-24Z`} fill="#b6cbed" opacity=".36"/>
      <path d={`M-7 0L3 ${height-1}M6 0L-2 ${height-1}`} stroke="#7c9e83" opacity={material === 'ceramic' || material === 'porcelain' ? .18 : .5}/>
      <path d="M-14 6H-10V14H-14ZM-10 3H-5V6H-10ZM-9 21H-6V24H-9Z" fill="#fffdf6"/>
      <path d={`M-24 ${height-2}H24V${height}H-24Z`} fill="#64496d" opacity=".25"/>
      <path d={`M-13 ${height-3}H13`} stroke="#eee9ff" strokeWidth="2"/>
      <path d={`M-12 3V${height-4}H-7V3Z`} fill="#fff4e5" opacity=".5"/>
      <path d={`M13 2V${height-1}H23V2Z`} fill="#775974" opacity=".26"/>
      {material === 'ribbed' && <path d="M-12 10V29M-7 6V31M-2 6V31M3 6V31M8 6V31M13 10V29" stroke="#fff4e5" strokeWidth="1.3" opacity=".57"/>}
      {material === 'porcelain' && <path d="M-8 4H8M-9 17H9M-12 31H12" stroke="#765d9a" strokeWidth="1.5"/>}
      {material === 'ceramic' && <path d="M-18 13H18M-18 24H18" stroke="#fff5e3" strokeWidth="1.8" opacity=".52"/>}
      <VaseMotif index={custom.decor} path={path}/>
      {!mini && <path className="room-vase-glint" d="M-10 9H-8V12H-6V14H-8V17H-10V14H-12V12H-10Z" fill="#fffdf1"/>}
    </g>
    {!expanded && <path d={`M${-mouth+1} ${lip+1}H${mouth-1}`} stroke="#fff2e5" strokeWidth="2"/>}
  </g>;
}

function VaseMotif({index, path}) {
  if (Object.hasOwn(vaseMotifs, index)) return <PatternFill motif={vaseMotifs[index]} ink="#fff3df" opacity=".75" scale=".73" path={path}/>;
  switch (index) {
    case 0: return <path d="M0 14L-10 8V20L0 14L10 8V20ZM-2 14V23H-6V21H-4V14H4V21H6V23H2V14Z" fill="#fff6dc" stroke="#b99ca7" strokeWidth=".7"/>;
    case 1: return <path d="M-7 10H-2V12H2V10H7V16H4V19H2V21H-2V19H-4V16H-7Z" fill="#fff3eb"/>;
    case 2: return <g transform="translate(-7 7) scale(.9)" fill="#fff3eb"><Icon name="flower"/></g>;
    case 3: return <path d="M-9 7H-6V10H-9ZM4 11H7V14H4ZM-4 20H-1V23H-4ZM6 23H9V26H6Z" fill="#fff5df"/>;
    case 4: return <path d="M-24 8H24M-24 17H24M-24 26H24" stroke="#fff2dd" strokeWidth="3"/>;
    default: return null;
  }
}

function RoomVase({custom, geometry}) {
  const {x, y, scaleX, scaleY, mouthHalfWidth, lipOffset} = geometry;
  return <g pointerEvents="none">
    <path d={`M${x-16} ${TABLETOP_Y-1}h32v3h-32Z`} fill="#76596f" opacity=".28"/>
    <g transform={`translate(${x} ${y}) scale(${scaleX} ${scaleY})`}><Vase custom={custom} expanded/></g>
    <path d={`M${x-mouthHalfWidth} ${y+lipOffset*scaleY}h${mouthHalfWidth*2}`} stroke="#514157" strokeWidth="1.5"/>
  </g>;
}

export function VaseIcon({custom}) {
  return <svg viewBox="-26 -3 52 43" className="vase-icon" shapeRendering="crispEdges" aria-hidden="true"><Vase custom={custom} mini/></svg>;
}

export function SideItem({kind = 3, x = 0, y = 0}) {
  return <g transform={`translate(${x} ${y})`} stroke="#665161" strokeWidth="1" fill="#fff2dd">
    {kind === 0 ? <>
      <path d="M0 0H23V26H0Z" fill="#d4b1ae"/>
      <path d="M20 2H22V25H2V23H20Z" fill="#ac8590" stroke="none"/>
      <path d="M3 3H20V23H3Z" fill="#f6edd8"/>
      <path d="M5 19L11 10L15 15L18 12V21H5Z" fill="#b3c8a5"/>
      <path d="M7 6H11V10H7Z" fill="#eccd8f" stroke="none"/>
    </> : kind === 1 ? <>
      <path d="M7 2H15V10H7Z"/>
      <path d="M6 12H16L20 27H2Z" fill="#eddaf0"/>
      <path d="M6 12L-3 8V18H6M16 12L25 8V18H16" fill="#ecdcf3"/>
      <path d="M13 14H15L18 26H10L13 22Z" fill="#c5a7d0" stroke="none"/>
      <path d="M7 0H15" stroke="#e2ba6d" strokeWidth="2"/>
    </> : kind === 2 ? <>
      <path d="M3 7H23V24H19V27H5V24H3Z" fill="#dab896"/>
      <path d="M1 6H6V17H1ZM20 6H25V17H20Z" fill="#b29085"/>
      <path d="M5 9H8V11H5ZM7 22H19V24H7Z" fill="#f2dbb9" stroke="none"/>
      <path d="M8 13H10M17 13H19" className="room-pet-eyes" stroke="#806b7f" strokeWidth="2"/><path d="M12 18H15" stroke="#806b7f" strokeWidth="2"/>
    </> : kind === 3 ? <>
      <path d="M2 10V0L9 5H19L26 0V21H22V27H5V24H2Z" fill="#f7e2d0"/>
      <path d="M24 7H26V21H22V26H7V23H20V21H24Z" fill="#d8b6ad" stroke="none"/>
      <path d="M4 4L8 7H4ZM20 7L24 4V7Z" fill="#e6b2ba" stroke="none"/>
      <path d="M7 13H10M18 13H21" className="room-pet-eyes" stroke="#665161" strokeWidth="2"/>
      <path d="M13 17H16M14 18V20" stroke="#936d80"/>
      <path d="M5 16H8V18H5ZM20 16H23V18H20Z" fill="#e6b2ba" stroke="none"/>
      <path d="M3 20H0V24H4" className="room-pet-tail" fill="none" strokeWidth="2"/>
    </> : kind === 4 ? <>
      <path d="M-2 20H29V25H-2Z" fill="#f9e8f0"/>
      <path d="M-1 23H28V25H-1Z" fill="#c4a2b6" stroke="none"/>
      {[0, 9, 18].map((offset, index) => <g key={offset}>
        <path d={`M${offset} 13h9v7h-9Z`} fill={['#e2bd85', '#eec996', '#d8aa76'][index]}/>
        <path d={`M${offset+2} 15h2v1h-2ZM${offset+5} 17h2v2h-2Z`} fill="#a38075" stroke="none"/>
      </g>)}
    </> : kind === 5 ? <>
      <path d="M0 4H25V24H0ZM3 24V27H7V24M18 24V27H22V24" fill="#b8cbb3"/>
      <path d="M1 5H24V7H1Z" fill="#def0d1" stroke="none"/>
      <path d="M24 7V24H1V22H22V7Z" fill="#95ae99" stroke="none"/>
      <path d="M4 7H21V21H4Z"/>
      <path d="M12 9V15H18" fill="none"/>
      <path d="M4 0H9V3H4ZM16 0H21V3H16Z" fill="#e5c597"/>
    </> : <ExtraSideItem kind={kind}/>}
  </g>;
}

function Plant({x, y}) {
  return <g transform={`translate(${x} ${y})`}>
    <g className="room-plant-leaves">
      <path d="M0 0V23M0 8H-7V3M0 14H8V8" fill="none" stroke="#799a75" strokeWidth="2"/>
      <path d="M-10 0H-4V6H-10ZM5 5H11V11H5ZM-8 12H-2V17H-8Z" fill="#adc696"/>
      <path d="M-10 0H-5V2H-10ZM5 5H11V7H5ZM-8 12H-3V14H-8Z" fill="#d1dca5"/>
    </g>
    <path d="M-7 21H7V33H-7Z" fill="#d5a6b3" stroke="#9b7b91"/>
    <path d="M3 23H6V32H-5V30H3Z" fill="#b185a1"/>
    <path d="M-6 21H6V23H-6ZM-4 24H-2V29H-4Z" fill="#f7d6d8"/>
  </g>;
}

export function Room({answers=[],flowerIndexes,custom,positions=arrangementDefaults,preview=false,showVase=true,editable=false,selected=0,onSelect,onMove,fx='',onBouquetTap,canonicalIds=[],bouquetKey,care,condition}){
 const ref=useRef(null),drag=useRef(null);const ids=flowerIndexes??(answers.length?flowerIds(answers):preview?[0,6,10,15,23]:[]);
 const needsWater = Boolean(condition?.needsWater) && !editable;
 const vase = vaseGeometry(custom.shape, !canonicalIds.length);
 const mouth = {x: vase.x, y: vase.y + vase.lipOffset * vase.scaleY, halfWidth: vase.mouthHalfWidth};
 const legacyRootY = mouth.y + 5;
 const target = condition?.target ?? -1;
 const light = care?.id === 'light' ? care.mode : condition?.light;
 const roomPositions = canonicalIds.length || !needsWater ? positions : positions.map((point, index) =>
   carePlacement({...point, index}, true));
 const canonicalTarget = target >= 0 && canonicalIds.length && !editable
   ? bouquetPlacements(canonicalIds, positions, custom.shape, bouquetKey).find(flower => flower.index === target) : null;
 const legacyTarget = target >= 0 && !canonicalIds.length && !editable ? roomPositions[target] : null;
 const leaf = canonicalTarget ? stemJoint(carePlacement(canonicalTarget, needsWater)) : legacyTarget ?
   {x: (legacyTarget.x + mouth.x) / 2, y: (legacyTarget.y + 5 + legacyRootY) / 2, direction: target % 2 ? 1 : -1} : null;
 const move=(event)=>{if(drag.current===null)return;const box=ref.current.getBoundingClientRect();const scale=Math.min(box.width/320,box.height/210);const ox=box.left+(box.width-320*scale)/2,oy=box.top+(box.height-210*scale)/2;onMove?.(drag.current,{x:Math.max(112,Math.min(199,Math.round((event.clientX-ox)/scale))),y:Math.max(43,Math.min(102,Math.round((event.clientY-oy)/scale)))});};
 return <svg ref={ref} className={`room ${fx?'room-active':''}`} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} aria-label="Căn phòng hoa pixel pastel" role="group" data-care={care?.id} data-gentle={care?.gentle} data-light={light} data-needs-water={needsWater} data-recent-care={Boolean(condition?.recent)} data-recent-water={Boolean(condition?.recentWater)} style={care ? {'--care-duration': care.duration+'ms'} : undefined} shapeRendering="crispEdges" onPointerMove={move} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
 <path d="M0 0H320V210H0Z" className="room-wall-color" fill={wallColors[custom.wall]}/><WallPattern index={custom.pattern}/>
 <path d="M0 0H320V5H0Z" fill="var(--room-ceiling, #d4b4ce)"/><path d="M0 5H320V7H0Z" fill="var(--room-ceiling-light, #fff1eb)"/>
 <path d="M0 7H320V9H0Z" fill="#977890" opacity=".16"/>
 <RoomWindow shape={custom.window} frameColor={custom.frameColor} curtainStyle={custom.curtainStyle} curtainColor={custom.curtainColor}
   curtainPattern={custom.curtainPattern}/>
 <RoomShelves/><Plant x={249} y={21}/>
 <RoomTable styleId={custom.tableStyle} colorId={custom.tableColor} clothStyle={custom.clothStyle} clothColor={custom.clothColor} clothPattern={custom.clothPattern}/>
 <Plant {...TABLE_ANCHORS.plant}/>
 <RoomDecoration key={custom.item} kind={custom.item}><SideItem kind={custom.item} x={TABLE_ANCHORS.objectX} y={TABLETOP_Y-27}/></RoomDecoration>
 <g className="care-bouquet">
 {canonicalIds.length ? <BouquetRenderer ids={canonicalIds} positions={positions} shape={custom.shape} bouquetKey={bouquetKey} selected={selected} editable={editable} onSelect={onSelect} onMove={onMove} onTap={onBouquetTap} needsWater={needsWater}/> : <g className={fx?'bouquet-care':'bouquet-idle'}>{ids.map((id,i)=>{const pos=roomPositions[i];return <g key={`${id}-${i}`}><path d={`M${pos.x} ${pos.y+5}L${mouth.x} ${legacyRootY}`} stroke="#6e886e" strokeWidth="2"/><path d={`M${(pos.x+mouth.x)/2} ${(pos.y+legacyRootY)/2}h-7v-5h4v2h3Z`} fill="#a4bd8d" stroke="#809b78" strokeWidth=".5"/></g>})}{ids.map((id,i)=>{const pos=roomPositions[i];return <g key={`${id}-head-${i}`} className={editable?'draggable-flower':''} onPointerDown={editable?e=>{e.preventDefault();drag.current=i;e.currentTarget.setPointerCapture(e.pointerId);onSelect?.(i)}:undefined} onClick={!editable?onBouquetTap:undefined}>{editable&&selected===i&&<path d={`M${pos.x-17} ${pos.y-17}h34v34h-34Z`} fill="#fff6e4" fillOpacity=".4" stroke="#9972a6" strokeDasharray="2 2"/>}<Blossom id={id} x={pos.x-15} y={pos.y-15} scale={1.2}/></g>})}</g>}
 {leaf && !condition?.pruned && <OlderLeaf leaf={leaf} className="care-attached-leaf"/>}
 </g>
 {showVase && <g className="care-vase" style={{transformOrigin: mouth.x+'px '+mouth.y+'px'}}><RoomVase custom={custom} geometry={vase}/></g>}
 {leaf && condition?.pruned && <OlderLeaf leaf={fallenLeafPosition(leaf, mouth)} className="care-cut-leaf-on-table"/>}
 {showVase && <CareScene active={care} mouth={mouth} leaf={leaf} light={light} windowAnchor={windowLightAnchor(custom.window)} hasTableLamp={custom.item === 7}/>}
 <path d="M3 146H7V150H3ZM306 122H310V126H306Z" fill="#fff7db"/>
 {(fx==='sparkle'||preview)&&<g className="twinkles" fill="#fff5c9"><path d="M108 63H110V67H114V69H110V73H108V69H104V67H108ZM202 57H204V60H207V62H204V65H202V62H199V60H202ZM185 116H187V119H190V121H187V124H185V121H182V119H185Z"/></g>}
 </svg>
}
