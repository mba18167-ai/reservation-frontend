import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Users, Star, Building2, Hotel } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import toast from 'react-hot-toast';

interface FeaturedProperty {
  id: number;
  name: string;
  type: 'hotel' | 'apartment';
  location: string;
  price: number;
  rating: number;
  image: string;
  description: string;
}

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({
    destination: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
  });
  const [featuredProperties, setFeaturedProperties] = useState<FeaturedProperty[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    const fetchFeaturedProperties = async () => {
      try {
        // Récupérer les hôtels populaires (limite 4)
        const hotelsResponse: any = await apiService.get('/hotels/', {
          params: { limit: 4 }
        });
        
        // Récupérer les appartements populaires (limite 4)
        const apartmentsResponse: any = await apiService.get('/apartments/', {
          params: { limit: 4 }
        });

        // Mapper les hôtels
        const hotelProperties: FeaturedProperty[] = (hotelsResponse.results || []).map((hotel: any) => ({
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

        // Mapper les appartements
        const apartmentProperties: FeaturedProperty[] = (apartmentsResponse.results || []).map((apartment: any) => ({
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

        // Combiner et mélanger les résultats
        const allProperties = [...hotelProperties, ...apartmentProperties];
        setFeaturedProperties(allProperties.slice(0, 6)); // Limiter à 6 propriétés
      } catch (error: any) {
        console.error('Erreur lors du chargement des propriétés vedettes:', error);
        toast.error('Erreur lors du chargement des propriétés vedettes');
      } finally {
        setLoadingFeatured(false);
      }
    };

    fetchFeaturedProperties();
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams({
      destination: searchData.destination,
      check_in: searchData.checkIn,
      check_out: searchData.checkOut,
      guests: searchData.guests.toString(),
    });
    navigate(`/search?${params.toString()}`);
  };

  const handlePropertyClick = (property: FeaturedProperty) => {
    if (property.type === 'hotel') {
      navigate(`/hotels/${property.id}`);
    } else {
      navigate(`/apartments/${property.id}`);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-section min-h-screen flex items-center justify-center relative">
        <div className="hero-overlay"></div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            Trouvez votre logement à Nouakchott
          </h1>
          <p className="text-xl md:text-2xl mb-8 animate-slide-up">
            Que vous soyez local ou voyageur, découvrez les meilleurs hôtels et appartements
          </p>
          
          {/* Search Box */}
          <div className="search-box animate-bounce-in">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="search-field">
                <label className="search-label">
                  <MapPin className="icon-inside-input" size={20} />
                  Destination
                </label>
                <Input
                  placeholder="Où allez-vous ?"
                  value={searchData.destination}
                  onChange={(value) => setSearchData({ ...searchData, destination: value })}
                  className="text-gray-900 placeholder-gray-600"
                />
              </div>
              
              <div className="search-field">
                <label className="search-label">
                  <Calendar className="icon-inside-input" size={20} />
                  Date d'arrivée
                </label>
                <Input
                  type="date"
                  value={searchData.checkIn}
                  onChange={(value) => setSearchData({ ...searchData, checkIn: value })}
                  className="text-gray-900"
                  placeholder=""
                />
              </div>
              
              <div className="search-field">
                <label className="search-label">
                  <Calendar className="icon-inside-input" size={20} />
                  Date de départ
                </label>
                <Input
                  type="date"
                  value={searchData.checkOut}
                  onChange={(value) => setSearchData({ ...searchData, checkOut: value })}
                  className="text-gray-900"
                  placeholder=""
                />
              </div>
              
              <div className="search-field">
                <label className="search-label">
                  <Users className="icon-inside-input" size={20} />
                  Voyageurs
                </label>
                <select
                  value={searchData.guests}
                  onChange={(e) => setSearchData({ ...searchData, guests: parseInt(e.target.value) })}
                  className="w-full text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent px-3 py-2"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                    <option key={num} value={num} className="text-gray-900">
                      {num} {num === 1 ? 'personne' : 'personnes'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="mt-6">
              <Button
                onClick={handleSearch}
                size="lg"
                className="w-full md:w-auto"
              >
                <Search className="mr-2" size={20} />
                Rechercher
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Pourquoi choisir notre plateforme ?
            </h2>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Découvrez les meilleurs hôtels et appartements de Nouakchott, adaptés à tous les besoins.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="text-primary-600" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Logements Vérifiés
              </h3>
              <p className="text-gray-700">
                Tous nos logements sont inspectés et vérifiés pour garantir votre confort et sécurité.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-accent-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="text-accent-600" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Emplacements Premium
              </h3>
              <p className="text-gray-700">
                Des logements stratégiquement situés dans les meilleurs quartiers de Nouakchott.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-green-600" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Pour Tous
              </h3>
              <p className="text-gray-700">
                Locaux et voyageurs, nous avons des offres adaptées à tous les besoins et budgets.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Types of Accommodation */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Types de Logements
            </h2>
            <p className="text-lg text-gray-700">
              Choisissez selon vos préférences et besoins
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Hotel className="text-blue-600" size={24} />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">Hôtels</h3>
              <p className="text-gray-700 mb-6">
                Parfaits pour les courts séjours, les voyages d'affaires ou les vacances. 
                Service complet et confort optimal.
              </p>
              <Button onClick={() => navigate('/hotels')} className="w-full md:w-auto">
                Voir les hôtels
              </Button>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="text-green-600" size={24} />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">Appartements</h3>
              <p className="text-gray-700 mb-6">
                Idéaux pour les séjours prolongés, les familles ou ceux qui recherchent 
                plus d'espace et d'autonomie.
              </p>
              <Button onClick={() => navigate('/apartments')} className="w-full md:w-auto">
                Voir les appartements
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Quartiers Populaires
            </h2>
            <p className="text-lg text-gray-700">
              Découvrez les quartiers les plus appréciés de Nouakchott
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Tevragh-Zeina', image: '/images/tevragh-zeina.jpg', count: 45, description: 'Quartier moderne et résidentiel' },
              { name: 'Ksar', image: '/images/ksar.jpg', count: 32, description: 'Centre historique et commercial' },
              { name: 'Dar Naïm', image: '/images/dar-naim.jpg', count: 28, description: 'Quartier calme et familial' },
              { name: 'Toujounine', image: '/images/toujounine.jpg', count: 19, description: 'Zone en développement' },
            ].map((destination) => (
              <div key={destination.name} className="card hover:shadow-lg transition-shadow duration-300 cursor-pointer">
                <div className="h-48 bg-gray-200 rounded-t-lg overflow-hidden">
                  {destination.image ? (
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center"><span class="text-gray-600">Aucune image</span></div>';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-gray-600">Aucune image</span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{destination.name}</h3>
                  <p className="text-sm text-gray-700 mb-2">{destination.description}</p>
                  <p className="text-sm text-gray-600">{destination.count} logements disponibles</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Logements Vedettes */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Logements Vedettes
            </h2>
            <p className="text-lg text-gray-700">
              Découvrez les propriétés les plus populaires de Nouakchott
            </p>
          </div>
          {loadingFeatured ? (
            <p className="text-center text-gray-600">Chargement des propriétés vedettes...</p>
          ) : featuredProperties.length === 0 ? (
            <p className="text-center text-gray-600">Aucune propriété vedette trouvée.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((property) => (
                <Card
                  key={property.id}
                  image={property.image}
                  title={property.name}
                  location={property.location}
                  price={property.price}
                  rating={property.rating}
                  type={property.type}
                  onClick={() => handlePropertyClick(property)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Prêt à découvrir Nouakchott ?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Que vous soyez local ou de passage, trouvez votre logement idéal
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => navigate('/hotels')}
              variant="secondary"
              size="lg"
            >
              Voir les hôtels
            </Button>
            <Button
              onClick={() => navigate('/apartments')}
              variant="accent"
              size="lg"
            >
              Voir les appartements
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage; 