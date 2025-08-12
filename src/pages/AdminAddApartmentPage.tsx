import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Save, 
  X, 
  Upload,
  DollarSign,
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

interface ApartmentForm {
  name: string;
  address: string;
  city: string;
  country: string;
  description: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  max_guests: number;
  surface_area: number;
  floor: number;
  apartment_type: string;
  property_type: string;
  amenities: string[];
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  checkInTime: string;
  checkOutTime: string;
  images: File[];
  videos: File[];
}

const AdminAddApartmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdminLoggedIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ApartmentForm>({
    name: '',
    address: '',
    city: '',
    country: '',
    description: '',
    price: 0,
    bedrooms: 1,
    bathrooms: 1,
    max_guests: 2,
    surface_area: 0,
    floor: 1,
    apartment_type: 'one_bedroom',
    property_type: 'apartment',
    amenities: [],
    owner_name: '',
    owner_phone: '',
    owner_email: '',
    checkInTime: '15:00',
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

  const handleInputChange = (field: keyof ApartmentForm, value: string | number | string[]) => {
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

    if (formData.bedrooms <= 0) {
      toast.error('Le nombre de chambres doit être supérieur à 0');
      setLoading(false);
      return;
    }

    if (!formData.owner_name) {
      toast.error('Le nom du propriétaire est obligatoire');
      setLoading(false);
      return;
    }

    try {
      // Upload des images vers Cloudinary
      const imageUrls: string[] = [];
      if (formData.images.length > 0) {
        try {
          const uploadResults = await apiService.uploadMultipleFiles(formData.images, 'apartment');
          console.log('DEBUG: Upload results:', uploadResults);
          imageUrls.push(...uploadResults.map((result: any) => {
            console.log('DEBUG: Processing result:', result);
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
          const uploadResults = await apiService.uploadMultipleFiles(formData.videos, 'apartment');
          videoUrls.push(...uploadResults.map((result: any) => result.url));
        } catch (uploadError: any) {
          console.error('Erreur upload vidéos:', uploadError);
          // Ne pas bloquer la création si l'upload de vidéos échoue
          toast.error(`Attention: Erreur lors de l'upload des vidéos: ${uploadError.message}. L'appartement sera créé sans vidéos.`);
        }
      }

      // Créer le nouvel appartement AVEC les URLs d'images
      const apartmentData = {
        name: formData.name,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        description: formData.description,
        apartment_type: formData.apartment_type,
        property_type: formData.property_type,
        price_per_night: formData.price,
        bedrooms: formData.bedrooms,
        bathrooms: formData.bathrooms,
        max_guests: formData.max_guests,
        surface_area: formData.surface_area,
        floor: formData.floor,
        wifi: formData.amenities.includes('wifi'),
        air_conditioning: formData.amenities.includes('air_conditioning'),
        heating: formData.amenities.includes('heating'),
        kitchen: formData.amenities.includes('kitchen'),
        washing_machine: formData.amenities.includes('washing_machine'),
        dryer: formData.amenities.includes('dryer'),
        tv: formData.amenities.includes('tv'),
        balcony: formData.amenities.includes('balcony'),
        terrace: formData.amenities.includes('terrace'),
        garden: formData.amenities.includes('garden'),
        parking: formData.amenities.includes('parking'),
        elevator: formData.amenities.includes('elevator'),
        pool: formData.amenities.includes('pool'),
        gym: formData.amenities.includes('gym'),
        image_urls: imageUrls, // Ajouter les URLs d'images ici
        owner: {
          first_name: formData.owner_name.split(' ')[0] || formData.owner_name,
          last_name: formData.owner_name.split(' ').slice(1).join(' ') || '',
          phone: formData.owner_phone,
          email: formData.owner_email,
        }
      };

      // Créer l'appartement via l'API avec les images
      console.log('DEBUG: Sending apartment data:', apartmentData);
      const apartmentResponse: any = await apiService.createApartment(apartmentData);

      toast.success('Appartement ajouté avec succès');
      navigate('/admin/apartments');
      
    } catch (error: any) {
      console.error('Erreur lors de la création:', error);
      toast.error(error?.message || 'Erreur lors de la création de l\'appartement');
    } finally {
      setLoading(false);
    }
  };

  const amenitiesList = [
    { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
    { id: 'parking', label: 'Parking', icon: Car },
    { id: 'kitchen', label: 'Cuisine équipée', icon: Coffee },
    { id: 'air_conditioning', label: 'Climatisation', icon: Heart },
    { id: 'heating', label: 'Chauffage', icon: Heart },
    { id: 'washing_machine', label: 'Machine à laver', icon: Heart },
    { id: 'dryer', label: 'Sèche-linge', icon: Heart },
    { id: 'tv', label: 'Télévision', icon: Heart },
    { id: 'balcony', label: 'Balcon', icon: Heart },
    { id: 'terrace', label: 'Terrasse', icon: Heart },
    { id: 'garden', label: 'Jardin', icon: Heart },
    { id: 'elevator', label: 'Ascenseur', icon: Heart },
    { id: 'pool', label: 'Piscine', icon: Heart },
    { id: 'gym', label: 'Salle de sport', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Ajouter un appartement</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="secondary" onClick={() => navigate('/admin/apartments')}>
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
              <Building2 className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Informations de base</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom de l'appartement *
                </label>
                <Input
                  value={formData.name}
                  onChange={(value) => handleInputChange('name', value)}
                  placeholder="Ex: Appartement Marina"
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
                  placeholder="Ex: Rue des Palmiers, Ksar"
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
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type d'appartement *
                </label>
                <select
                  value={formData.apartment_type}
                  onChange={(e) => handleInputChange('apartment_type', e.target.value)}
                  className="input"
                  required
                >
                  <option value="studio">Studio</option>
                  <option value="one_bedroom">1 chambre</option>
                  <option value="two_bedroom">2 chambres</option>
                  <option value="three_bedroom">3 chambres</option>
                  <option value="four_bedroom">4 chambres</option>
                  <option value="penthouse">Penthouse</option>
                  <option value="villa">Villa</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de propriété *
                </label>
                <select
                  value={formData.property_type}
                  onChange={(e) => handleInputChange('property_type', e.target.value)}
                  className="input"
                  required
                >
                  <option value="apartment">Appartement</option>
                  <option value="house">Maison</option>
                  <option value="villa">Villa</option>
                  <option value="studio">Studio</option>
                </select>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Description détaillée de l'appartement..."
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
                  placeholder="25000"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de chambres *
                </label>
                <Input
                  type="number"
                  value={formData.bedrooms.toString()}
                  onChange={(value) => handleInputChange('bedrooms', parseInt(value) || 1)}
                  placeholder="2"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de salles de bain
                </label>
                <Input
                  type="number"
                  value={formData.bathrooms.toString()}
                  onChange={(value) => handleInputChange('bathrooms', parseInt(value) || 1)}
                  placeholder="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacité (personnes)
                </label>
                <Input
                  type="number"
                  value={formData.max_guests.toString()}
                  onChange={(value) => handleInputChange('max_guests', parseInt(value) || 2)}
                  placeholder="4"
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

          {/* Informations de l'hôte */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Users className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Informations de l'hôte</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom de l'hôte *
                </label>
                <Input
                  value={formData.owner_name}
                  onChange={(value) => handleInputChange('owner_name', value)}
                  placeholder="Ex: Fatima Diallo"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone de l'hôte
                </label>
                <Input
                  value={formData.owner_phone}
                  onChange={(value) => handleInputChange('owner_phone', value)}
                  placeholder="+222 12345678"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email de l'hôte
                </label>
                <Input
                  type="email"
                  value={formData.owner_email}
                  onChange={(value) => handleInputChange('owner_email', value)}
                  placeholder="hote@email.com"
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
              <h2 className="text-lg font-semibold text-gray-900">Images de l'appartement</h2>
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
              <h2 className="text-lg font-semibold text-gray-900">Vidéos de l'appartement (optionnel)</h2>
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

export default AdminAddApartmentPage; 