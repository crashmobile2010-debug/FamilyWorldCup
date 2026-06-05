import { useState, useEffect, useCallback } from 'react';

export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
}

const RSS_URL = 'https://feeds.bbci.co.uk/sport/football/rss.xml';
const PROXY = `https://api.allorigins.win/get?url=${encodeURIComponent(RSS_URL)}`;
const REFRESH_MS = 10 * 60 * 1000;

export function useRSSFeed() {
  const [items, setItems] = useState<NewsItem[]>([]);

  const fetchFeed = useCallback(async () => {
    try {
      const res = await fetch(PROXY);
      const json = await res.json();
      const parser = new DOMParser();
      const doc = parser.parseFromString(json.contents, 'text/xml');
      const parsed: NewsItem[] = Array.from(doc.querySelectorAll('item')).slice(0, 20).map(item => ({
        title: item.querySelector('title')?.textContent || '',
        link:  item.querySelector('link')?.textContent || '',
        pubDate: item.querySelector('pubDate')?.textContent || '',
      })).filter(x => x.title);
      if (parsed.length) setItems(parsed);
    } catch {
      // silently fail — ticker just won't show
    }
  }, []);

  useEffect(() => {
    fetchFeed();
    const id = setInterval(fetchFeed, REFRESH_MS);
    return () => clearInterval(id);
  }, [fetchFeed]);

  return items;
}
