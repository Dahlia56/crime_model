'use client';

import { useMemo } from 'react';
import type { CrimeData } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Filter } from 'lucide-react';

interface FiltersProps {
  data: CrimeData[];
  filters: {
    year: string;
    category: string;
    station: string;
  };
  onFilterChange: (filterType: string, value: string) => void;
  isLoading: boolean;
}

export default function Filters({ data, filters, onFilterChange, isLoading }: FiltersProps) {
  const { years, categories, stations } = useMemo(() => {
    const yearSet = new Set<string>();
    const categorySet = new Set<string>();
    const stationSet = new Set<string>();
    data.forEach(d => {
      yearSet.add(d.year.toString());
      categorySet.add(d.category);
      stationSet.add(d.station);
    });
    return {
      years: Array.from(yearSet).sort((a, b) => b.localeCompare(a)),
      categories: Array.from(categorySet).sort(),
      stations: Array.from(stationSet).sort(),
    };
  }, [data]);

  if (isLoading) {
    return (
      <div className="flex flex-col md:flex-row items-center gap-4">
        <Skeleton className="h-10 w-full md:w-32" />
        <Skeleton className="h-10 w-full md:w-48" />
        <Skeleton className="h-10 w-full md:w-48" />
      </div>
    )
  }

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 relative z-50">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Filter className="h-4 w-4" />
        <span>Filters:</span>
      </div>

      {/* Year Filter */}
      <Select value={filters.year} onValueChange={(value) => onFilterChange('year', value)}>
        <SelectTrigger className="w-full md:w-[120px] z-50">
          <SelectValue placeholder="Year" />
        </SelectTrigger>
        <SelectContent className="z-50">
          <SelectItem value="all">All Years</SelectItem>
          {years.map(year => <SelectItem key={year} value={year}>{year}</SelectItem>)}
        </SelectContent>
      </Select>

      {/* Category Filter */}
      <Select value={filters.category} onValueChange={(value) => onFilterChange('category', value)}>
        <SelectTrigger className="w-full md:w-[180px] z-50">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent className="z-50">
          <SelectItem value="all">All Categories</SelectItem>
          {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
        </SelectContent>
      </Select>

      {/* Station Filter */}
      <Select value={filters.station} onValueChange={(value) => onFilterChange('station', value)}>
        <SelectTrigger className="w-full md:w-[180px] z-50">
          <SelectValue placeholder="Station" />
        </SelectTrigger>
        <SelectContent className="z-50">
          <SelectItem value="all">All Stations</SelectItem>
          {stations.map(st => <SelectItem key={st} value={st}>{st}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
