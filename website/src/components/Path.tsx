import React from 'react';
import Link from '@docusaurus/Link';

type Path = {title: string; href: string; description: string};

export default function Path({paths}: {paths: Path[]}) {
  return (
    <div className="pv-grid">
      {paths.map((p) => (
        <Link key={p.href} to={p.href} className="pv-card">
          <div className="pv-card__title">{p.title}</div>
          <p className="pv-card__desc">{p.description}</p>
        </Link>
      ))}
    </div>
  );
}
