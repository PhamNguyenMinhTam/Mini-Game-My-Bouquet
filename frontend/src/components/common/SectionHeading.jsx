import React from 'react';

export default function SectionHeading({label, children}) {
  return <div className="section-heading"><span>{label}</span><h2>{children}</h2></div>;
}
