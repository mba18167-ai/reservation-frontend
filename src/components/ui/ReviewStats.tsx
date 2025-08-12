import React from 'react';
import { Star, Users, TrendingUp } from 'lucide-react';
import StarRating from './StarRating';

interface ReviewStatsProps {
  rating: number;
  totalReviews: number;
  ratingBreakdown?: {
    [key: number]: number; // 1: 5, 2: 10, etc.
  };
  className?: string;
}

const ReviewStats: React.FC<ReviewStatsProps> = ({
  rating,
  totalReviews,
  ratingBreakdown,
  className = '',
}) => {
  const getRatingPercentage = (starCount: number) => {
    if (!ratingBreakdown || totalReviews === 0) return 0;
    return (ratingBreakdown[starCount] || 0) / totalReviews * 100;
  };

  const getRatingLabel = (rating: number) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 4.0) return 'Très bon';
    if (rating >= 3.5) return 'Bon';
    if (rating >= 3.0) return 'Moyen';
    if (rating >= 2.5) return 'Passable';
    return 'Mauvais';
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Note moyenne */}
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <StarRating rating={rating} size={32} showValue={true} />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {rating.toFixed(1)}
          </h3>
          <p className="text-sm text-gray-600 mb-2">
            {getRatingLabel(rating)}
          </p>
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <Users size={16} />
            <span>{totalReviews} avis</span>
          </div>
        </div>

        {/* Répartition des notes */}
        {ratingBreakdown && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              Répartition des notes
            </h4>
            {[5, 4, 3, 2, 1].map((stars) => {
              const percentage = getRatingPercentage(stars);
              const count = ratingBreakdown[stars] || 0;
              
              return (
                <div key={stars} className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1 w-12">
                    <span className="text-sm text-gray-600">{stars}</span>
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-8 text-right">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Indicateurs supplémentaires */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-sm text-gray-600">Tendance</p>
            <p className="text-lg font-semibold text-gray-900">
              {rating >= 4.0 ? 'Positive' : rating >= 3.0 ? 'Stable' : 'À améliorer'}
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-sm text-gray-600">Satisfaction</p>
            <p className="text-lg font-semibold text-gray-900">
              {Math.round((rating / 5) * 100)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewStats; 