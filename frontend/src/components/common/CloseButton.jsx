import React from 'react';

export default function CloseButton({className = '', ...props}) {
  return <button type="button" className={`pixel-raised palette-close game-close ${className}`} {...props}>
    <svg viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="currentColor" d="M2 2H5V4H7V6H9V4H11V2H14V5H12V7H10V9H12V11H14V14H11V12H9V10H7V12H5V14H2V11H4V9H6V7H4V5H2Z"/>
    </svg>
  </button>;
}
