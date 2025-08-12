import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Star, Calendar, Users, Wifi, Car, Home, Bath, Phone, Mail, MessageCircle, Plus } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import ReviewList from '../components/ui/ReviewList';
import ReviewStats from '../components/ui/ReviewStats';
import ReviewForm from '../components/ui/ReviewForm';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface ApartmentDetail {
  id: number;
  name: string;
  location: string;
  price: number;
  rating: number;
  bedrooms: number;
  bathrooms: number;
  description: string;
  amenities: string[];
  images: string[];
  reviews: {
    id: number;
    user: string;
    rating: number;
    comment: string;
    date: string;
  }[];
  host: {
    name: string;
    rating: number;
    responseTime: string;
    languages: string[];
  };
}

const ApartmentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [apartment, setApartment] = useState<ApartmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
  });

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [ratingBreakdown, setRatingBreakdown] = useState<any>(null);

  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

  useEffect(() => {
    (async () => {
      try {
        const data: any = await apiService.getApartment(Number(id));
        const a = (data && (data.data || data)) as any;
        if (!a) throw new Error('Appartement non trouvé');
        const mapped: ApartmentDetail = {
          id: a.id,
          name: a.name,
          location: a.city ? `${a.city}${a.country ? ', ' + a.country : ''}` : (a.address || ''),
          price: Number(a.price_per_night || a.total_price_per_night || 0),
          rating: Number(a.rating || 0),
          bedrooms: Number(a.bedrooms || 0),
          bathrooms: Number(a.bathrooms || 0),
          description: a.description || '',
          amenities: [
            ...(a.wifi ? ['Wi-Fi'] : []),
            ...(a.air_conditioning ? ['Climatisation'] : []),
            ...(a.kitchen ? ['Cuisine équipée'] : []),
            ...(a.parking ? ['Parking'] : []),
            ...(a.pool ? ['Piscine'] : []),
          ],
          images: (a.images || []).map((img: any) => img.image || img.url).filter(Boolean),
          reviews: (a.reviews || []).map((r: any) => ({
            id: r.id,
            user: (r.user && (r.user.username || `${r.user.first_name || ''} ${r.user.last_name || ''}`.trim())) || 'Utilisateur',
            rating: Number(r.rating || 0),
            comment: r.comment || r.title || '',
            date: r.created_at || '',
          })),
          host: {
            name: (a.owner && (a.owner.username || `${a.owner.first_name || ''} ${a.owner.last_name || ''}`.trim())) || 'Hôte',
            rating: a.owner ? 4.8 : 0,
            responseTime: '1 heure',
            languages: ['Français', 'Arabe'],
          },
        };
        setApartment(mapped);
        
        // Charger les avis
        loadReviews();
        
        // Calculer la répartition des notes
        if (a.reviews && a.reviews.length > 0) {
          const breakdown: any = {};
          a.reviews.forEach((review: any) => {
            const rating = Number(review.rating || 0);
            breakdown[rating] = (breakdown[rating] || 0) + 1;
          });
          setRatingBreakdown(breakdown);
        }
      } catch (err: any) {
        toast.error(err?.message || "Impossible de charger l'appartement");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const loadReviews = async () => {
    try {
      setLoadingReviews(true);
      const response = await apiService.getApartmentReviews(Number(id));
      setReviews(response.results || []);
    } catch (error: any) {
      console.error('Erreur lors du chargement des avis:', error);
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleAddReview = async (reviewData: any) => {
    try {
      await apiService.createApartmentReview(Number(id), reviewData);
      setShowReviewForm(false);
      loadReviews(); // Recharger les avis
    } catch (error: any) {
      throw error;
    }
  };

  const handleBookNow = () => {
    if (!isLoggedIn) {
      toast.error('Veuillez vous connecter pour réserver');
      navigate('/login');
      return;
    }
    setShowBookingModal(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingData.checkIn || !bookingData.checkOut) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    if (new Date(bookingData.checkIn) >= new Date(bookingData.checkOut)) {
      toast.error("La date de départ doit être après la date d'arrivée");
      return;
    }
    try {
      // Récupérer les informations de l'utilisateur connecté
      const userProfile = await apiService.getProfile();
      const userData = userProfile.data || userProfile;
      
      const payload = {
        apartment: Number(id),
        check_in_date: bookingData.checkIn,
        check_out_date: bookingData.checkOut,
        guest_name: `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || userData.username,
        guest_email: userData.email,
        guest_phone: userData.phone,
        number_of_guests: bookingData.guests,
        total_amount: apartment?.price || 0,
        special_requests: '',
      } as any;
      await apiService.post('/reservations/apartments/', payload);
      toast.success('Réservation effectuée avec succès !');
      setShowBookingModal(false);
      navigate('/profile');
    } catch (error: any) {
      toast.error(error?.message || 'Erreur lors de la réservation');
    }
  };

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wi-fi':
      case 'wi-fi gratuit':
        return <Wifi size={16} />;
      case 'parking':
        return <Car size={16} />;
      case 'cuisine équipée':
        return <Home size={16} />;
      case 'machine à laver':
        return <Bath size={16} />;
      default:
        return <Star size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de l'appartement...</p>
        </div>
      </div>
    );
  }

  if (!apartment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Appartement non trouvé</h2>
          <Button onClick={() => navigate('/apartments')}>
            Retour aux appartements
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{apartment.name}</h1>
              <p className="text-gray-600 flex items-center mt-2">
                <MapPin size={16} className="mr-1" />
                {apartment.location}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Star size={20} className="text-yellow-400 fill-current mr-1" />
                <span className="font-semibold">{apartment.rating}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-8">
            {/* Images */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Photos</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {apartment.images.map((image, index) => (
                  <div key={index} className="h-48 bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={image}
                      alt={`${apartment.name} - Image ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center"><span class="text-gray-500">Image non disponible</span></div>';
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed">{apartment.description}</p>
            </div>

            {/* Caractéristiques */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Caractéristiques</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <Home size={16} className="text-gray-600" />
                  <span className="text-sm text-gray-700">{apartment.bedrooms} chambre{apartment.bedrooms !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Bath size={16} className="text-gray-600" />
                  <span className="text-sm text-gray-700">{apartment.bathrooms} salle{apartment.bathrooms !== 1 ? 's' : ''} de bain</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users size={16} className="text-gray-600" />
                  <span className="text-sm text-gray-700">Jusqu'à 4 voyageurs</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star size={16} className="text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-700">{apartment.rating}/5</span>
                </div>
              </div>
            </div>

            {/* Équipements */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Équipements</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {apartment.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    {getAmenityIcon(amenity)}
                    <span className="text-sm text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hôte */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Votre hôte</h2>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-500 text-lg font-semibold">
                    {apartment.host.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{apartment.host.name}</h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Star size={14} className="text-yellow-400 fill-current" />
                    <span>{apartment.host.rating}</span>
                    <span>•</span>
                    <span>Répond en {apartment.host.responseTime}</span>
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Langues : {apartment.host.languages.join(', ')}
                  </div>
                </div>
              </div>
            </div>

            {/* Avis */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Avis clients</h2>
              <div className="space-y-4">
                {apartment.reviews.map((review) => (
                  <div key={review.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{review.user}</span>
                      <div className="flex items-center">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} size={14} className="text-yellow-400 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm">{review.comment}</p>
                    <span className="text-xs text-gray-500">{review.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <Card className="p-6">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-primary-600 mb-2">
                    {apartment.price.toLocaleString()} MRU
                  </div>
                  <div className="text-sm text-gray-500">par nuit</div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Note moyenne</span>
                    <div className="flex items-center">
                      <Star size={16} className="text-yellow-400 fill-current mr-1" />
                      <span className="font-medium">{apartment.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Chambres</span>
                    <span className="font-medium">{apartment.bedrooms}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Salles de bain</span>
                    <span className="font-medium">{apartment.bathrooms}</span>
                  </div>
                </div>

                <Button
                  onClick={handleBookNow}
                  className="w-full mb-4"
                  size="lg"
                >
                  Réserver maintenant
                </Button>

                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Besoin d'aide ?</p>
                  <div className="flex items-center justify-center space-x-4 text-sm">
                    <a href="tel:+22212345678" className="flex items-center text-primary-600 hover:text-primary-700">
                      <Phone size={16} className="mr-1" />
                      Appeler
                    </a>
                    <a href="mailto:contact@apartment.com" className="flex items-center text-primary-600 hover:text-primary-700">
                      <Mail size={16} className="mr-1" />
                      Email
                    </a>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Section des avis */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Statistiques des avis */}
          <div className="lg:col-span-1">
            <ReviewStats
              rating={apartment.rating}
              totalReviews={apartment.reviews.length}
              ratingBreakdown={ratingBreakdown}
            />
          </div>

          {/* Liste des avis */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Avis des voyageurs
              </h2>
              {isLoggedIn && (
                <Button
                  onClick={() => setShowReviewForm(true)}
                  className="flex items-center"
                >
                  <Plus size={16} className="mr-2" />
                  Ajouter un avis
                </Button>
              )}
            </div>

            <ReviewList
              reviews={reviews}
              loading={loadingReviews}
              emptyMessage="Soyez le premier à laisser un avis sur cet appartement !"
              maxReviews={10}
            />
          </div>
        </div>
      </div>

      {/* Modal de réservation */}
      <Modal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        title="Réserver votre séjour"
      >
        <form onSubmit={handleBookingSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date d'arrivée
              </label>
              <Input
                type="date"
                value={bookingData.checkIn}
                onChange={(value) => setBookingData({ ...bookingData, checkIn: value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de départ
              </label>
              <Input
                type="date"
                value={bookingData.checkOut}
                onChange={(value) => setBookingData({ ...bookingData, checkOut: value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre de voyageurs
            </label>
            <select
              value={bookingData.guests}
              onChange={(e) => setBookingData({ ...bookingData, guests: parseInt(e.target.value) })}
              className="input w-full"
            >
              {[1, 2, 3, 4].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'voyageur' : 'voyageurs'}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Récapitulatif</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Prix par nuit</span>
                <span>{apartment.price.toLocaleString()} MRU</span>
              </div>
              <div className="flex justify-between">
                <span>Frais de service</span>
                <span>2 500 MRU</span>
              </div>
              <div className="border-t pt-2 font-semibold">
                <div className="flex justify-between">
                  <span>Total</span>
                  <span>{(apartment.price + 2500).toLocaleString()} MRU</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex space-x-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowBookingModal(false)}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="flex-1"
            >
              Confirmer la réservation
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal d'ajout d'avis */}
      <ReviewForm
        propertyId={Number(id)}
        propertyType="apartment"
        onSubmit={handleAddReview}
        onCancel={() => setShowReviewForm(false)}
        isOpen={showReviewForm}
      />
    </div>
  );
};

export default ApartmentDetailPage; 