import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Filter, Grid, List, Search, Home } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import apiService from '../services/api';
import toast from 'react-hot-toast';

interface Apartment {
  id: number;
  name: string;
  location: string;
  price: number;
  rating: number;
  bedrooms: number;
  bathrooms: number;
  image: string;
  description: string;
  amenities: string[];
}

const ApartmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    rating: '',
    bedrooms: '',
    bathrooms: '',
  });

  useEffect(() => {
    (async () => {
      try {
        const res: any = await apiService.getApartments();
        const items: any[] = (res && (res.results || res)) || [];
        const mapped: Apartment[] = items.map((a: any) => ({
          id: a.id,
          name: a.name,
          location: a.city ? `${a.city}${a.country ? ', ' + a.country : ''}` : (a.address || ''),
          price: Number(a.price_per_night || a.total_price_per_night || 0),
          rating: Number(a.rating || 0),
          bedrooms: Number(a.bedrooms || 0),
          bathrooms: Number(a.bathrooms || 0),
          image: a.images && a.images.length ? (a.images[0].image || a.images[0].url || '') : '',
          description: a.description || '',
          amenities: [
            ...(a.wifi ? ['Wi-Fi'] : []),
            ...(a.air_conditioning ? ['Climatisation'] : []),
            ...(a.kitchen ? ['Cuisine équipée'] : []),
            ...(a.pool ? ['Piscine'] : []),
            ...(a.parking ? ['Parking'] : []),
          ],
        }));
        setApartments(mapped);
      } catch (err: any) {
        toast.error(err?.message || 'Impossible de charger les appartements');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredApartments = apartments.filter(apartment => {
    const matchesSearch = apartment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apartment.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPrice = (!filters.minPrice || apartment.price >= parseInt(filters.minPrice)) &&
                        (!filters.maxPrice || apartment.price <= parseInt(filters.maxPrice));
    const matchesRating = !filters.rating || apartment.rating >= parseInt(filters.rating);
    const matchesBedrooms = !filters.bedrooms || apartment.bedrooms >= parseInt(filters.bedrooms);
    const matchesBathrooms = !filters.bathrooms || apartment.bathrooms >= parseInt(filters.bathrooms);

    return matchesSearch && matchesPrice && matchesRating && matchesBedrooms && matchesBathrooms;
  });

  const handleApartmentClick = (apartment: Apartment) => {
    navigate(`/apartments/${apartment.id}`, { state: { apartment } });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des appartements...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Appartements</h1>
              <p className="text-gray-600 mt-2">
                Découvrez les meilleurs appartements
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid size={16} />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List size={16} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filtres */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center mb-4">
                <Filter size={20} className="mr-2" />
                <h3 className="font-semibold">Filtres</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recherche
                  </label>
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Nom ou localisation..."
                      value={searchTerm}
                      onChange={(value) => setSearchTerm(value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prix minimum
                  </label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={filters.minPrice}
                    onChange={(value) => setFilters({ ...filters, minPrice: value })}
                  />
                </div>

                <div>
                  <label className="block text sm font-medium text-gray-700 mb-2">
                    Prix maximum
                  </label>
                  <Input
                    type="number"
                    placeholder="100000"
                    value={filters.maxPrice}
                    onChange={(value) => setFilters({ ...filters, maxPrice: value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Note minimum
                  </label>
                  <select
                    value={filters.rating}
                    onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                    className="input w-full"
                  >
                    <option value="">Toutes</option>
                    <option value="4">4+ étoiles</option>
                    <option value="3">3+ étoiles</option>
                    <option value="2">2+ étoiles</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chambres minimum
                  </label>
                  <select
                    value={filters.bedrooms}
                    onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })}
                    className="input w-full"
                  >
                    <option value="">Toutes</option>
                    <option value="1">1+ chambre</option>
                    <option value="2">2+ chambres</option>
                    <option value="3">3+ chambres</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Salles de bain minimum
                  </label>
                  <select
                    value={filters.bathrooms}
                    onChange={(e) => setFilters({ ...filters, bathrooms: e.target.value })}
                    className="input w-full"
                  >
                    <option value="">Toutes</option>
                    <option value="1">1+ salle de bain</option>
                    <option value="2">2+ salles de bain</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Liste des appartements */}
          <div className="lg:col-span-3">
            <div className="mb-6">
              <p className="text-gray-600">
                {filteredApartments.length} appartement{filteredApartments.length !== 1 ? 's' : ''} trouvé{filteredApartments.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {filteredApartments.map((apartment) => (
                <Card key={apartment.id} className="overflow-hidden cursor-pointer" hover onClick={() => handleApartmentClick(apartment)}>
                  <div className="h-48 bg-gray-200 overflow-hidden">
                    {apartment.image ? (
                      <img
                        src={apartment.image}
                        alt={apartment.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center"><span class="text-gray-500">Aucune image</span></div>';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-gray-500">Aucune image</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{apartment.name}</h3>
                        <p className="text-sm text-gray-600 flex items-center mt-1">
                          <MapPin size={14} className="mr-1" />
                          {apartment.location}
                        </p>
                      </div>
                      <div className="flex items-center">
                        <Star size={16} className="text-yellow-400 fill-current mr-1" />
                        <span className="text-sm font-medium">{apartment.rating}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 mb-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <Home size={14} className="mr-1" />
                        {apartment.bedrooms} chambre{apartment.bedrooms !== 1 ? 's' : ''}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="mr-1">🛁</span>
                        {apartment.bathrooms} salle{apartment.bathrooms !== 1 ? 's' : ''} de bain
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {apartment.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-1 mb-3">
                      {apartment.amenities.slice(0, 3).map((amenity, index) => (
                        <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          {amenity}
                        </span>
                      ))}
                      {apartment.amenities.length > 3 && (
                        <span className="text-xs text-gray-500">+{apartment.amenities.length - 3} autres</span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold text-primary-600">
                          {apartment.price ? apartment.price.toLocaleString() : '—'} MRU
                        </span>
                        <span className="text-sm text-gray-500"> {apartment.price ? '/ nuit' : ''}</span>
                      </div>
                      <Button size="sm">
                        Voir détails
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApartmentsPage; 