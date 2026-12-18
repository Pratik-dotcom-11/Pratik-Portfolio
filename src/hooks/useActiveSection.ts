import {useEffect, useState} from 'react';

export function useActiveSection(sectionIds: string[]): string {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] || 'home');

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let latestIntersectingId: string | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            latestIntersectingId = entry.target.id;
          }
        }
        if (latestIntersectingId !== null) {
          setActiveId((prev) => (prev === latestIntersectingId ? prev : latestIntersectingId));
        }
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionIds]);

  return activeId;
}
