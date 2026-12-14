import React from 'react';

export default function ExtraSideItem({kind}) {
  switch (kind) {
    case 6: return <g>
      <path d="M1 20H25V27H1ZM4 8H23V14H4ZM0 14H22V20H0Z" fill="#ad7890"/>
      <path d="M5 8H24V14H5Z" fill="#769a91"/><path d="M1 14H22V20H1Z" fill="#a47c5c"/>
      <path d="M5 10H21V12H5ZM3 16H20V18H3ZM4 22H22V25H4Z" fill="#f0dfbc" stroke="none"/>
      <path d="M15 8V13L17 11L19 13V8Z" fill="#db806d" stroke="none"/>
    </g>;
    case 7: return <g>
      <path d="M6 3H18L23 15H1Z" fill="#e8c487"/>
      <path d="M3 14H21L25 26H-1Z" className="room-object-lamp-glow" fill="#ffd593" stroke="none" opacity="0"/>
      <path d="M12 15V25M6 26H18" strokeWidth="2"/>
      <path d="M7 5H10L7 13H4Z" fill="#fff1bd" stroke="none"/>
      <path d="M17 5H19L22 14H16Z" fill="#bb875f" opacity=".45" stroke="none"/>
    </g>;
    case 8: return <g>
      <path d="M2 24H24V27H2Z" fill="#9e738a"/>
      <path d="M7 10H19V24H7Z" fill="#dcaab4"/>
      <path d="M8 11H11V23H8Z" fill="#ffe1c8" stroke="none"/>
      <path d="M12 10V6" fill="none"/>
      <g className="room-object-flame" stroke="none"><path d="M11 7H16V3H14V0H12V3H10V5Z" fill="#d87953"/><path d="M12 6H14V3H13Z" fill="#fff2a5"/></g>
    </g>;
    case 9: return <g>
      <g className="room-object-leaves"><path d="M13 18V5M13 12L7 8M13 14L20 7" fill="none" stroke="#64836b"/>
        <path d="M12 7H16V2H12ZM3 5H8V7H11V11H6V9H3ZM15 11H19V7H24V10H22V13H15Z" fill="#83a970"/>
        <path d="M4 6H7M19 9H22M13 3H15" fill="none" stroke="#d6dda4"/>
      </g>
      <path d="M4 17H23V21H21L19 27H8L6 21H4Z" fill="#bc8e83"/>
      <path d="M7 19H20M9 22L11 26" stroke="#efb6a1"/>
    </g>;
    case 10: return <g>
      <path d="M22 12H27V18H24V21H21V18H24V14H22Z" fill="#d49dab"/>
      <path d="M2 25H28V27H2Z" fill="#a491b6"/>
      <path d="M5 10H22V20L18 24H9L5 20Z" fill="#edc4ba"/>
      <path d="M7 12H20V14H7Z" fill="#98715d"/>
      <path d="M8 15V19H11" stroke="#ffe6d8" fill="none"/>
      <path d="M10 7V4H12V1M16 6V3H18" stroke="#ba9a98" fill="none" opacity=".68"/>
    </g>;
    case 11: return <g>
      <path d="M18 11H25V13H28V19H25V22H20V20H24V18H25V14H20Z" fill="#72918b"/>
      <path d="M7 18L0 10H3L9 13Z" fill="#86a79b"/>
      <path d="M7 11H10V8H19V11H22V15H24V22H20V26H8V23H4V16H7Z" fill="#91b5a6"/>
      <path d="M10 8H18V6H15V3H12V6H10Z" fill="#e4b886"/>
      <path d="M7 15H20M7 19H10" stroke="#d7e9cd" fill="none"/>
    </g>;
    case 12: return <g>
      <path d="M3 7H9V3H18V7H24V13H21V19H18V21H22V27H5V22H8V18H5V13H3Z" fill="#bd906d"/>
      <path d="M8 14H19V20H8Z" fill="#e7be95" stroke="none"/>
      <path d="M8 11H10M17 11H19" className="room-pet-eyes" strokeWidth="1.7"/>
      <path d="M12 15H15M13 16V18" stroke="#704b53"/>
      <path d="M8 21L13 23L19 21V26L13 24L8 26Z" fill="#b46d83" stroke="none"/>
    </g>;
    case 13: return <g>
      <path d="M6 13V2H11V11H15V0H20V14H23V22H20V27H7V24H4V16Z" fill="#e9d5c6"/>
      <path d="M8 3H10V11H8ZM17 2H19V11H17Z" fill="#e3a6ad" stroke="none"/>
      <path d="M8 17H10M16 17H18" className="room-pet-eyes" strokeWidth="1.7"/>
      <path d="M12 20H15M13 21V23" stroke="#9c657a"/>
      <path d="M4 22H0V25H7" fill="#f9e9d7"/>
    </g>;
    case 14: return <g>
      <path d="M2 12L9 2H26L22 12Z" fill="#a47a8f"/>
      <path d="M7 8L11 4H23L22 8Z" fill="#e5a9b7" stroke="none"/>
      <path d="M3 12H24V25H21V27H6V25H3Z" fill="#ad7e63"/>
      <path d="M5 14H22V18H5Z" fill="#d5ac83" stroke="none"/>
      <path d="M11 17H17V22H11Z" fill="#e3bf72"/>
      <path d="M24 20H28V16H30" fill="none"/>
    </g>;
    case 15: return <g>
      <path d="M9 4H17V10H20V13H23V25H20V27H6V25H3V13H6V10H9Z" fill="#91b6bc"/>
      <path d="M4 17H22V24H20V26H6V24H4Z" fill="#719f9a" stroke="none"/>
      <path d="M10 1H16V5H10Z" fill="#c69d78"/>
      <path d="M7 13V21M10 11H13" stroke="#e4efdb"/>
    </g>;
    case 16: return <g>
      <path d="M4 7H8V3H21V7H25V22H22V26H7V22H4Z" fill="#b1cbc0"/>
      <path d="M5 21H24V23H21V26H8V23H5Z" fill="#9e8268"/>
      <path d="M13 20V11M13 16L9 13M13 17L18 12" stroke="#617e62" fill="none"/>
      <path d="M7 11H11V14H7ZM17 10H21V14H17Z" fill="#88a96e" stroke="none"/>
      <path d="M7 8V17M10 5H16" stroke="#f1f4d9"/>
    </g>;
    case 17: return <g>
      <path d="M6 12V6H10V3H18V6H22V12H19V7H9V12Z" fill="#b28a59"/>
      <path d="M1 12H27V17H25L21 27H7L3 17H1Z" fill="#c6a36c"/>
      <path d="M5 16H23M6 20H22M8 24H20M9 17V24M14 16V25M19 17V24" stroke="#8e6d56" fill="none"/>
      <path d="M3 13H25" stroke="#ebcd91"/>
    </g>;
    case 18: return <g>
      <path d="M9 14H18V24H21V27H6V24H9Z" fill="#dbc8ad"/>
      <path d="M3 12H6V7H10V4H20V7H24V12H27V16H1V13H3Z" fill="#bc726b"/>
      <path d="M8 8H11V11H8ZM16 6H19V9H16ZM20 12H23V14H20Z" fill="#fae1bf" stroke="none"/>
      <path d="M11 19H15V25H11Z" fill="#f9e5c7" stroke="none"/>
    </g>;
    case 19: return <g>
      <path d="M4 11L13 2L24 11V24H16V27H10V24H4Z" fill="#ab8eaf"/>
      <path d="M1 11L13 0L27 11H23L13 4L5 11Z" fill="#825766"/>
      <path d="M10 12H16V18H10Z" fill="#63475e"/>
      <path d="M7 21H20" stroke="#e0b887" strokeWidth="2"/>
      <path d="M17 10H22V12H17ZM6 13H8V19H6Z" fill="#e2c6db" stroke="none"/>
    </g>;
    default: return null;
  }
}
