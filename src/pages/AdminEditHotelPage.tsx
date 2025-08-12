import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  Star, 
  Users, 
  Upload, 
  X, 
  Save,
  Wifi,
  Car,
  Coffee,
  Heart
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import apiService from '../services/api';
import toast from 'react-hot-toast';

interface HotelForm {
  name: string;
  location: string;
  description: string;
  stars: number;
  price: number;
  roomsCount: number;
  amenities: string[];
  contactPhone: string;
  contactEmail: string;
  website: string;
  checkInTime: string;
  checkOutTime: string;
  images: File[];
  videos: File[];
}

const AdminEditHotelPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<HotelForm>({
    name: '',
    location: '',
    description: '',
    stars: 3,
    price: 0,
    roomsCount: 0,
    amenities: [],
    contactPhone: '',
    contactEmail: '',
    website: '',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    images: [],
    videos: [],
  });

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    // Charger les données de l'hôtel
    loadHotelData();
  }, [navigate, id]);

  const loadHotelData = async () => {
    if (!id) return;

    try {
      const response = await apiService.getHotel(Number(id));
      const hotelData = response.data || response;

      setFormData({
        name: hotelData.name || '',
        location: hotelData.city ? `${hotelData.city}, ${hotelData.country}` : (hotelData.address || ''),
        description: hotelData.description || '',
        stars: hotelData.stars || 3,
        price: hotelData.room_types && hotelData.room_types.length ? Number(hotelData.room_types[0].price_per_night) : 0,
        roomsCount: hotelData.room_types?.length || 0,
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
        website: '',
        checkInTime: '14:00',
        checkOutTime: '11:00',
        images: [],
        videos: [],
      });
    } catch (error: any) {
      console.error('Erreur lors du chargement de l\'hôtel:', error);
      toast.error('Erreur lors du chargement de l\'hôtel');
      navigate('/admin/hotels');
    }
  };

  const handleInputChange = (field: keyof HotelForm, value: string | number | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newImages = Array.from(files);
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...newImages]
      }));
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newVideos = Array.from(files);
      setFormData(prev => ({
        ...prev,
        videos: [...prev.videos, ...newVideos]
      }));
    }
  };

  const removeVideo = (index: number) => {
    setFormData(prev => ({
      ...prev,
      videos: prev.videos.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    setLoading(true);

    // Validation
    if (!formData.name || !formData.location || !formData.description) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      setLoading(false);
      return;
    }

    if (formData.price <= 0) {
      toast.error('Le prix doit être supérieur à 0');
      setLoading(false);
      return;
    }

    if (formData.roomsCount <= 0) {
      toast.error('Le nombre de chambres doit être supérieur à 0');
      setLoading(false);
      return;
    }

    try {
      // Upload des nouvelles images vers Cloudinary
      const imageUrls: string[] = [];
      if (formData.images.length > 0) {
        try {
          const uploadResults = await apiService.uploadMultipleFiles(formData.images, 'hotel');
          imageUrls.push(...uploadResults.map((result: any) => result.secure_url || result.url));
        } catch (uploadError: any) {
          console.error('Erreur lors de l\'upload des images:', uploadError);
          toast.error('Erreur lors de l\'upload des images');
          setLoading(false);
          return;
        }
      }

      // Préparer les données pour l'API
      const hotelData = {
        name: formData.name,
        description: formData.description,
        address: formData.location.split(',')[0]?.trim() || formData.location,
        city: formData.location.split(',')[1]?.trim() || 'Nouakchott',
        country: 'Mauritanie',
        phone: formData.contactPhone,
        email: formData.contactEmail,
        stars: formData.stars,
        wifi: formData.amenities.includes('Wi-Fi'),
        air_conditioning: formData.amenities.includes('Climatisation'),
        restaurant: formData.amenities.includes('Restaurant'),
        pool: formData.amenities.includes('Piscine'),
        gym: formData.amenities.includes('Salle de sport'),
        spa: formData.amenities.includes('Spa'),
        parking: formData.amenities.includes('Parking'),
        airport_shuttle: formData.amenities.includes('Navette aéroport'),
        image_urls: imageUrls,
        room_types: [
          {
            name: 'Chambre Standard',
            category: 'double',
            description: 'Chambre confortable avec tous les équipements essentiels',
            capacity: 2,
            price_per_night: formData.price,
            is_available: true
          }
        ]
      };

      // Mettre à jour l'hôtel via l'API
      await apiService.updateHotel(Number(id), hotelData);

      toast.success('Hôtel modifié avec succès');
      navigate('/admin/hotels');
      
      setLoading(false);
      
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      toast.error('Erreur lors de la modification de l\'hôtel');
      setLoading(false);
    }
  };

  const amenitiesList = [
    { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
    { id: 'parking', label: 'Parking', icon: Car },
    { id: 'restaurant', label: 'Restaurant', icon: Coffee },
    { id: 'piscine', label: 'Piscine', icon: Heart },
    { id: 'spa', label: 'Spa', icon: Heart },
    { id: 'gym', label: 'Salle de sport', icon: Heart },
    { id: 'climatisation', label: 'Climatisation', icon: Heart },
    { id: 'room-service', label: 'Room Service', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Modifier l'hôtel</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="secondary" onClick={() => navigate('/admin/hotels')}>
                <X size={16} className="mr-2" />
                Annuler
              </Button>
              <Button onClick={handleSubmit} disabled={loading}>
                <Save size={16} className="mr-2" />
                {loading ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informations de base */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Building2 className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Informations de base</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom de l'hôtel *
                </label>
                <Input
                  value={formData.name}
                  onChange={(value) => handleInputChange('name', value)}
                  placeholder="Ex: Hôtel Azalai"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Localisation *
                </label>
                <Input
                  value={formData.location}
                  onChange={(value) => handleInputChange('location', value)}
                  placeholder="Ex: Centre-ville, Nouakchott"
                  required
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Description détaillée de l'hôtel..."
                  className="input min-h-[100px]"
                  required
                />
              </div>
            </div>
          </Card>

          {/* Prix et capacité */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <DollarSign className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Prix et capacité</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prix par nuit (MRU) *
                </label>
                <Input
                  type="number"
                  value={formData.price.toString()}
                  onChange={(value) => handleInputChange('price', parseInt(value) || 0)}
                  placeholder="45000"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de chambres *
                </label>
                <Input
                  type="number"
                  value={formData.roomsCount.toString()}
                  onChange={(value) => handleInputChange('roomsCount', parseInt(value) || 0)}
                  placeholder="120"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre d'étoiles
                </label>
                <select
                  value={formData.stars}
                  onChange={(e) => handleInputChange('stars', parseInt(e.target.value))}
                  className="input"
                >
                  <option value={1}>1 étoile</option>
                  <option value={2}>2 étoiles</option>
                  <option value={3}>3 étoiles</option>
                  <option value={4}>4 étoiles</option>
                  <option value={5}>5 étoiles</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Services et équipements */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Star className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Services et équipements</h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {amenitiesList.map((amenity) => (
                <label key={amenity.id} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity.label)}
                    onChange={() => handleAmenityToggle(amenity.label)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">{amenity.label}</span>
                </label>
              ))}
            </div>
          </Card>

          {/* Contact */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <MapPin className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Informations de contact</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone
                </label>
                <Input
                  value={formData.contactPhone}
                  onChange={(value) => handleInputChange('contactPhone', value)}
                  placeholder="+222 12345678"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(value) => handleInputChange('contactEmail', value)}
                  placeholder="contact@hotel.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site web
                </label>
                <Input
                  value={formData.website}
                  onChange={(value) => handleInputChange('website', value)}
                  placeholder="https://www.hotel.com"
                />
              </div>
            </div>
          </Card>

          {/* Horaires */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Users className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Horaires d'arrivée et départ</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heure d'arrivée (check-in)
                </label>
                <Input
                  type="time"
                  value={formData.checkInTime}
                  onChange={(value) => handleInputChange('checkInTime', value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heure de départ (check-out)
                </label>
                <Input
                  type="time"
                  value={formData.checkOutTime}
                  onChange={(value) => handleInputChange('checkOutTime', value)}
                />
              </div>
            </div>
          </Card>

          {/* Images */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Upload className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Ajouter des images</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ajouter des images
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Formats acceptés : JPG, PNG, GIF. Taille max : 5MB par image.
                </p>
              </div>
              
              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Image ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Vidéos */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Upload className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Ajouter des vidéos</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ajouter des vidéos
                </label>
                <input
                  type="file"
                  multiple
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Formats acceptés : MP4, MOV, AVI, WMV. Taille max : 50MB par vidéo.
                </p>
              </div>
              
              {formData.videos.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formData.videos.map((video, index) => (
                    <div key={index} className="relative">
                      <video
                        src={URL.createObjectURL(video)}
                        controls
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeVideo(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </form>
      </div>
    </div>
  );
};

export default AdminEditHotelPage; 