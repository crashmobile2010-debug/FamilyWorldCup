import { useRef } from 'react';

interface NewsItem {
  title: string;
  link: string;
}

interface Props {
  items: NewsItem[];
}

export function NewsTicker({ items }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (!items.length) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 60,
      background: 'linear-gradient(90deg, #070b16 0%, rgba(7,11,22,.96) 100%)',
      borderTop: '1px solid #27355b',
      height: '38px', display: 'flex', alignItems: 'center', overflow: 'hidden',
    }}>
      {/* Label */}
      <div style={{
        flexShrink: 0, background: '#ff2e93', color: '#fff',
        fontFamily: "'Anton', sans-serif", fontSize: '12px', letterSpacing: '2px',
        padding: '0 12px', height: '100%', display: 'flex', alignItems: 'center',
        whiteSpace: 'nowrap',
      }}>
        BBC SPORT
      </div>

      {/* Scrolling ticker */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        <div
          ref={trackRef}
          className="ticker-track"
          style={{ display: 'flex', alignItems: 'center', height: '38px' }}
        >
          {[...items, ...items].map((item, i) => (
            <a
              key={i}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flexShrink: 0, whiteSpace: 'nowrap',
                color: '#eaf0ff', textDecoration: 'none',
                fontSize: '13px', fontWeight: 600,
                padding: '0 32px',
                transition: 'color .15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = '#ffd23f')}
              onMouseLeave={e => (e.currentTarget.style.color = '#eaf0ff')}
            >
              <span style={{ color: '#1fe0cf', marginRight: '8px' }}>⚽</span>
              {item.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
