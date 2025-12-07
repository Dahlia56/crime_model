# **App Name**: CrimeVis SA

## Core Features:

- CSV Data Loading: Load and parse crime data from a local CSV file (/public/crime_data.csv) using PapaParse.
- Interactive Crime Map: Display crime hotspots on a map of South Africa using React Leaflet and leaflet.heat. Heat intensity corresponds to crime count.
- Dynamic Filtering: Filter crime data by year, category, and station. The map and charts will dynamically update based on the filters.
- Data Visualization: Generate a set of charts showing different aspects of the data. Implemented using Recharts: crime count per station (bar chart), crime count per year (line chart), and crime categories per year/all-time (pie chart).
- Responsive Dashboard Layout: A modern dashboard layout that works well on both desktop and mobile devices.
- Station name cleaning tool: If the crime station names contains misspellings, or the full locations are incomplete, the application will call an LLM tool to infer the correct locations by providing a suggested location name for a particular entry.

## Style Guidelines:

- Primary color: #FE7743 for highlighting key information and interactive elements.
- Secondary color: #273F4F for a professional and trustworthy feel.
- Tertiary color: #447D9B to balance the palette and add depth.
- Background color: #D7D7D7 pattern, a subtle background to keep focus on data.
- Body and headline font: 'Inter', sans-serif, providing a modern and clean user interface.
- Simple, clear icons to represent different crime categories.
- Modern dashboard layout with a top header, sidebar navigation, map view, filter panel, and chart panel.
- Subtle transitions and animations on data updates and filter changes.