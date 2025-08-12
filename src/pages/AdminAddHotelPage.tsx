import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Hotel, 
  Save, 
  X, 
  Upload,
  MapPin,
  Star,
  Users,
  Wifi,
  Car,
  Coffee,
  Heart
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface HotelForm {
  name: string;
  address: string;
  city: string;
  country: string;
  description: string;
  stars: number;
  price: number;
  roomsCount: number;
  amenities: string[];
  phone: string;
  email: string;
  checkInTime: string;
  checkOutTime: string;
  images: File[];
  videos: File[];
}

const AdminAddHotelPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdminLoggedIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<HotelForm>({
    name: '',
    address: '',
    city: '',
    country: '',
    description: '',
    stars: 3,
    price: 0,
    roomsCount: 0,
    amenities: [],
    phone: '',
    email: '',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    images: [],
    videos: [],
  });

  useEffect(() => {
    // Vérifier si l'admin est connecté via le contexte
    if (!isAdminLoggedIn) {
      console.log('Admin non connecté, redirection vers login');
      navigate('/login');
      return;
    }
  }, [navigate, isAdminLoggedIn]);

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

    // Validation des champs obligatoires
    if (!formData.name || !formData.city || !formData.country || !formData.description) {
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

    // Validation des fichiers
    if (formData.images.length === 0) {
      toast.error('Veuillez ajouter au moins une image');
      setLoading(false);
      return;
    }

    try {
      // Upload des images vers Cloudinary
      const imageUrls: string[] = [];
      if (formData.images.length > 0) {
        try {
          console.log('DEBUG: Starting upload of', formData.images.length, 'images');
          const uploadResults = await apiService.uploadMultipleFiles(formData.images, 'hotel');
          console.log('DEBUG: Upload results:', uploadResults);
          imageUrls.push(...uploadResults.map((result: any) => {
            console.log('DEBUG: Processing result:', result);
            console.log('DEBUG: Result keys:', Object.keys(result));
            // L'API Cloudinary retourne 'secure_url', pas 'url'
            const url = result.secure_url || result.url;
            console.log('DEBUG: Extracted URL:', url);
            return url;
          }));
          console.log('DEBUG: Final imageUrls:', imageUrls);
        } catch (uploadError: any) {
          console.error('Erreur upload images:', uploadError);
          toast.error(`Erreur lors de l'upload des images: ${uploadError.message}`);
          setLoading(false);
          return;
        }
      }

      // Upload des vidéos vers Cloudinary (optionnel)
      const videoUrls: string[] = [];
      if (formData.videos.length > 0) {
        try {
          const uploadResults = await apiService.uploadMultipleFiles(formData.videos, 'hotel');
          videoUrls.push(...uploadResults.map((result: any) => result.url));
        } catch (uploadError: any) {
          console.error('Erreur upload vidéos:', uploadError);
          // Ne pas bloquer la création si l'upload de vidéos échoue
          toast.error(`Attention: Erreur lors de l'upload des vidéos: ${uploadError.message}. L'hôtel sera créé sans vidéos.`);
        }
      }

      // Créer le nouvel hôtel AVEC les URLs d'images
      const hotelData = {
        name: formData.name,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        description: formData.description,
        stars: formData.stars,
        phone: formData.phone,
        email: formData.email,

        wifi: formData.amenities.includes('wifi'),
        air_conditioning: formData.amenities.includes('air_conditioning'),
        restaurant: formData.amenities.includes('restaurant'),
        pool: formData.amenities.includes('pool'),
        gym: formData.amenities.includes('gym'),
        spa: formData.amenities.includes('spa'),
        parking: formData.amenities.includes('parking'),
        airport_shuttle: formData.amenities.includes('airport_shuttle'),
        image_urls: imageUrls, // Ajouter les URLs d'images ici
        room_types: [
          {
            name: 'Chambre Standard',
            category: 'double',
            description: 'Chambre confortable avec tous les équipements essentiels',
            price_per_night: formData.price,
            capacity: 2,
            is_available: true
          }
        ]
      };

      // Créer l'hôtel via l'API avec les images
      console.log('DEBUG: Sending hotel data:', hotelData);
      console.log('DEBUG: image_urls in hotelData:', hotelData.image_urls);
      console.log('DEBUG: About to call apiService.createHotel...');
      const hotelResponse: any = await apiService.createHotel(hotelData);
      console.log('DEBUG: apiService.createHotel response:', hotelResponse);

      toast.success('Hôtel ajouté avec succès');
      navigate('/admin/hotels');
      
    } catch (error: any) {
      console.error('Erreur lors de la création:', error);
      console.log('DEBUG: Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers
      });
      
      // Afficher les détails de l'erreur si disponibles
      if (error.response?.data) {
        const errorData = error.response.data;
        console.log('DEBUG: Error data:', errorData);
        if (errorData.errors) {
          // Erreurs de validation
          Object.keys(errorData.errors).forEach(field => {
            console.log(`DEBUG: Field error - ${field}:`, errorData.errors[field]);
            toast.error(`${field}: ${errorData.errors[field][0]}`);
          });
        } else if (errorData.error) {
          console.log('DEBUG: Error message:', errorData.error);
          toast.error(errorData.error);
        } else {
          console.log('DEBUG: Generic error');
          toast.error('Erreur lors de la création de l\'hôtel');
        }
      } else {
        console.log('DEBUG: No error response data');
        toast.error(error?.message || 'Erreur lors de la création de l\'hôtel');
      }
    } finally {
      setLoading(false);
    }
  };

  const amenitiesList = [
    { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
    { id: 'parking', label: 'Parking', icon: Car },
    { id: 'restaurant', label: 'Restaurant', icon: Coffee },
    { id: 'pool', label: 'Piscine', icon: Heart },
    { id: 'spa', label: 'Spa', icon: Heart },
    { id: 'gym', label: 'Salle de sport', icon: Heart },
    { id: 'air_conditioning', label: 'Climatisation', icon: Heart },
    { id: 'airport_shuttle', label: 'Navette aéroport', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Ajouter un hôtel</h1>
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
        <form onSubmit={handleSubmit} className="space-y-6" noValidate autoComplete="off">
          {/* Informations de base */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Hotel className="text-primary-600" size={20} />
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
                  Adresse *
                </label>
                <Input
                  value={formData.address}
                  onChange={(value) => handleInputChange('address', value)}
                  placeholder="Ex: Rue des Palmiers, Tevragh-Zeina"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ville *
                </label>
                <Input
                  value={formData.city}
                  onChange={(value) => handleInputChange('city', value)}
                  placeholder="Ex: Nouakchott"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pays *
                </label>
                <Input
                  value={formData.country}
                  onChange={(value) => handleInputChange('country', value)}
                  placeholder="Ex: Mauritanie"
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

          {/* Classification et prix */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Star className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Classification et prix</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            </div>
          </Card>

          {/* Équipements */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Wifi className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Équipements et services</h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {amenitiesList.map((amenity) => (
                <label key={amenity.id} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity.id)}
                    onChange={() => handleAmenityToggle(amenity.id)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <amenity.icon size={16} className="text-gray-600" />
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
                  value={formData.phone}
                  onChange={(value) => handleInputChange('phone', value)}
                  placeholder="+222 12345678"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(value) => handleInputChange('email', value)}
                  placeholder="contact@hotel.com"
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
              <h2 className="text-lg font-semibold text-gray-900">Images de l'hôtel</h2>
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
                        alt={`${index + 1}`}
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
              <h2 className="text-lg font-semibold text-gray-900">Vidéos de l'hôtel (optionnel)</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ajouter des vidéos (optionnel)
                </label>
                <input
                  type="file"
                  multiple
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Formats acceptés : MP4, MOV, AVI, WMV. Taille max : 50MB par vidéo. L'upload de vidéos est optionnel.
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

export default AdminAddHotelPage; 