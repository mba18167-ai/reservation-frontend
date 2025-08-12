import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Hotel, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Plus,
  Star,
  MapPin,
  DollarSign,
  Calendar,
  Users
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';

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
  createdAt: string;
}

const AdminHotelsPage: React.FC = () => {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [starsFilter, setStarsFilter] = useState('all');

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    loadHotels();
  }, [navigate]);

  const loadHotels = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.get('/hotels/');
      
      // Mapper les données de l'API vers l'interface Hotel
      const mappedHotels: Hotel[] = (response.results || []).map((hotel: any) => ({
        id: hotel.id,
        name: hotel.name,
        location: `${hotel.city}, ${hotel.country}`,
        price: hotel.room_types && hotel.room_types.length > 0 
          ? parseFloat(hotel.room_types[0].price_per_night.toString()) 
          : 0,
        rating: parseFloat(hotel.rating?.toString() || '0'),
        status: 'active' as const, // Par défaut actif
        stars: hotel.stars || 0,
        roomsCount: hotel.room_types?.length || 0,
        availableRooms: hotel.room_types?.length || 0, // Simplifié pour l'instant
        image: hotel.images && hotel.images.length > 0 
          ? hotel.images[0].image 
          : '/images/default-hotel.jpg',
        images: hotel.images?.map((img: any) => img.image) || [],
        description: hotel.description || '',
        amenities: [
          hotel.wifi && 'Wi-Fi',
          hotel.air_conditioning && 'Climatisation',
          hotel.restaurant && 'Restaurant',
          hotel.pool && 'Piscine',
          hotel.gym && 'Salle de sport',
          hotel.spa && 'Spa',
          hotel.parking && 'Parking',
          hotel.airport_shuttle && 'Navette aéroport',
        ].filter(Boolean) as string[],
        contactPhone: hotel.phone || '',
        contactEmail: hotel.email || '',
        createdAt: hotel.created_at || '',
      }));
      
      setHotels(mappedHotels);
    } catch (error: any) {
      console.error('Erreur lors du chargement des hôtels:', error);
      toast.error('Erreur lors du chargement des hôtels');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (hotelId: number, newStatus: 'active' | 'inactive' | 'maintenance') => {
    try {
      // Mettre à jour le statut via l'API
      await apiService.patch(`/hotels/${hotelId}/`, { status: newStatus });
      
      // Mettre à jour l'état local
      setHotels(hotels.map(hotel => 
        hotel.id === hotelId ? { ...hotel, status: newStatus } : hotel
      ));
      toast.success(`Statut de l'hôtel mis à jour`);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  const handleDeleteHotel = async (hotelId: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet hôtel ?')) {
      try {
        await apiService.delete(`/hotels/${hotelId}/`);
        setHotels(hotels.filter(hotel => hotel.id !== hotelId));
        toast.success('Hôtel supprimé');
      } catch (error: any) {
        console.error('Erreur lors de la suppression:', error);
        toast.error('Erreur lors de la suppression de l\'hôtel');
      }
    }
  };

  const filteredHotels = hotels.filter(hotel => {
    const matchesSearch = hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         hotel.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || hotel.status === statusFilter;
    const matchesStars = starsFilter === 'all' || hotel.stars === parseInt(starsFilter);
    
    return matchesSearch && matchesStatus && matchesStars;
  });

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-red-100 text-red-800',
      maintenance: 'bg-yellow-100 text-yellow-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses]}`}>
        {status === 'active' ? 'Actif' : status === 'inactive' ? 'Inactif' : 'Maintenance'}
      </span>
    );
  };

  const renderStars = (stars: number) => {
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={14}
            className={i < stars ? 'text-yellow-400 fill-current' : 'text-gray-300'}
          />
        ))}
        <span className="ml-1 text-xs text-gray-500">({stars})</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des hôtels...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Gestion des Hôtels</h1>
            </div>
            <Button onClick={() => navigate('/admin/hotels/add')}>
              <Plus size={16} className="mr-2" />
              Ajouter un hôtel
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rechercher</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input
                  placeholder="Nom ou localisation..."
                  value={searchTerm}
                  onChange={setSearchTerm}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input"
              >
                <option value="all">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Étoiles</label>
              <select
                value={starsFilter}
                onChange={(e) => setStarsFilter(e.target.value)}
                className="input"
              >
                <option value="all">Toutes les étoiles</option>
                <option value="5">5 étoiles</option>
                <option value="4">4 étoiles</option>
                <option value="3">3 étoiles</option>
                <option value="2">2 étoiles</option>
                <option value="1">1 étoile</option>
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

        {/* Hotels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel) => (
            <Card key={hotel.id} className="overflow-hidden">
              {/* Hotel Image */}
              <div className="h-48 bg-gray-200 overflow-hidden">
                {hotel.image && hotel.image !== '/images/default-hotel.jpg' ? (
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/images/default-hotel.jpg';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-gray-500">Aucune image</span>
                  </div>
                )}
              </div>
              
              {/* Hotel Info */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{hotel.name}</h3>
                  {getStatusBadge(hotel.status)}
                </div>
                
                <div className="flex items-center text-gray-600 mb-2">
                  <MapPin size={14} className="mr-1" />
                  <span className="text-sm">{hotel.location}</span>
                </div>
                
                <div className="flex items-center justify-between mb-3">
                  {renderStars(hotel.stars)}
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{hotel.price.toLocaleString()} MRU</p>
                    <p className="text-sm text-gray-500">par nuit</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Users size={14} className="mr-1" />
                    <span>{hotel.availableRooms}/{hotel.roomsCount} chambres</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Star size={14} className="mr-1 text-yellow-400" />
                    <span>{hotel.rating}</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{hotel.description}</p>
                
                {/* Amenities */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {hotel.amenities.slice(0, 3).map((amenity) => (
                    <span key={amenity} className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                      {amenity}
                    </span>
                  ))}
                  {hotel.amenities.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                      +{hotel.amenities.length - 3}
                    </span>
                  )}
                </div>
                
                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => navigate(`/admin/hotels/${hotel.id}`)}
                      className="text-primary-600 hover:text-primary-900"
                      title="Voir détails"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => navigate(`/admin/hotels/${hotel.id}/edit`)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Modifier"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteHotel(hotel.id)}
                      className="text-red-600 hover:text-red-900"
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  
                  <div className="flex space-x-1">
                    {hotel.status === 'active' ? (
                      <button
                        onClick={() => handleStatusChange(hotel.id, 'inactive')}
                        className="text-yellow-600 hover:text-yellow-900 text-xs"
                        title="Désactiver"
                      >
                        Désactiver
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStatusChange(hotel.id, 'active')}
                        className="text-green-600 hover:text-green-900 text-xs"
                        title="Activer"
                      >
                        Activer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        
        {/* Empty State */}
        {filteredHotels.length === 0 && (
          <Card className="text-center py-12">
            <Hotel className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun hôtel trouvé</h3>
            <p className="mt-1 text-sm text-gray-500">
              Aucun hôtel ne correspond à vos critères de recherche.
            </p>
            <div className="mt-6">
              <Button onClick={() => navigate('/admin/hotels/add')}>
                <Plus size={16} className="mr-2" />
                Ajouter un hôtel
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminHotelsPage; 