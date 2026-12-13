import React from 'react';
import {Icon} from '../../graphics/pixel-art.jsx';

export default function Btn({children, icon, primary = false, className = '', ...props}) {
  return <button className={`pixel-button ${primary ? 'primary' : ''} ${className}`} {...props}>
    {icon && <Icon name={icon}/>}
    <span>{children}</span>
  </button>;
}
