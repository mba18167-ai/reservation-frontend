import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Filter, Grid, List, Search } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import apiService from '../services/api';
import toast from 'react-hot-toast';

interface Hotel {
  id: number;
  name: string;
  location: string;
  price: number;
  rating: number;
  stars: number;
  image: string;
  description: string;
  amenities: string[];
}

const HotelsPage: React.FC = () => {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    rating: '',
    stars: '',
  });

  useEffect(() => {
    (async () => {
      try {
        const res: any = await apiService.getHotels();
        const items: any[] = (res && (res.results || res)) || [];
        const mapped: Hotel[] = items.map((h: any) => ({
          id: h.id,
          name: h.name,
          location: h.city ? `${h.city}${h.country ? ', ' + h.country : ''}` : (h.address || ''),
          price: h.room_types && h.room_types.length ? Number(h.room_types[0].price_per_night) : 0,
          rating: Number(h.rating || 0),
          stars: Number(h.stars || 0),
          image: h.images && h.images.length ? (h.images[0].image || h.images[0].url || '') : '',
          description: h.description || '',
          amenities: [
            ...(h.wifi ? ['Wi-Fi'] : []),
            ...(h.pool ? ['Piscine'] : []),
            ...(h.restaurant ? ['Restaurant'] : []),
            ...(h.spa ? ['Spa'] : []),
            ...(h.gym ? ['Gym'] : []),
          ],
        }));
        setHotels(mapped);
      } catch (err: any) {
        toast.error(err?.message || 'Impossible de charger les hôtels');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredHotels = hotels.filter(hotel => {
    const matchesSearch = hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         hotel.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPrice = (!filters.minPrice || hotel.price >= parseInt(filters.minPrice)) &&
                        (!filters.maxPrice || hotel.price <= parseInt(filters.maxPrice));
    const matchesRating = !filters.rating || hotel.rating >= parseInt(filters.rating);
    const matchesStars = !filters.stars || hotel.stars >= parseInt(filters.stars);

    return matchesSearch && matchesPrice && matchesRating && matchesStars;
  });

  const handleHotelClick = (hotel: Hotel) => {
    navigate(`/hotels/${hotel.id}`, { state: { hotel } });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des hôtels...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Hôtels</h1>
              <p className="text-gray-600 mt-2">
                Découvrez les meilleurs hôtels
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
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
                    Étoiles minimum
                  </label>
                  <select
                    value={filters.stars}
                    onChange={(e) => setFilters({ ...filters, stars: e.target.value })}
                    className="input w-full"
                  >
                    <option value="">Toutes</option>
                    <option value="5">5 étoiles</option>
                    <option value="4">4+ étoiles</option>
                    <option value="3">3+ étoiles</option>
                    <option value="2">2+ étoiles</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Liste des hôtels */}
          <div className="lg:col-span-3">
            <div className="mb-6">
              <p className="text-gray-600">
                {filteredHotels.length} hôtel{filteredHotels.length !== 1 ? 's' : ''} trouvé{filteredHotels.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {filteredHotels.map((hotel) => (
                <Card key={hotel.id} className="overflow-hidden cursor-pointer" hover onClick={() => handleHotelClick(hotel)}>
                  <div className="h-48 bg-gray-200 overflow-hidden">
                    {hotel.image ? (
                      <img
                        src={hotel.image}
                        alt={hotel.name}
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
                        <h3 className="font-semibold text-gray-900">{hotel.name}</h3>
                        <p className="text-sm text-gray-600 flex items-center mt-1">
                          <MapPin size={14} className="mr-1" />
                          {hotel.location}
                        </p>
                      </div>
                      <div className="flex items-center">
                        <Star size={16} className="text-yellow-400 fill-current mr-1" />
                        <span className="text-sm font-medium">{hotel.rating}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center mb-2">
                      {[...Array(Math.max(0, Math.min(5, hotel.stars)))].map((_, i) => (
                        <Star key={i} size={14} className="text-yellow-400 fill-current" />
                      ))}
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {hotel.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-1 mb-3">
                      {hotel.amenities.slice(0, 3).map((amenity, index) => (
                        <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          {amenity}
                        </span>
                      ))}
                      {hotel.amenities.length > 3 && (
                        <span className="text-xs text-gray-500">+{hotel.amenities.length - 3} autres</span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold text-primary-600">
                          {hotel.price ? hotel.price.toLocaleString() : '—'} MRU
                        </span>
                        <span className="text-sm text-gray-500"> {hotel.price ? '/ nuit' : ''}</span>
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

export default HotelsPage; 