import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MessageCircle, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Star,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import StarRating from '../components/ui/StarRating';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface Review {
  id: number;
  user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  property: {
    id: number;
    name: string;
    type: 'hotel' | 'apartment';
  };
  rating: number;
  title: string;
  comment: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

const AdminReviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('all');

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    loadReviews();
  }, [navigate]);

  const loadReviews = async () => {
    try {
      setLoading(true);
      
      // Charger les avis d'hôtels
      const hotelReviewsResponse: any = await apiService.get('/hotels/reviews/');
      const hotelReviews = (hotelReviewsResponse.results || []).map((review: any) => ({
        ...review,
        property: {
          id: review.hotel.id,
          name: review.hotel.name,
          type: 'hotel' as const,
        }
      }));

      // Charger les avis d'appartements
      const apartmentReviewsResponse: any = await apiService.get('/apartments/reviews/');
      const apartmentReviews = (apartmentReviewsResponse.results || []).map((review: any) => ({
        ...review,
        property: {
          id: review.apartment.id,
          name: review.apartment.name,
          type: 'apartment' as const,
        }
      }));

      // Combiner et trier par date
      const allReviews = [...hotelReviews, ...apartmentReviews].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      
      setReviews(allReviews);
    } catch (error: any) {
      console.error('Erreur lors du chargement des avis:', error);
      toast.error('Erreur lors du chargement des avis');
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationToggle = async (reviewId: number, isVerified: boolean) => {
    try {
      // Mettre à jour le statut de vérification via l'API
      await apiService.patch(`/reviews/${reviewId}/`, { is_verified: !isVerified });
      
      // Mettre à jour l'état local
      setReviews(reviews.map(review => 
        review.id === reviewId ? { ...review, is_verified: !isVerified } : review
      ));
      toast.success(`Avis ${!isVerified ? 'vérifié' : 'non vérifié'}`);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour:', error);
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) {
      try {
        await apiService.delete(`/reviews/${reviewId}/`);
        setReviews(reviews.filter(review => review.id !== reviewId));
        toast.success('Avis supprimé');
      } catch (error: any) {
        console.error('Erreur lors de la suppression:', error);
        toast.error('Erreur lors de la suppression de l\'avis');
      }
    }
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = 
      review.user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRating = ratingFilter === 'all' || review.rating === parseInt(ratingFilter);
    const matchesVerification = verificationFilter === 'all' || 
      (verificationFilter === 'verified' && review.is_verified) ||
      (verificationFilter === 'unverified' && !review.is_verified);
    const matchesPropertyType = propertyTypeFilter === 'all' || review.property.type === propertyTypeFilter;
    
    return matchesSearch && matchesRating && matchesVerification && matchesPropertyType;
  });

  const getVerificationBadge = (isVerified: boolean) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        isVerified 
          ? 'bg-green-100 text-green-800' 
          : 'bg-yellow-100 text-yellow-800'
      }`}>
        {isVerified ? (
          <>
            <CheckCircle size={12} className="mr-1" />
            Vérifié
          </>
        ) : (
          <>
            <AlertTriangle size={12} className="mr-1" />
            Non vérifié
          </>
        )}
      </span>
    );
  };

  const getPropertyTypeBadge = (type: string) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        type === 'hotel' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
      }`}>
        {type === 'hotel' ? 'Hôtel' : 'Appartement'}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des avis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Gestion des Avis</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="secondary" onClick={() => navigate('/admin/dashboard')}>
                Retour au tableau de bord
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rechercher</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input
                  placeholder="Utilisateur, propriété, contenu..."
                  value={searchTerm}
                  onChange={setSearchTerm}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Note</label>
              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="input"
              >
                <option value="all">Toutes les notes</option>
                <option value="5">5 étoiles</option>
                <option value="4">4 étoiles</option>
                <option value="3">3 étoiles</option>
                <option value="2">2 étoiles</option>
                <option value="1">1 étoile</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Vérification</label>
              <select
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="input"
              >
                <option value="all">Tous les statuts</option>
                <option value="verified">Vérifiés</option>
                <option value="unverified">Non vérifiés</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={propertyTypeFilter}
                onChange={(e) => setPropertyTypeFilter(e.target.value)}
                className="input"
              >
                <option value="all">Tous les types</option>
                <option value="hotel">Hôtels</option>
                <option value="apartment">Appartements</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <Button variant="secondary" className="w-full">
                <Filter size={16} className="mr-2" />
                Filtrer
              </Button>
            </div>
          </div>
        </Card>

        {/* Reviews Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Propriété
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Note
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avis
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-primary-600 font-medium">
                              {review.user.first_name[0]}{review.user.last_name[0]}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {review.user.first_name} {review.user.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{review.user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{review.property.name}</div>
                      {getPropertyTypeBadge(review.property.type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StarRating rating={review.rating} size={16} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <div className="text-sm font-medium text-gray-900 mb-1">
                          {review.title}
                        </div>
                        <div className="text-sm text-gray-600 line-clamp-2">
                          {review.comment}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getVerificationBadge(review.is_verified)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(review.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleVerificationToggle(review.id, review.is_verified)}
                          className={`${
                            review.is_verified 
                              ? 'text-yellow-600 hover:text-yellow-900' 
                              : 'text-green-600 hover:text-green-900'
                          }`}
                          title={review.is_verified ? 'Marquer comme non vérifié' : 'Marquer comme vérifié'}
                        >
                          {review.is_verified ? <XCircle size={16} /> : <CheckCircle size={16} />}
                        </button>
                        <button
                          onClick={() => navigate(`/admin/reviews/${review.id}`)}
                          className="text-primary-600 hover:text-primary-900"
                          title="Voir les détails"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => navigate(`/admin/reviews/${review.id}/edit`)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Modifier"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteReview(review.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Supprimer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <Button variant="secondary" size="sm">
                Précédent
              </Button>
              <Button variant="secondary" size="sm">
                Suivant
              </Button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Affichage de <span className="font-medium">1</span> à <span className="font-medium">{filteredReviews.length}</span> sur{' '}
                  <span className="font-medium">{reviews.length}</span> résultats
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <Button variant="secondary" size="sm">
                    Précédent
                  </Button>
                  <Button variant="secondary" size="sm">
                    Suivant
                  </Button>
                </nav>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminReviewsPage; 