import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { apiUrl, imageUrl, Item } from './config';

export interface Catalog {
  items: Item[];
  categories: string[];
}

// The whole catalogue is small, so it is loaded once and shared by every page.
let cached: Promise<Catalog> | null = null;

async function fetchCatalog(): Promise<Catalog> {
  const [categories, items] = await Promise.all([
    axios.get(apiUrl('/api/categories')).then((res) => res.data.data ?? []),
    fetchItems(),
  ]);
  return { items, categories };
}

async function fetchItems(): Promise<Item[]> {
  const items: Item[] = [];
  for (;;) {
    const { data } = await axios.get(apiUrl(`/api/items?offset=${items.length}&limit=100`));
    items.push(...data.data);
    if (data.data.length === 0 || items.length >= data.total) break;
  }
  return items;
}

const loadCatalog = () => {
  cached ??= fetchCatalog().catch((err) => {
    cached = null; // let the next try ask again
    throw err;
  });
  return cached;
};

export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadCatalog().then(
      (data) => !cancelled && setCatalog(data),
      (err) => {
        console.error('API Error:', err);
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);
  return { catalog, failed, retry };
}

export const hasPhoto = (item: Item) => (item.images?.length ?? 0) > 0;
export const coverOf = (item: Item) => (hasPhoto(item) ? imageUrl(item.image) : undefined);

// For searching without Vietnamese accents: "Séc măng" -> "sec mang".
export const plain = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

export const matches = (item: Item, query: string) => {
  const text = plain(`${item.name} ${item.category ?? ''} ${item.description}`);
  return plain(query).split(/\s+/).every((word) => text.includes(word));
};

export interface ParsedDescription {
  intro: string[];
  specs: { label: string; value: string }[];
  benefits: string[];
}

// Descriptions are plain text typed in the admin page. Lines such as
// "Chất liệu: gang" become a table row, the "- ..." lines under "Ưu điểm:" a
// list, and everything else stays normal text, so no line is ever dropped.
export function parseDescription(description: string): ParsedDescription {
  const result: ParsedDescription = { intro: [], specs: [], benefits: [] };
  let inBenefits = false;
  for (const raw of description.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^ưu điểm\s*:?$/i.test(line.normalize('NFC'))) {
      inBenefits = true;
      continue;
    }
    const bullet = /^[-•*]\s*(.+)$/.exec(line);
    const last = result.specs[result.specs.length - 1];
    if (bullet) {
      if (inBenefits || !last) result.benefits.push(bullet[1]);
      else last.value += `\n${bullet[1]}`;
      continue;
    }
    inBenefits = false;
    const spec = /^([^:.]{2,30}):\s+(.+)$/.exec(line);
    if (spec) result.specs.push({ label: spec[1], value: spec[2] });
    else result.intro.push(line);
  }
  return result;
}

// One or two sentences for product cards.
export function shortDescription(item: Item) {
  const { intro, specs, benefits } = parseDescription(item.description);
  if (intro.length) return intro.join(' ');
  if (specs.length) return specs.map((s) => `${s.label}: ${s.value.split('\n')[0]}`).join(' ');
  return benefits.join('. ');
}
