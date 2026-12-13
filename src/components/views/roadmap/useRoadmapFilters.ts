import { useState } from 'react';

export function useRoadmapFilters() {
  const [openWeeks, setOpenWeeks] = useState<Set<number>>(new Set([1, 2]));
  const [roadmapPhase, setRoadmapPhase] = useState('all');
  const [roadmapSearch, setRoadmapSearch] = useState('');

  return {
    openWeeks, setOpenWeeks,
    roadmapPhase, setRoadmapPhase,
    roadmapSearch, setRoadmapSearch
  };
}
