import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, Filter, Grid, List } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import apiService from '../services/api';
import toast from 'react-hot-toast';

interface SearchResult {
  id: number;
  name: string;
  type: 'hotel' | 'apartment';
  location: string;
  price: number;
  rating: number;
  image: string;
  description: string;
}

const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    rating: '',
    type: 'all',
  });

  const destination = searchParams.get('destination') || '';
  const checkIn = searchParams.get('check_in') || '';
  const checkOut = searchParams.get('check_out') || '';
  const guests = searchParams.get('guests') || '1';

  useEffect(() => {
    const fetchSearchResults = async () => {
      try {
        setLoading(true);
        
        // Rechercher les hôtels
        const hotelsResponse: any = await apiService.get('/hotels/', {
          params: {
            search: destination,
            city: destination,
            country: destination,
          }
        });
        
        // Rechercher les appartements
        const apartmentsResponse: any = await apiService.get('/apartments/', {
          params: {
            search: destination,
            city: destination,
            country: destination,
          }
        });

        // Combiner et mapper les résultats
        const hotelResults: SearchResult[] = (hotelsResponse.results || []).map((hotel: any) => ({
          id: hotel.id,
          name: hotel.name,
          type: 'hotel' as const,
          location: `${hotel.city}, ${hotel.country}`,
          price: hotel.room_types && hotel.room_types.length > 0 
            ? parseFloat(hotel.room_types[0].price_per_night.toString()) 
            : 0,
          rating: parseFloat(hotel.rating?.toString() || '0'),
          image: hotel.images && hotel.images.length > 0 
            ? hotel.images[0].image 
            : '/images/default-hotel.jpg',
          description: hotel.description || '',
        }));

        const apartmentResults: SearchResult[] = (apartmentsResponse.results || []).map((apartment: any) => ({
          id: apartment.id,
          name: apartment.name,
          type: 'apartment' as const,
          location: `${apartment.city}, ${apartment.country}`,
          price: parseFloat(apartment.price_per_night?.toString() || '0'),
          rating: parseFloat(apartment.rating?.toString() || '0'),
          image: apartment.images && apartment.images.length > 0 
            ? apartment.images[0].image 
            : '/images/default-apartment.jpg',
          description: apartment.description || '',
        }));

        // Combiner tous les résultats
        const allResults = [...hotelResults, ...apartmentResults];
        setResults(allResults);
      } catch (error: any) {
        console.error('Erreur lors de la recherche:', error);
        toast.error('Erreur lors de la recherche');
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    if (destination) {
      fetchSearchResults();
    } else {
      setResults([]);
      setLoading(false);
    }
  }, [destination, checkIn, checkOut, guests]);

  const handleFilter = () => {
    // Appliquer les filtres côté client pour l'instant
    console.log('Filtres appliqués:', filters);
  };

  const handleBook = (result: SearchResult) => {
    if (result.type === 'hotel') {
      navigate(`/hotels/${result.id}`, {
        state: {
          checkIn,
          checkOut,
          guests,
          property: result,
        },
      });
    } else {
      navigate(`/apartments/${result.id}`, {
        state: {
          checkIn,
          checkOut,
          guests,
          property: result,
        },
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Recherche en cours...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">
                Résultats pour "{destination}"
              </h1>
              <p className="text-gray-600">
                {checkIn} - {checkOut} • {guests} {parseInt(guests) === 1 ? 'personne' : 'personnes'}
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
                    Type de logement
                  </label>
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    className="input w-full"
                  >
                    <option value="all">Tous</option>
                    <option value="hotel">Hôtels</option>
                    <option value="apartment">Appartements</option>
                  </select>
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

                <Button onClick={handleFilter} className="w-full">
                  Appliquer les filtres
                </Button>
              </div>
            </div>
          </div>

          {/* Résultats */}
          <div className="lg:col-span-3">
            <div className="mb-6">
              <p className="text-gray-600">
                {results.length} résultat{results.length !== 1 ? 's' : ''} trouvé{results.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {results.map((result) => (
                <Card key={result.id} className="overflow-hidden" hover>
                  <div className="h-48 bg-gray-200 overflow-hidden">
                    {result.image ? (
                      <img
                        src={result.image}
                        alt={result.name}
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
                        <h3 className="font-semibold text-gray-900">{result.name}</h3>
                        <p className="text-sm text-gray-600 flex items-center mt-1">
                          <MapPin size={14} className="mr-1" />
                          {result.location}
                        </p>
                      </div>
                      <div className="flex items-center">
                        <Star size={16} className="text-yellow-400 fill-current mr-1" />
                        <span className="text-sm font-medium">{result.rating}</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {result.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold text-primary-600">
                          {result.price.toLocaleString()} MRU
                        </span>
                        <span className="text-sm text-gray-500"> / nuit</span>
                      </div>
                      <Button
                        onClick={() => handleBook(result)}
                        size="sm"
                      >
                        Réserver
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

export default SearchPage; 