import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { storyApi } from '@/api/story.api';
import { useAuthStore } from '@/stores/authStore';
import LocationPicker from '@/components/story/LocationPicker';
import EmotionTagPicker from '@/components/story/EmotionTagPicker';
import { EXPERIENCE_TAGS } from '@atlas/shared';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';

const createStorySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must be at most 100 characters'),
  body: z.string().min(50, 'Story must be at least 50 characters').max(2000, 'Story must be at most 2000 characters'),
  language: z.string().default('en'),
});

type CreateStoryFormData = z.infer<typeof createStorySchema>;

export default function CreateStoryPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [location, setLocation] = useState<{ latitude: number; longitude: number; locationName: string } | null>(null);
  const [emotionTags, setEmotionTags] = useState<string[]>([]);
  const [experienceTags, setExperienceTags] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateStoryFormData>({
    resolver: zodResolver(createStorySchema),
    defaultValues: {
      language: 'en',
    },
  });

  const body = watch('body') || '';
  const title = watch('title') || '';

  const createStoryMutation = useMutation({
    mutationFn: storyApi.createStory,
    onSuccess: (data) => {
      toast.success('Your story has been shared with the world!');
      navigate(`/story/${data.id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Failed to create story');
    },
  });

  const onSubmit = (data: CreateStoryFormData) => {
    if (!isAuthenticated) {
      toast.error('Please log in to share your story');
      navigate('/auth');
      return;
    }

    if (!location) {
      toast.error('Please select a location for your story');
      return;
    }

    if (emotionTags.length === 0) {
      toast.error('Please select at least one emotion tag');
      return;
    }

    createStoryMutation.mutate({
      ...data,
      latitude: location.latitude,
      longitude: location.longitude,
      locationName: location.locationName,
      emotionTags,
      experienceTags,
    });
  };

  const toggleEmotionTag = (tag: string) => {
    setEmotionTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const toggleExperienceTag = (tag: string) => {
    setExperienceTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white overflow-y-auto">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="mb-4 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <h1 className="text-4xl font-display font-bold mb-2">Share Your Story</h1>
          <p className="text-gray-400 text-lg">
            Add your voice to the global map of human experiences
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
              Story Title <span className="text-red-400">*</span>
            </label>
            <input
              {...register('title')}
              type="text"
              id="title"
              placeholder="Give your story a title..."
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="flex items-center justify-between mt-1">
              {errors.title && (
                <p className="text-sm text-red-400">{errors.title.message}</p>
              )}
              <span className="text-xs text-gray-500 ml-auto">{title.length}/100</span>
            </div>
          </div>

          {/* Body */}
          <div>
            <label htmlFor="body" className="block text-sm font-medium text-gray-300 mb-2">
              Your Story <span className="text-red-400">*</span>
            </label>
            <textarea
              {...register('body')}
              id="body"
              rows={10}
              placeholder="Share your story... What did you experience? What did it mean to you?"
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <div className="flex items-center justify-between mt-1">
              {errors.body && (
                <p className="text-sm text-red-400">{errors.body.message}</p>
              )}
              <span className={`text-xs ml-auto ${body.length < 50 ? 'text-gray-500' : 'text-green-400'}`}>
                {body.length}/2000 {body.length < 50 && `(min 50)`}
              </span>
            </div>
          </div>

          {/* Location */}
          <LocationPicker onLocationSelect={setLocation} />

          {/* Emotion Tags */}
          <EmotionTagPicker
            selectedTags={emotionTags}
            onTagToggle={toggleEmotionTag}
            maxTags={3}
          />

          {/* Experience Tags */}
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-300">
              Experience Type (Optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(EXPERIENCE_TAGS).map(([key, value]) => {
                const isSelected = experienceTags.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleExperienceTag(key)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {value.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-6 border-t border-gray-700">
            <button
              type="submit"
              disabled={createStoryMutation.isPending || !location || emotionTags.length === 0}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 text-lg shadow-lg"
            >
              {createStoryMutation.isPending ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Sharing your story...
                </>
              ) : (
                <>
                  <Send className="w-6 h-6" />
                  Share Your Story
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
