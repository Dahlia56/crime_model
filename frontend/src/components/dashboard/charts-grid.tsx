'use client';

import { useMemo } from 'react';
import type { CrimeData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, LineChart, PieChart as RechartsPieChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Line, Pie, Cell } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface ChartsGridProps {
  data: CrimeData[];
}

const COLORS = ['#FE7743', '#447D9B', '#8884d8', '#82ca9d', '#ffc658', '#F3BA2F', '#466964'];

export default function ChartsGrid({ data }: ChartsGridProps) {
  const crimesPerYear = useMemo(() => {
    const yearCounts: { [year: string]: number } = {};
    data.forEach(item => {
      yearCounts[item.year] = (yearCounts[item.year] || 0) + item.value;
    });
    return Object.entries(yearCounts)
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => a.year.localeCompare(b.year));
  }, [data]);

  const crimesPerStation = useMemo(() => {
    const stationCounts: { [station: string]: number } = {};
    data.forEach(item => {
      stationCounts[item.station] = (stationCounts[item.station] || 0) + item.value;
    });
    return Object.entries(stationCounts)
      .map(([station, count]) => ({ station, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Top 10
  }, [data]);

  const crimesByCategory = useMemo(() => {
    const categoryCounts: { [category: string]: number } = {};
    data.forEach(item => {
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + item.value;
    });
    return Object.entries(categoryCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  const totalCrimes = useMemo(() => {
    return crimesByCategory.reduce((acc, curr) => acc + curr.value, 0);
  }, [crimesByCategory]);

  const chartConfig = {};

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Crimes per Year</CardTitle>
          <CardDescription>Total reported crimes trend over the years.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[200px] w-full">
            <LineChart width={319} height={200} data={crimesPerYear}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="year" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} tickMargin={8} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top 10 Stations by Crime</CardTitle>
          <CardDescription>Stations with the highest reported crime volume.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart width={319} height={250} data={crimesPerStation} layout="vertical" margin={{ left: 10, right: 10 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" dataKey="count" hide />
              <YAxis dataKey="station" type="category" tickLine={false} axisLine={false} tickMargin={8} width={100} />
              <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Crime Categories</CardTitle>
          <CardDescription>Distribution of crime types for the selected period.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center">
          <ChartContainer config={chartConfig} className="h-[200px] w-full">
            <RechartsPieChart width={319} height={200}>
              <Pie
                data={crimesByCategory}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                labelLine={false}
                label={false}
              >
                {crimesByCategory.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltipContent />} />
            </RechartsPieChart>
          </ChartContainer>
          <Accordion type="single" collapsible className="w-full mt-4">
            <AccordionItem value="item-1">
              <AccordionTrigger>View Percentages</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-2">
                  {crimesByCategory.map((crime, index) => (
                    <div key={crime.name} className="flex items-center gap-2">
                      <div style={{ backgroundColor: COLORS[index % COLORS.length] }} className="w-3 h-3 rounded-full"></div>
                      <span>{crime.name}</span>
                      <span className="font-semibold">{((crime.value / totalCrimes) * 100).toFixed(2)}%</span>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </>
  );
}
