# SereneSpotter

Find your perfect quiet zone, instantly.

A Base MiniApp for discovering real-time quiet locations like parks and libraries nearby, with live occupancy and noise level data.

## Features

- **Interactive Quiet Zone Map**: Real-time map showing verified quiet spots with occupancy and noise levels
- **Personalized Recommendations**: Curated suggestions based on user preferences and location
- **Real-time Data**: Live occupancy and noise level updates from community contributions
- **Advanced Filtering**: Filter by location type, amenities, and distance
- **Community-Driven**: Users can share current status of locations

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with custom design tokens
- **Maps**: Leaflet with OpenStreetMap tiles
- **Base Integration**: Farcaster Frame SDK
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd serene-spotter
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## API Endpoints

### GET /api/locations
Get filtered locations based on user preferences.

**Query Parameters:**
- `lat`, `lng`: User coordinates
- `type`: Location type (park, library, cafe)
- `amenities`: Comma-separated amenity IDs
- `maxDistance`: Maximum distance in miles

### POST /api/submit-status
Submit real-time occupancy and noise data for a location.

**Body:**
```json
{
  "locationId": "string",
  "occupancy": "Quiet|Moderate|Busy",
  "noise": "Silent|Low|Noticeable",
  "farcasterId": "string (optional)"
}
```

### GET /api/geocode
Geocode addresses using OpenStreetMap Nominatim.

**Query Parameters:**
- `q`: Search query

## Design System

### Colors
- Background: `hsl(210, 30%, 95%)`
- Accent: `hsl(290, 60%, 65%)`
- Primary: `hsl(190, 70%, 50%)`
- Surface: `hsl(0, 0%, 100%)`
- Text Primary: `hsl(210, 40%, 15%)`
- Text Secondary: `hsl(210, 30%, 45%)`

### Spacing
- Small: 4px
- Medium: 8px
- Large: 16px
- Extra Large: 24px

### Border Radius
- Small: 4px
- Medium: 8px
- Large: 12px

## Base MiniApp Integration

This app is designed as a Farcaster Frame for the Base ecosystem. Key features:

- **Frame Actions**: Interactive buttons for map viewing and status sharing
- **Social Integration**: Leverages Farcaster identity and social graph
- **Micro-transactions**: Optional paid features for advanced filtering
- **Notifications**: Real-time alerts for available quiet spots

## Data Model

### Location
- `id`: Unique identifier
- `name`: Location name
- `latitude`, `longitude`: Coordinates
- `type`: park | library | cafe
- `address`: Full address
- `operatingHours`: Hours of operation
- `amenities`: Array of available amenities

### RealTimeData
- `locationId`: Reference to location
- `timestamp`: When data was submitted
- `occupancyLevel`: Quiet | Moderate | Busy
- `noiseLevel`: Silent | Low | Noticeable

### Amenity
- `id`: Unique identifier
- `name`: Amenity name
- `icon`: Emoji icon

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

