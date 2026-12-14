import React, {useState} from 'react';

export function RoomShelves() {
  return <>
    <path d="M233 56H307V63H303V65H235V62H233Z" fill="#765d76" opacity=".22"/>
    <path d="M233 54H305V60H233Z" fill="#b99cac"/>
    <path d="M233 54H305V56H233Z" fill="#ecd2d5"/>
    <path d="M233 59H305V61H233ZM236 61H242V66H240V68H236ZM296 61H302V66H300V68H296Z" fill="#98798f"/>
    <path d="M237 62H239V66H237ZM297 62H299V66H297Z" fill="#d5b5be"/>
    {[[267,36,'#efd1a7','#c19b7d'], [277,31,'#bbcddd','#849db2'], [287,38,'#d0b8dd','#a185b0']].map(([x,y,cover,spine]) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <rect width="8" height={54-y} fill={cover} stroke="#a18897"/>
        <path d={`M5 1H8V${54-y}H5Z`} fill={spine}/>
        <path d="M1 2H5M1 5H5" stroke="#fff4e0"/>
      </g>)}
    <path d="M281 6V13H273V23H280V29H272V37" stroke="#708c71" strokeWidth="2" fill="none"/>
    <path d="M272 12H266V7H272ZM278 18H284V13H278ZM272 28H267V24H272Z" fill="#b1c598"/>
    <path d="M266 7H270V9H266ZM281 13H284V15H281ZM267 24H270V26H267Z" fill="#d5dda8"/>
    <g transform="translate(249 83)">
      <path d="M2 3H33V33H2Z" fill="#7d6179" opacity=".24"/>
      <path d="M0 0H30V30H0Z" fill="#bd9eae"/>
      <path d="M0 0H30V2H2V29H0Z" fill="#ecd3d2"/>
      <path d="M28 2H30V30H2V28H28Z" fill="#947287"/>
      <path d="M3 3H27V27H3Z" fill="#dfc5b8"/>
      <path d="M4 4H26V26H4Z" fill="#fff1df"/>
      <path d="M12 7H18V12H23V18H18V23H12V18H7V12H12Z" fill="#d4b2ce"/>
      <path d="M12 12H18V18H12Z" fill="#efcf91"/>
    </g>
  </>;
}

export function RoomTable() {
  return <>
    <path d="M0 164H320V210H0Z" fill="#dcc4a6"/>
    <path d="M0 166H320V170H0ZM0 177H320V179H0ZM0 196H320V198H0Z" fill="#f9e1bf" opacity=".44"/>
    <path d="M0 175H320M0 194H320M40 175V194M140 175V194M238 175V194M65 194V210M168 194V210M278 194V210" stroke="#ae9078"/>
    <path d="M8 183H34M81 187H110M167 182H199M255 185H280M14 202H36M90 204H126M180 201H213M294 205H310" stroke="#bea187"/>
    <path d="M0 162H320V167H0Z" fill="#a58a9d"/>
    <path d="M0 162H320V163H0Z" fill="#ecd3d7"/>
    <path d="M0 167H320V169H0Z" fill="#967389" opacity=".23"/>
    <path d="M58 207H80V210H58ZM252 207H274V210H252Z" fill="#8c6b68" opacity=".35"/>
    <path d="M64 176H72V210H64ZM258 176H266V210H258Z" fill="#b58c73"/>
    <path d="M65 179H67V208H65ZM259 179H261V208H259Z" fill="#dec0a0"/>
    <path d="M70 179H72V210H70ZM264 179H266V210H264Z" fill="#927365"/>
    <path d="M52 169H277V174H270V178H59V174H52Z" fill="#9d7c89"/>
    <path d="M52 157H277V170H52Z" fill="#e6c9b9" stroke="#a5879a" strokeWidth="2"/>
    <path d="M54 158H275V161H54Z" fill="#fff0d9"/>
    <path d="M54 166H275V169H54Z" fill="#c6a396"/>
    <path d="M62 164H89M91 162H105M216 163H247M251 165H265" stroke="#c9a796"/>
    <path d="M111 158H207V164H111Z" fill="#f6e5ec"/>
    <path d="M111 164H207V166H111Z" fill="#d9b6c8"/>
    <path d="M115 160H203" stroke="#dabacb" strokeDasharray="3 3"/>
  </>;
}

export function RoomDecoration({isPet, children}) {
  const [reacting, setReacting] = useState(false);

  function react() {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setReacting(true);
  }

  return <g className="room-decoration" role="button" tabIndex={0}
    aria-label={isPet ? 'Chào mèo nhỏ' : 'Chạm vào món đồ trang trí'}
    data-reacting={reacting} onAnimationEnd={event => {
      if (event.animationName === 'room-decoration-reaction') setReacting(false);
    }}
    onClick={react} onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); react(); }
    }}>
    <path d="M230 157H259V160H230Z" fill="#927481" opacity=".3"/>
    <g className="room-decoration-art">{children}</g>
  </g>;
}
