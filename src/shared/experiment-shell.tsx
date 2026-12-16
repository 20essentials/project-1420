import type { CSSProperties, ReactNode } from 'react';
import '@/styles/experiment.css';

export const ExperimentShell = ({
  title,
  kicker,
  description,
  index,
  accent,
  homeUrl,
  children
}: {
  title: string;
  kicker: string;
  description: string;
  index: string;
  accent: string;
  homeUrl: string;
  children: ReactNode;
}) => (
  <main className='experiment' style={{ '--accent': accent } as CSSProperties}>
    <div className='experiment__scene' aria-hidden='true'>
      {children}
    </div>
    <header className='experiment__header'>
      <a className='experiment__brand' href={homeUrl}>
        Selected work
      </a>
      <a className='experiment__back' href={homeUrl}>
        Back to catalog
      </a>
    </header>
    <section className='experiment__intro'>
      <span className='experiment__number'>{index}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
    <footer className='experiment__footer'>
      <span>{kicker}</span>
      <span>Move your cursor to disturb the field</span>
    </footer>
  </main>
);
