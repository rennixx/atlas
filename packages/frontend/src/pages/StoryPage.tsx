import { useParams } from 'react-router-dom';

export default function StoryPage() {
  const { id } = useParams();

  return (
    <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Story View</h1>
        <p className="text-xl text-gray-400">Story ID: {id}</p>
        <p className="text-gray-500 mt-4">Story modal coming soon...</p>
      </div>
    </div>
  );
}
