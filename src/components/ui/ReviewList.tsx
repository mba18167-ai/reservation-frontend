import React from 'react';
import { User, Calendar, ThumbsUp, MessageCircle } from 'lucide-react';
import StarRating from './StarRating';

interface Review {
  id: number;
  user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    profile_picture_url?: string;
  };
  rating: number;
  title: string;
  comment: string;
  created_at: string;
  is_verified: boolean;
}

interface ReviewListProps {
  reviews: Review[];
  loading?: boolean;
  emptyMessage?: string;
  showUserInfo?: boolean;
  maxReviews?: number;
  className?: string;
}

const ReviewList: React.FC<ReviewListProps> = ({
  reviews,
  loading = false,
  emptyMessage = 'Aucun avis pour le moment',
  showUserInfo = true,
  maxReviews,
  className = '',
}) => {
  if (loading) {
    return (
      <div className={`space-y-4 ${className}`}>
        {[...Array(3)].map((_, index) => (
          <div key={index} className="animate-pulse">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const displayReviews = maxReviews ? reviews.slice(0, maxReviews) : reviews;

  if (displayReviews.length === 0) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <MessageCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun avis</h3>
        <p className="text-gray-600">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {displayReviews.map((review) => (
        <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0">
          <div className="flex items-start space-x-4">
            {showUserInfo && (
              <div className="flex-shrink-0">
                {review.user.profile_picture_url ? (
                  <img
                    src={review.user.profile_picture_url}
                    alt={`${review.user.first_name} ${review.user.last_name}`}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-primary-600" />
                  </div>
                )}
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-medium text-gray-900">
                    {review.user.first_name} {review.user.last_name}
                  </h4>
                  {review.is_verified && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Vérifié
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(review.created_at).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>
              
              <div className="mb-2">
                <StarRating rating={review.rating} size={16} />
              </div>
              
              {review.title && (
                <h5 className="text-sm font-semibold text-gray-900 mb-2">
                  {review.title}
                </h5>
              )}
              
              <p className="text-sm text-gray-700 leading-relaxed">
                {review.comment}
              </p>
              
              <div className="flex items-center space-x-4 mt-3">
                <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                  <ThumbsUp className="w-4 h-4" />
                  <span>Utile</span>
                </button>
                <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  <span>Répondre</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReviewList; 