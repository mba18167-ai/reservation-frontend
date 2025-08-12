import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import Button from './Button';
import Input from './Input';
import StarRating from './StarRating';
import toast from 'react-hot-toast';

interface ReviewFormProps {
  propertyId: number;
  propertyType: 'hotel' | 'apartment';
  onSubmit: (reviewData: ReviewData) => Promise<void>;
  onCancel: () => void;
  isOpen: boolean;
}

interface ReviewData {
  rating: number;
  title: string;
  comment: string;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
  propertyId,
  propertyType,
  onSubmit,
  onCancel,
  isOpen,
}) => {
  const [formData, setFormData] = useState<ReviewData>({
    rating: 0,
    title: '',
    comment: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.rating === 0) {
      toast.error('Veuillez donner une note');
      return;
    }
    
    if (!formData.title.trim()) {
      toast.error('Veuillez ajouter un titre');
      return;
    }
    
    if (!formData.comment.trim()) {
      toast.error('Veuillez ajouter un commentaire');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
      setFormData({ rating: 0, title: '', comment: '' });
      toast.success('Avis ajouté avec succès !');
    } catch (error: any) {
      toast.error(error?.message || 'Erreur lors de l\'ajout de l\'avis');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingChange = (rating: number) => {
    setFormData(prev => ({ ...prev, rating }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Ajouter un avis
            </h3>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Note */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Votre note *
              </label>
              <div className="flex items-center space-x-2">
                <StarRating
                  rating={formData.rating}
                  interactive={true}
                  onRatingChange={handleRatingChange}
                  size={24}
                  showValue={true}
                />
                {formData.rating > 0 && (
                  <span className="text-sm text-gray-600 ml-2">
                    {formData.rating === 1 && 'Très mauvais'}
                    {formData.rating === 2 && 'Mauvais'}
                    {formData.rating === 3 && 'Moyen'}
                    {formData.rating === 4 && 'Bon'}
                    {formData.rating === 5 && 'Excellent'}
                  </span>
                )}
              </div>
            </div>

            {/* Titre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Titre de votre avis *
              </label>
              <Input
                value={formData.title}
                onChange={(value) => setFormData(prev => ({ ...prev, title: value }))}
                placeholder="Ex: Excellent séjour, Très décevant..."

                required
              />
            </div>

            {/* Commentaire */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Votre commentaire *
              </label>
              <textarea
                value={formData.comment}
                onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
                placeholder="Partagez votre expérience..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                rows={4}
                maxLength={1000}
                required
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-gray-500">
                  Minimum 10 caractères
                </span>
                <span className="text-xs text-gray-500">
                  {formData.comment.length}/1000
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={onCancel}
                className="flex-1"
                disabled={loading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={loading || formData.rating === 0 || !formData.title.trim() || !formData.comment.trim()}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Envoi...
                  </>
                ) : (
                  <>
                    <Send size={16} className="mr-2" />
                    Publier
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReviewForm; 