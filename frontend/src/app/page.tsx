'use client';

import { useEffect, useState } from 'react';
import Papa from 'papaparse';
import type { CrimeData } from '@/lib/types';
import Header from '@/components/dashboard/header';
import Filters from '@/components/dashboard/filters';
import SafeMap from '@/components/dashboard/SafeMap';
import ChartsGrid from '@/components/dashboard/charts-grid';
import { Card, CardContent } from '@/components/ui/card';
import Prediction from '@/components/dashboard/prediction';

interface RawCrimeData {
  station: string;
  category: string;
  location_x: number;
  location_y: number;
  year: number;
  crime_count: number;
}

export default function Home() {
  const [allData, setAllData] = useState<CrimeData[]>([]);
  const [filteredData, setFilteredData] = useState<CrimeData[]>([]);
  const [filters, setFilters] = useState({
    year: 'all',
    category: 'all',
    station: 'all',
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetch('/crime_data.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse<RawCrimeData>(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsedData: CrimeData[] = results.data
              .filter(
                (item) =>
                  item.location_y != null && item.location_x != null && item.crime_count != null
              )
              .map((item) => ({
                station: item.station,
                category: item.category,
                year: item.year,
                province: '', // Province is not in the new dataset
                lat: item.location_y,
                lng: item.location_x,
                value: item.crime_count,
              }));

            setAllData(parsedData);
            setFilteredData(parsedData);
            setIsLoading(false);
          },
        });
      });
  }, []);

  useEffect(() => {
    let data = allData;
    if (filters.year !== 'all') {
      data = data.filter(d => d.year === parseInt(filters.year, 10));
    }
    if (filters.category !== 'all') {
      data = data.filter(d => d.category === filters.category);
    }
    if (filters.station !== 'all') {
      data = data.filter(d => d.station === filters.station);
    }
    setFilteredData(data);
  }, [filters, allData]);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      <Header />
      <main className="flex flex-col flex-1 p-4 md:p-6 lg:p-8 gap-6">
        <Card>
          <CardContent className="p-2">
            <Filters data={allData} filters={filters} onFilterChange={handleFilterChange} isLoading={isLoading} />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
          <div className="lg:col-span-2 h-full">
            <Card className="h-full">
              <CardContent className="h-full p-0 overflow-hidden rounded-lg">
                <SafeMap data={filteredData} />
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-1 flex flex-col gap-6">
            <ChartsGrid data={filteredData} />
            <Prediction allData={allData} />
          </div>
        </div>
      </main>
    </div>
  );
}
