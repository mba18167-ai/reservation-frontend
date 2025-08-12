import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  Star, 
  Users, 
  Phone, 
  Mail, 
  Globe,
  ArrowLeft,
  Edit,
  Trash2,
  Calendar,
  Clock
} from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import apiService from '../services/api';
import toast from 'react-hot-toast';

interface Hotel {
  id: number;
  name: string;
  location: string;
  stars: number;
  price: number;
  rating: number;
  status: 'active' | 'inactive' | 'maintenance';
  roomsCount: number;
  availableRooms?: number;
  image: string;
  images?: string[];
  videos?: string[];
  description: string;
  amenities: string[];
  contactPhone?: string;
  contactEmail?: string;
  website?: string;
  checkInTime?: string;
  checkOutTime?: string;
  createdAt: string;
}

const AdminHotelDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHotelData();
  }, [id]);

  const loadHotelData = async () => {
    if (!id) return;

    try {
      const response = await apiService.getHotel(Number(id));
      const hotelData = response.data || response;
      
      // Mapper les données de l'API vers l'interface Hotel
      const mappedHotel: Hotel = {
        id: hotelData.id,
        name: hotelData.name,
        location: hotelData.city ? `${hotelData.city}, ${hotelData.country}` : (hotelData.address || ''),
        stars: Number(hotelData.stars || 0),
        price: hotelData.room_types && hotelData.room_types.length ? Number(hotelData.room_types[0].price_per_night) : 0,
        rating: Number(hotelData.rating || 0),
        status: hotelData.is_active ? 'active' : 'inactive',
        roomsCount: hotelData.room_types?.length || 0,
        availableRooms: hotelData.room_types?.filter((rt: any) => rt.is_available)?.length || 0,
        image: hotelData.images && hotelData.images.length > 0 ? hotelData.images[0].image : '',
        images: hotelData.images?.map((img: any) => img.image) || [],
        videos: [],
        description: hotelData.description || '',
        amenities: [
          ...(hotelData.wifi ? ['Wi-Fi'] : []),
          ...(hotelData.air_conditioning ? ['Climatisation'] : []),
          ...(hotelData.restaurant ? ['Restaurant'] : []),
          ...(hotelData.pool ? ['Piscine'] : []),
          ...(hotelData.gym ? ['Salle de sport'] : []),
          ...(hotelData.spa ? ['Spa'] : []),
          ...(hotelData.parking ? ['Parking'] : []),
          ...(hotelData.airport_shuttle ? ['Navette aéroport'] : []),
        ],
        contactPhone: hotelData.phone || '',
        contactEmail: hotelData.email || '',
        createdAt: hotelData.created_at || '',
      };
      
      setHotel(mappedHotel);
    } catch (error: any) {
      console.error('Erreur lors du chargement de l\'hôtel:', error);
      toast.error('Erreur lors du chargement de l\'hôtel');
      navigate('/admin/hotels');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!hotel) return;

    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet hôtel ?')) {
      try {
        await apiService.deleteHotel(hotel.id);
        toast.success('Hôtel supprimé avec succès');
        navigate('/admin/hotels');
      } catch (error: any) {
        console.error('Erreur lors de la suppression:', error);
        toast.error('Erreur lors de la suppression de l\'hôtel');
      }
    }
  };

  const renderStars = (stars: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < stars ? 'text-yellow-400 fill-current' : 'text-gray-300'}
      />
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Hôtel non trouvé</p>
          <Button onClick={() => navigate('/admin/hotels')} className="mt-4">
            Retour à la liste
          </Button>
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
              <Button variant="secondary" onClick={() => navigate('/admin/hotels')}>
                <ArrowLeft size={16} className="mr-2" />
                Retour
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">{hotel.name}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={() => navigate(`/admin/hotels/${hotel.id}/edit`)}>
                <Edit size={16} className="mr-2" />
                Modifier
              </Button>
              <Button variant="secondary" onClick={handleDelete}>
                <Trash2 size={16} className="mr-2" />
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image principale */}
            <Card>
              <div className="relative">
                <img
                  src={hotel.image}
                  alt={hotel.name}
                  className="w-full h-64 object-cover rounded-lg"
                />
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    hotel.status === 'active' ? 'bg-green-100 text-green-800' :
                    hotel.status === 'inactive' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {hotel.status === 'active' ? 'Actif' :
                     hotel.status === 'inactive' ? 'Inactif' : 'Maintenance'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Informations détaillées */}
            <Card>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Informations détaillées</h2>
              
              <div className="space-y-6">
                {/* Description */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600">{hotel.description}</p>
                </div>

                {/* Localisation */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Localisation</h3>
                  <div className="flex items-center text-gray-600">
                    <MapPin size={16} className="mr-2" />
                    <span>{hotel.location}</span>
                  </div>
                </div>

                {/* Prix et capacité */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Prix</h3>
                    <div className="flex items-center text-gray-600">
                      <DollarSign size={16} className="mr-2" />
                      <span className="text-2xl font-bold text-primary-600">{hotel.price.toLocaleString()}</span>
                      <span className="ml-1 text-gray-500">MRU/nuit</span>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Capacité</h3>
                    <div className="flex items-center text-gray-600">
                      <Users size={16} className="mr-2" />
                      <span>{hotel.availableRooms || hotel.roomsCount}/{hotel.roomsCount} chambres disponibles</span>
                    </div>
                  </div>
                </div>

                {/* Étoiles et note */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Classification</h3>
                    <div className="flex items-center">
                      {renderStars(hotel.stars)}
                      <span className="ml-2 text-gray-600">{hotel.stars} étoiles</span>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Note moyenne</h3>
                    <div className="flex items-center">
                      <Star size={16} className="text-yellow-400 mr-1" />
                      <span className="text-gray-600">{hotel.rating}/5</span>
                    </div>
                  </div>
                </div>

                {/* Horaires */}
                {hotel.checkInTime && hotel.checkOutTime && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Horaires</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center text-gray-600">
                        <Clock size={16} className="mr-2" />
                        <span>Check-in : {hotel.checkInTime}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Clock size={16} className="mr-2" />
                        <span>Check-out : {hotel.checkOutTime}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Services et équipements */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Services et équipements</h3>
                  <div className="flex flex-wrap gap-2">
                    {hotel.amenities.map((amenity) => (
                      <span key={amenity} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact */}
            <Card>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Informations de contact</h3>
              <div className="space-y-3">
                {hotel.contactPhone && (
                  <div className="flex items-center text-gray-600">
                    <Phone size={16} className="mr-2" />
                    <span>{hotel.contactPhone}</span>
                  </div>
                )}
                {hotel.contactEmail && (
                  <div className="flex items-center text-gray-600">
                    <Mail size={16} className="mr-2" />
                    <span>{hotel.contactEmail}</span>
                  </div>
                )}
                {hotel.website && (
                  <div className="flex items-center text-gray-600">
                    <Globe size={16} className="mr-2" />
                    <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                      {hotel.website}
                    </a>
                  </div>
                )}
              </div>
            </Card>

            {/* Statistiques */}
            <Card>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Statistiques</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Date de création</span>
                  <span className="text-gray-900">{new Date(hotel.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Statut</span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    hotel.status === 'active' ? 'bg-green-100 text-green-800' :
                    hotel.status === 'inactive' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {hotel.status === 'active' ? 'Actif' :
                     hotel.status === 'inactive' ? 'Inactif' : 'Maintenance'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Galerie d'images */}
            {hotel.images && hotel.images.length > 0 && (
              <Card>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Galerie d'images</h3>
                <div className="grid grid-cols-2 gap-2">
                  {hotel.images.slice(0, 4).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Image ${index + 1}`}
                      className="w-full h-20 object-cover rounded"
                    />
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHotelDetailPage; 