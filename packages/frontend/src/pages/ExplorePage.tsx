import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Globe3D from '@/components/globe/Globe3D';
import GlobeControls from '@/components/globe/GlobeControls';
import FilterPanel from '@/components/globe/FilterPanel';
import StoryPreview from '@/components/globe/StoryPreview';

// Sample data for demonstration
const SAMPLE_PINS = [
  {
    id: '1',
    latitude: 40.7128,
    longitude: -74.006,
    title: 'A Morning in New York',
    emotionTag: 'joy',
  },
  {
    id: '2',
    latitude: 48.8566,
    longitude: 2.3522,
    title: 'Paris at Dusk',
    emotionTag: 'nostalgia',
  },
  {
    id: '3',
    latitude: 35.6762,
    longitude: 139.6503,
    title: 'Tokyo Streets',
    emotionTag: 'wonder',
  },
  {
    id: '4',
    latitude: -33.8688,
    longitude: 151.2093,
    title: 'Sydney Harbor',
    emotionTag: 'peace',
  },
  {
    id: '5',
    latitude: 51.5074,
    longitude: -0.1278,
    title: 'London Rain',
    emotionTag: 'sadness',
  },
];

export default function ExplorePage() {
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const [selectedStory, setSelectedStory] = useState<any>(null);
  const [filters, setFilters] = useState({
    emotionTags: [],
    experienceTags: [],
    hasMedia: null,
  });

  const handlePinClick = (pin: any) => {
    // In real app, fetch full story data
    setSelectedStory({
      id: pin.id,
      title: pin.title,
      body: 'This is a sample story about an incredible human experience. The full story would be loaded from the API and displayed here with all its rich details, emotions, and media.',
      locationName: 'Sample Location',
      createdAt: new Date(),
      emotionTags: [pin.emotionTag],
      author: {
        username: 'sample_user',
        profile: {
          displayName: 'Sample User',
        },
      },
      reactions: [],
      comments: [],
    });
  };

  const handleSearch = (query: string) => {
    console.log('Searching for:', query);
    // Implement search logic
  };

  const handleSurpriseMe = () => {
    // Randomly select a pin and show it
    const randomPin = SAMPLE_PINS[Math.floor(Math.random() * SAMPLE_PINS.length)];
    handlePinClick(randomPin);
  };

  const handleReadMore = (storyId: string) => {
    navigate(`/story/${storyId}`);
  };

  return (
    <div className="relative w-full h-full bg-black">
      {/* Globe */}
      <Globe3D pins={SAMPLE_PINS} onPinClick={handlePinClick} />

      {/* Controls */}
      <GlobeControls
        onSearch={handleSearch}
        onFilterToggle={() => setShowFilters(!showFilters)}
        onSurpriseMe={handleSurpriseMe}
      />

      {/* Filter Panel */}
      <FilterPanel
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onFilterChange={setFilters}
      />

      {/* Story Preview Modal */}
      {selectedStory && (
        <StoryPreview
          story={selectedStory}
          onClose={() => setSelectedStory(null)}
          onReadMore={handleReadMore}
        />
      )}

      {/* Add Story Button */}
      <button
        onClick={() => navigate('/create')}
        className="absolute bottom-8 right-8 w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full shadow-lg flex items-center justify-center text-2xl transition-all transform hover:scale-110 z-10"
      >
        +
      </button>
    </div>
  );
}
