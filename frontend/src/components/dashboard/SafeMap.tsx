'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import type { CrimeData } from '@/lib/types';

// Prevent SSR and double mount in React Strict Mode by dynamically importing the map component.
const Map = dynamic<{ data: CrimeData[] }>(
  () => import('./map-container'),
  { 
    ssr: false,
    loading: () => <Skeleton className="h-full w-full" />
  }
);

export default Map;
