import React, { useState, useMemo } from 'react'; 
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CrimeData } from '@/lib/types';

interface PredictionProps {
  allData: CrimeData[];
}

const Prediction: React.FC<PredictionProps> = ({ allData }) => {
  const [prediction, setPrediction] = useState<string | null>(null);
  const [probabilities, setProbabilities] = useState<number[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [predictionFilters, setPredictionFilters] = useState({
    year: 'all',
    category: 'all',
    station: 'all',
  });

  const uniqueValues = useMemo(() => {
    const years = [...new Set(allData.map(d => d.year))].sort();
    const categories = [...new Set(allData.map(d => d.category))].sort();
    const stations = [...new Set(allData.map(d => d.station))].sort();

    const latestYear = years[years.length - 1];
    const futureYears = [];
    for (let y = latestYear + 1; y <= latestYear + 10; y++) futureYears.push(y);

    return { years: [...years, ...futureYears], categories, stations };
  }, [allData]);

  const handleFilterChange = (filterType: string, value: string | number) => {
    setPredictionFilters(prev => ({ ...prev, [filterType]: value }));
  };

  const computeCrimeDiversity = () => {
    const stationData = allData.filter(d => d.station === predictionFilters.station && d.year === Number(predictionFilters.year));
    const uniqueCategories = new Set(stationData.map(d => d.category));
    const totalCategories = new Set(allData.map(d => d.category));
    return uniqueCategories.size / totalCategories.size;
  };

  const makePrediction = async () => {
    if (predictionFilters.year === 'all' || predictionFilters.category === 'all' || predictionFilters.station === 'all') {
      setError('Please select a year, category, and station.');
      setPrediction(null);
      setProbabilities(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const stationData = allData.find(d => d.station === predictionFilters.station);
      if (!stationData) throw new Error('Station data not found for coordinates.');

      const payload = {
        category: predictionFilters.category,
        location_x: stationData.lng,
        location_y: stationData.lat,
        year: Number(predictionFilters.year),
        crime_diversity: computeCrimeDiversity(),
      };

      const response = await axios.post('http://localhost:5000/predict', payload);

      if (response.data.class_name) {
        setPrediction(response.data.class_name);
        setProbabilities(response.data.probabilities || null);
      } else {
        throw new Error('Invalid prediction response from server.');
      }
    } catch (e: any) {
      if (axios.isAxiosError(e)) {
        setError(e.response?.data?.error || e.message);
      } else {
        setError(e.message);
      }
      setPrediction(null);
      setProbabilities(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Crime Prediction</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Select onValueChange={(v) => handleFilterChange('year', v)} value={predictionFilters.year}>
            <SelectTrigger><SelectValue placeholder="Select Year" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Years</SelectItem>
              {uniqueValues.years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select onValueChange={(v) => handleFilterChange('category', v)} value={predictionFilters.category}>
            <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {uniqueValues.categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select onValueChange={(v) => handleFilterChange('station', v)} value={predictionFilters.station}>
            <SelectTrigger><SelectValue placeholder="Select Station" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stations</SelectItem>
              {uniqueValues.stations.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={makePrediction} disabled={isLoading}>
          {isLoading ? 'Predicting...' : 'Predict'}
        </Button>

        {error && <p className="text-red-500">Error: {error}</p>}

        {prediction && !error && (
          <div>
            <p>Predicted Crime Class: <span className="font-bold">{prediction}</span></p>
           
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Prediction;
