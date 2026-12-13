import { useState } from 'react';

export function useActivityFilters() {
  const [actPhase, setActPhase] = useState('all');
  const [actStatus, setActStatus] = useState('all');
  const [actCategory, setActCategory] = useState('all');
  const [actSearch, setActSearch] = useState('');

  return {
    actPhase, setActPhase,
    actStatus, setActStatus,
    actCategory, setActCategory,
    actSearch, setActSearch
  };
}
