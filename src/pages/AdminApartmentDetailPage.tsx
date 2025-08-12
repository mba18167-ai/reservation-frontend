import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  Users, 
  Phone, 
  Mail, 
  ArrowLeft,
  Edit,
  Trash2,
  Clock,
  Bed,
  Bath,
  Heart
} from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import apiService from '../services/api';
import toast from 'react-hot-toast';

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
  hostPhone?: string;
  hostEmail?: string;
  checkInTime?: string;
  checkOutTime?: string;
  createdAt: string;
}

const AdminApartmentDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [apartment, setApartment] = useState<Apartment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApartmentData();
  }, [id]);

  const loadApartmentData = async () => {
    if (!id) return;

    try {
      const response = await apiService.getApartment(Number(id));
      const apartmentData = response.data || response;
      
      // Mapper les données de l'API vers l'interface Apartment
      const mappedApartment: Apartment = {
        id: apartmentData.id,
        name: apartmentData.name,
        location: apartmentData.city ? `${apartmentData.city}, ${apartmentData.country}` : (apartmentData.address || ''),
        price: Number(apartmentData.price_per_night || 0),
        rating: Number(apartmentData.rating || 0),
        status: apartmentData.is_active ? 'active' : 'inactive',
        bedrooms: Number(apartmentData.bedrooms || 0),
        bathrooms: Number(apartmentData.bathrooms || 0),
        capacity: Number(apartmentData.max_guests || 0),
        image: apartmentData.images && apartmentData.images.length > 0 ? apartmentData.images[0].image : '',
        images: apartmentData.images?.map((img: any) => img.image) || [],
        videos: [],
        description: apartmentData.description || '',
        amenities: [
          ...(apartmentData.wifi ? ['Wi-Fi'] : []),
          ...(apartmentData.air_conditioning ? ['Climatisation'] : []),
          ...(apartmentData.heating ? ['Chauffage'] : []),
          ...(apartmentData.kitchen ? ['Cuisine équipée'] : []),
          ...(apartmentData.washing_machine ? ['Machine à laver'] : []),
          ...(apartmentData.dryer ? ['Sèche-linge'] : []),
          ...(apartmentData.tv ? ['Télévision'] : []),
          ...(apartmentData.balcony ? ['Balcon'] : []),
          ...(apartmentData.terrace ? ['Terrasse'] : []),
          ...(apartmentData.garden ? ['Jardin'] : []),
          ...(apartmentData.parking ? ['Parking'] : []),
          ...(apartmentData.elevator ? ['Ascenseur'] : []),
          ...(apartmentData.pool ? ['Piscine'] : []),
          ...(apartmentData.gym ? ['Salle de sport'] : []),
        ],
        hostName: apartmentData.owner ? `${apartmentData.owner.first_name || ''} ${apartmentData.owner.last_name || ''}`.trim() : 'Propriétaire',
        hostPhone: apartmentData.owner?.phone || '',
        hostEmail: apartmentData.owner?.email || '',
        createdAt: apartmentData.created_at || '',
      };
      
      setApartment(mappedApartment);
    } catch (error: any) {
      console.error('Erreur lors du chargement de l\'appartement:', error);
      toast.error('Erreur lors du chargement de l\'appartement');
      navigate('/admin/apartments');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!apartment) return;

    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet appartement ?')) {
      try {
        await apiService.deleteApartment(apartment.id);
        toast.success('Appartement supprimé avec succès');
        navigate('/admin/apartments');
      } catch (error: any) {
        console.error('Erreur lors de la suppression:', error);
        toast.error('Erreur lors de la suppression de l\'appartement');
      }
    }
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

  if (!apartment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Appartement non trouvé</p>
          <Button onClick={() => navigate('/admin/apartments')} className="mt-4">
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
              <Button variant="secondary" onClick={() => navigate('/admin/apartments')}>
                <ArrowLeft size={16} className="mr-2" />
                Retour
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">{apartment.name}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={() => navigate(`/admin/apartments/${apartment.id}/edit`)}>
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
                  src={apartment.image}
                  alt={apartment.name}
                  className="w-full h-64 object-cover rounded-lg"
                />
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    apartment.status === 'active' ? 'bg-green-100 text-green-800' :
                    apartment.status === 'inactive' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {apartment.status === 'active' ? 'Actif' :
                     apartment.status === 'inactive' ? 'Inactif' : 'Maintenance'}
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
                  <p className="text-gray-600">{apartment.description}</p>
                </div>

                {/* Localisation */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Localisation</h3>
                  <div className="flex items-center text-gray-600">
                    <MapPin size={16} className="mr-2" />
                    <span>{apartment.location}</span>
                  </div>
                </div>

                {/* Prix et capacité */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Prix</h3>
                    <div className="flex items-center text-gray-600">
                      <DollarSign size={16} className="mr-2" />
                      <span className="text-2xl font-bold text-primary-600">{apartment.price.toLocaleString()}</span>
                      <span className="ml-1 text-gray-500">MRU/nuit</span>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Capacité</h3>
                    <div className="flex items-center text-gray-600">
                      <Users size={16} className="mr-2" />
                      <span>Jusqu'à {apartment.capacity} personnes</span>
                    </div>
                  </div>
                </div>

                {/* Chambres et salles de bain */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Chambres</h3>
                    <div className="flex items-center text-gray-600">
                      <Bed size={16} className="mr-2" />
                      <span>{apartment.bedrooms} chambre{apartment.bedrooms > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Salles de bain</h3>
                    <div className="flex items-center text-gray-600">
                      <Bath size={16} className="mr-2" />
                      <span>{apartment.bathrooms} salle{apartment.bathrooms > 1 ? 's' : ''} de bain</span>
                    </div>
                  </div>
                </div>

                {/* Note moyenne */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Note moyenne</h3>
                  <div className="flex items-center">
                    <Heart size={16} className="text-red-400 mr-1" />
                    <span className="text-gray-600">{apartment.rating}/5</span>
                  </div>
                </div>

                {/* Horaires */}
                {apartment.checkInTime && apartment.checkOutTime && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Horaires</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center text-gray-600">
                        <Clock size={16} className="mr-2" />
                        <span>Check-in : {apartment.checkInTime}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Clock size={16} className="mr-2" />
                        <span>Check-out : {apartment.checkOutTime}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Services et équipements */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Services et équipements</h3>
                  <div className="flex flex-wrap gap-2">
                    {apartment.amenities.map((amenity) => (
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
            {/* Informations de l'hôte */}
            <Card>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Informations de l'hôte</h3>
              <div className="space-y-3">
                <div className="flex items-center text-gray-600">
                  <Users size={16} className="mr-2" />
                  <span className="font-medium">{apartment.hostName}</span>
                </div>
                {apartment.hostPhone && (
                  <div className="flex items-center text-gray-600">
                    <Phone size={16} className="mr-2" />
                    <span>{apartment.hostPhone}</span>
                  </div>
                )}
                {apartment.hostEmail && (
                  <div className="flex items-center text-gray-600">
                    <Mail size={16} className="mr-2" />
                    <span>{apartment.hostEmail}</span>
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
                  <span className="text-gray-900">{new Date(apartment.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Statut</span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    apartment.status === 'active' ? 'bg-green-100 text-green-800' :
                    apartment.status === 'inactive' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {apartment.status === 'active' ? 'Actif' :
                     apartment.status === 'inactive' ? 'Inactif' : 'Maintenance'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Galerie d'images */}
            {apartment.images && apartment.images.length > 0 && (
              <Card>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Galerie d'images</h3>
                <div className="grid grid-cols-2 gap-2">
                  {apartment.images.slice(0, 4).map((image, index) => (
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

export default AdminApartmentDetailPage; 