import { CrimeData } from './types';

export const getCrimeData = async (): Promise<CrimeData[]> => {
  const response = await fetch('/crime_data.csv');
  const data = await response.text();
  const rows = data.split('\n').slice(1);
  const crimeData: CrimeData[] = rows.map((row) => {
    const [year, province, station, category, value, lat, lng] = row.split(',');
    return {
      year: parseInt(year),
      province,
      station,
      category,
      value: parseInt(value),
      lat: parseFloat(lat),
      lng: parseFloat(lng),
    };
  });
  return crimeData;
};
