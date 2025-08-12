import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Star, Wifi, Car, Coffee, Phone, Mail, Heart, MessageCircle, Plus } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import ReviewList from '../components/ui/ReviewList';
import ReviewStats from '../components/ui/ReviewStats';
import ReviewForm from '../components/ui/ReviewForm';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface HotelDetail {
  id: number;
  name: string;
  location: string;
  price: number;
  rating: number;
  stars: number;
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
  rooms: {
    id: number;
    name: string;
    price: number;
    capacity: number;
    description: string;
  }[];
}

const HotelDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
    roomType: '',
  });

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [ratingBreakdown, setRatingBreakdown] = useState<any>(null);

  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

  useEffect(() => {
    (async () => {
      try {
        const data: any = await apiService.getHotel(Number(id));
        const h = (data && (data.data || data)) as any;
        if (!h) throw new Error("Hôtel non trouvé");
        const mapped: HotelDetail = {
          id: h.id,
          name: h.name,
          location: h.city ? `${h.city}${h.country ? ', ' + h.country : ''}` : (h.address || ''),
          price: h.room_types && h.room_types.length ? Number(h.room_types[0].price_per_night) : 0,
          rating: Number(h.rating || 0),
          stars: Number(h.stars || 0),
          description: h.description || '',
          amenities: [
            ...(h.wifi ? ['Wi-Fi'] : []),
            ...(h.pool ? ['Piscine'] : []),
            ...(h.restaurant ? ['Restaurant'] : []),
            ...(h.spa ? ['Spa'] : []),
            ...(h.gym ? ['Gym'] : []),
            ...(h.parking ? ['Parking'] : []),
          ],
          images: (h.images || []).map((img: any) => img.image || img.url).filter(Boolean),
          reviews: (h.reviews || []).map((r: any) => ({
            id: r.id,
            user: (r.user && (r.user.username || `${r.user.first_name || ''} ${r.user.last_name || ''}`.trim())) || 'Utilisateur',
            rating: Number(r.rating || 0),
            comment: r.comment || r.title || '',
            date: r.created_at || '',
          })),
          rooms: (h.room_types || []).map((rt: any) => ({
            id: rt.id,
            name: rt.name,
            price: Number(rt.price_per_night || 0),
            capacity: Number(rt.capacity || 0),
            description: rt.description || '',
          })),
        };
        setHotel(mapped);
        
        // Charger les avis
        loadReviews();
        
        // Calculer la répartition des notes
        if (h.reviews && h.reviews.length > 0) {
          const breakdown: any = {};
          h.reviews.forEach((review: any) => {
            const rating = Number(review.rating || 0);
            breakdown[rating] = (breakdown[rating] || 0) + 1;
          });
          setRatingBreakdown(breakdown);
        }
      } catch (err: any) {
        toast.error(err?.message || "Impossible de charger l'hôtel");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const loadReviews = async () => {
    try {
      setLoadingReviews(true);
      const response = await apiService.getHotelReviews(Number(id));
      setReviews(response.results || []);
    } catch (error: any) {
      console.error('Erreur lors du chargement des avis:', error);
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleAddReview = async (reviewData: any) => {
    try {
      await apiService.createHotelReview(Number(id), reviewData);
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
    if (!bookingData.checkIn || !bookingData.checkOut || !bookingData.roomType) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    if (new Date(bookingData.checkIn) >= new Date(bookingData.checkOut)) {
      toast.error("La date de départ doit être après la date d'arrivée");
      return;
    }
    try {
      const payload = {
        hotel: Number(id),
        room_type: Number(bookingData.roomType),
        check_in_date: bookingData.checkIn,
        check_out_date: bookingData.checkOut,
        number_of_guests: bookingData.guests,
        total_amount: hotel?.price || 0,
        special_requests: '',
      } as any;
      await apiService.post('/reservations/hotels/', payload);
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
      case 'restaurant':
        return <Coffee size={16} />;
      case 'piscine':
        return <Heart size={16} />;
      case 'spa':
        return <Heart size={16} />;
      default:
        return <Star size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de l'hôtel...</p>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Hôtel non trouvé</h2>
          <Button onClick={() => navigate('/hotels')}>
            Retour aux hôtels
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
              <h1 className="text-3xl font-bold text-gray-900">{hotel.name}</h1>
              <p className="text-gray-600 flex items-center mt-2">
                <MapPin size={16} className="mr-1" />
                {hotel.location}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Star size={20} className="text-yellow-400 fill-current mr-1" />
                <span className="font-semibold">{hotel.rating}</span>
              </div>
              <div className="flex items-center">
                {[...Array(hotel.stars)].map((_, i) => (
                  <Star key={i} size={16} className="text-yellow-400 fill-current" />
                ))}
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
                {hotel.images.map((image, index) => (
                  <div key={index} className="h-48 bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={image}
                      alt={`${hotel.name} - Image ${index + 1}`}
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
              <p className="text-gray-700 leading-relaxed">{hotel.description}</p>
            </div>

            {/* Équipements */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Équipements</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {hotel.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    {getAmenityIcon(amenity)}
                    <span className="text-sm text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Avis */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Avis clients</h2>
              <div className="space-y-4">
                {hotel.reviews.map((review) => (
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
                    {hotel.price.toLocaleString()} MRU
                  </div>
                  <div className="text-sm text-gray-500">par nuit</div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Note moyenne</span>
                    <div className="flex items-center">
                      <Star size={16} className="text-yellow-400 fill-current mr-1" />
                      <span className="font-medium">{hotel.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Étoiles</span>
                    <div className="flex items-center">
                      {[...Array(hotel.stars)].map((_, i) => (
                        <Star key={i} size={14} className="text-yellow-400 fill-current" />
                      ))}
                    </div>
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
                    <a href="mailto:contact@hotel.com" className="flex items-center text-primary-600 hover:text-primary-700">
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
              rating={hotel.rating}
              totalReviews={hotel.reviews.length}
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
              emptyMessage="Soyez le premier à laisser un avis sur cet hôtel !"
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de chambre
            </label>
            <select
              value={bookingData.roomType}
              onChange={(e) => setBookingData({ ...bookingData, roomType: e.target.value })}
              className="input w-full"
              required
            >
              <option value="">Sélectionnez une chambre</option>
              {hotel.rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} - {room.price.toLocaleString()} MRU
                </option>
              ))}
            </select>
          </div>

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
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'voyageur' : 'voyageurs'}
                </option>
              ))}
            </select>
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
        propertyType="hotel"
        onSubmit={handleAddReview}
        onCancel={() => setShowReviewForm(false)}
        isOpen={showReviewForm}
      />
    </div>
  );
};

export default HotelDetailPage; 