import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Plus,
  Star,
  MapPin,
  DollarSign,
  Bed,
  Bath,
  Users
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface Apartment {
  id: number;
  name: string;
  location: string;
  price: number;
  rating: number;
  status: 'active' | 'inactive' | 'maintenance';
  bedrooms: number;
  bathrooms: number;
  capacity: number;
  image: string;
  images?: string[];
  videos?: string[];
  description: string;
  amenities: string[];
  hostName: string;
  createdAt: string;
}

const AdminApartmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [bedroomsFilter, setBedroomsFilter] = useState('all');

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    loadApartments();
  }, [navigate]);

  const loadApartments = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.get('/apartments/');
      
      // Mapper les données de l'API vers l'interface Apartment
      const mappedApartments: Apartment[] = (response.results || []).map((apartment: any) => ({
        id: apartment.id,
        name: apartment.name,
        location: `${apartment.city}, ${apartment.country}`,
        price: parseFloat(apartment.price_per_night?.toString() || '0'),
        rating: parseFloat(apartment.rating?.toString() || '0'),
        status: 'active' as const, // Par défaut actif
        bedrooms: apartment.bedrooms || 0,
        bathrooms: apartment.bathrooms || 0,
        capacity: apartment.max_guests || 0,
        image: apartment.images && apartment.images.length > 0 
          ? apartment.images[0].image 
          : '/images/default-apartment.jpg',
        images: apartment.images?.map((img: any) => img.image) || [],
        description: apartment.description || '',
        amenities: [
          apartment.wifi && 'Wi-Fi',
          apartment.air_conditioning && 'Climatisation',
          apartment.heating && 'Chauffage',
          apartment.kitchen && 'Cuisine équipée',
          apartment.washing_machine && 'Machine à laver',
          apartment.dryer && 'Sèche-linge',
          apartment.tv && 'Télévision',
          apartment.balcony && 'Balcon',
          apartment.terrace && 'Terrasse',
          apartment.garden && 'Jardin',
          apartment.parking && 'Parking',
          apartment.elevator && 'Ascenseur',
          apartment.pool && 'Piscine',
          apartment.gym && 'Salle de sport',
        ].filter(Boolean) as string[],
        hostName: apartment.owner ? `${apartment.owner.first_name} ${apartment.owner.last_name}` : 'Propriétaire inconnu',
        createdAt: apartment.created_at || '',
      }));
      
      setApartments(mappedApartments);
    } catch (error: any) {
      console.error('Erreur lors du chargement des appartements:', error);
      toast.error('Erreur lors du chargement des appartements');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (apartmentId: number, newStatus: 'active' | 'inactive' | 'maintenance') => {
    try {
      // Mettre à jour le statut via l'API
      await apiService.patch(`/apartments/${apartmentId}/`, { status: newStatus });
      
      // Mettre à jour l'état local
      setApartments(apartments.map(apartment => 
        apartment.id === apartmentId ? { ...apartment, status: newStatus } : apartment
      ));
      toast.success(`Statut de l'appartement mis à jour`);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  const handleDeleteApartment = async (apartmentId: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet appartement ?')) {
      try {
        await apiService.delete(`/apartments/${apartmentId}/`);
        setApartments(apartments.filter(apartment => apartment.id !== apartmentId));
        toast.success('Appartement supprimé');
      } catch (error: any) {
        console.error('Erreur lors de la suppression:', error);
        toast.error('Erreur lors de la suppression de l\'appartement');
      }
    }
  };

  const filteredApartments = apartments.filter(apartment => {
    const matchesSearch = apartment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apartment.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apartment.hostName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || apartment.status === statusFilter;
    const matchesBedrooms = bedroomsFilter === 'all' || apartment.bedrooms === parseInt(bedroomsFilter);
    
    return matchesSearch && matchesStatus && matchesBedrooms;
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

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={14}
            className={i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
          />
        ))}
        <span className="ml-1 text-xs text-gray-500">({rating})</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des appartements...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Gestion des Appartements</h1>
            </div>
            <Button onClick={() => navigate('/admin/apartments/add')}>
              <Plus size={16} className="mr-2" />
              Ajouter un appartement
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
                  placeholder="Nom, localisation ou hôte..."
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Chambres</label>
              <select
                value={bedroomsFilter}
                onChange={(e) => setBedroomsFilter(e.target.value)}
                className="input"
              >
                <option value="all">Toutes les chambres</option>
                <option value="1">1 chambre</option>
                <option value="2">2 chambres</option>
                <option value="3">3 chambres</option>
                <option value="4">4+ chambres</option>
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

        {/* Apartments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredApartments.map((apartment) => (
            <Card key={apartment.id} className="overflow-hidden">
              {/* Apartment Image */}
              <div className="h-48 bg-gray-200 overflow-hidden">
                {apartment.image && apartment.image !== '/images/default-apartment.jpg' ? (
                  <img
                    src={apartment.image}
                    alt={apartment.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/images/default-apartment.jpg';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-gray-500">Aucune image</span>
                  </div>
                )}
              </div>
              
              {/* Apartment Info */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{apartment.name}</h3>
                  {getStatusBadge(apartment.status)}
                </div>
                
                <div className="flex items-center text-gray-600 mb-2">
                  <MapPin size={14} className="mr-1" />
                  <span className="text-sm">{apartment.location}</span>
                </div>
                
                <div className="flex items-center justify-between mb-3">
                  {renderStars(apartment.rating)}
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{apartment.price.toLocaleString()} MRU</p>
                    <p className="text-sm text-gray-500">par nuit</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Bed size={14} className="mr-1" />
                    <span>{apartment.bedrooms} ch.</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Bath size={14} className="mr-1" />
                    <span>{apartment.bathrooms} sdb</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users size={14} className="mr-1" />
                    <span>{apartment.capacity} pers.</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{apartment.description}</p>
                
                <div className="text-sm text-gray-600 mb-4">
                  <span className="font-medium">Hôte :</span> {apartment.hostName}
                </div>
                
                {/* Amenities */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {apartment.amenities.slice(0, 3).map((amenity) => (
                    <span key={amenity} className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                      {amenity}
                    </span>
                  ))}
                  {apartment.amenities.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                      +{apartment.amenities.length - 3}
                    </span>
                  )}
                </div>
                
                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => navigate(`/admin/apartments/${apartment.id}`)}
                      className="text-primary-600 hover:text-primary-900"
                      title="Voir détails"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => navigate(`/admin/apartments/${apartment.id}/edit`)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Modifier"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteApartment(apartment.id)}
                      className="text-red-600 hover:text-red-900"
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  
                  <div className="flex space-x-1">
                    {apartment.status === 'active' ? (
                      <button
                        onClick={() => handleStatusChange(apartment.id, 'inactive')}
                        className="text-yellow-600 hover:text-yellow-900 text-xs"
                        title="Désactiver"
                      >
                        Désactiver
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStatusChange(apartment.id, 'active')}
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
        {filteredApartments.length === 0 && (
          <Card className="text-center py-12">
            <Building2 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun appartement trouvé</h3>
            <p className="mt-1 text-sm text-gray-500">
              Aucun appartement ne correspond à vos critères de recherche.
            </p>
            <div className="mt-6">
              <Button onClick={() => navigate('/admin/apartments/add')}>
                <Plus size={16} className="mr-2" />
                Ajouter un appartement
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminApartmentsPage; 