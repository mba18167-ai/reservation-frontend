import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  Users, 
  Upload, 
  X, 
  Save,
  Wifi,
  Car,
  Coffee,
  Heart,
  Bed,
  Bath
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import apiService from '../services/api';
import toast from 'react-hot-toast';

interface ApartmentForm {
  name: string;
  location: string;
  description: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  capacity: number;
  apartment_type: string;
  property_type: string;
  amenities: string[];
  hostName: string;
  hostPhone: string;
  hostEmail: string;
  checkInTime: string;
  checkOutTime: string;
  images: File[];
  videos: File[];
}

const AdminEditApartmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ApartmentForm>({
    name: '',
    location: '',
    description: '',
    price: 0,
    bedrooms: 1,
    bathrooms: 1,
    capacity: 2,
    apartment_type: 'one_bedroom',
    property_type: 'apartment',
    amenities: [],
    hostName: '',
    hostPhone: '',
    hostEmail: '',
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

    // Charger les données de l'appartement
    loadApartmentData();
  }, [navigate, id]);

  const loadApartmentData = async () => {
    if (!id) return;

    try {
      const response = await apiService.getApartment(Number(id));
      const apartmentData = response.data || response;

      setFormData({
        name: apartmentData.name || '',
        location: apartmentData.city ? `${apartmentData.city}, ${apartmentData.country}` : (apartmentData.address || ''),
        description: apartmentData.description || '',
        price: Number(apartmentData.price_per_night || 0),
        bedrooms: Number(apartmentData.bedrooms || 1),
        bathrooms: Number(apartmentData.bathrooms || 1),
        capacity: Number(apartmentData.max_guests || 2),
        apartment_type: apartmentData.apartment_type || 'one_bedroom',
        property_type: apartmentData.property_type || 'apartment',
        amenities: [
          ...(apartmentData.wifi ? ['wifi'] : []),
          ...(apartmentData.air_conditioning ? ['air_conditioning'] : []),
          ...(apartmentData.heating ? ['heating'] : []),
          ...(apartmentData.kitchen ? ['kitchen'] : []),
          ...(apartmentData.washing_machine ? ['washing_machine'] : []),
          ...(apartmentData.dryer ? ['dryer'] : []),
          ...(apartmentData.tv ? ['tv'] : []),
          ...(apartmentData.balcony ? ['balcony'] : []),
          ...(apartmentData.terrace ? ['terrace'] : []),
          ...(apartmentData.garden ? ['garden'] : []),
          ...(apartmentData.parking ? ['parking'] : []),
          ...(apartmentData.elevator ? ['elevator'] : []),
          ...(apartmentData.pool ? ['pool'] : []),
          ...(apartmentData.gym ? ['gym'] : []),
        ],
        hostName: apartmentData.owner ? `${apartmentData.owner.first_name || ''} ${apartmentData.owner.last_name || ''}`.trim() : '',
        hostPhone: apartmentData.owner?.phone || '',
        hostEmail: apartmentData.owner?.email || '',
        checkInTime: '14:00',
        checkOutTime: '11:00',
        images: [],
        videos: [],
      });
    } catch (error: any) {
      console.error('Erreur lors du chargement de l\'appartement:', error);
      toast.error('Erreur lors du chargement de l\'appartement');
      navigate('/admin/apartments');
    }
  };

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

    if (formData.bedrooms <= 0) {
      toast.error('Le nombre de chambres doit être supérieur à 0');
      setLoading(false);
      return;
    }

    if (!formData.hostName) {
      toast.error('Le nom de l\'hôte est obligatoire');
      setLoading(false);
      return;
    }

    try {
      // Upload des nouvelles images vers Cloudinary
      const imageUrls: string[] = [];
      if (formData.images.length > 0) {
        try {
          const uploadResults = await apiService.uploadMultipleFiles(formData.images, 'apartment');
          imageUrls.push(...uploadResults.map((result: any) => result.secure_url || result.url));
        } catch (uploadError: any) {
          console.error('Erreur lors de l\'upload des images:', uploadError);
          toast.error('Erreur lors de l\'upload des images');
          setLoading(false);
          return;
        }
      }

      // Préparer les données pour l'API
      const apartmentData = {
        name: formData.name,
        description: formData.description,
        address: formData.location.split(',')[0]?.trim() || formData.location,
        city: formData.location.split(',')[1]?.trim() || 'Nouakchott',
        country: 'Mauritanie',
        apartment_type: formData.apartment_type,
        property_type: formData.property_type,
        bedrooms: formData.bedrooms,
        bathrooms: formData.bathrooms,
        max_guests: formData.capacity,
        price_per_night: formData.price,
        surface_area: 50, // Valeur par défaut
        floor: 1, // Valeur par défaut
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
        image_urls: imageUrls,
      };

      // Mettre à jour l'appartement via l'API
      await apiService.updateApartment(Number(id), apartmentData);

      toast.success('Appartement modifié avec succès');
      navigate('/admin/apartments');
      
      setLoading(false);
      
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      toast.error('Erreur lors de la modification de l\'appartement');
      setLoading(false);
    }
  };

  const amenitiesList = [
    { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
    { id: 'parking', label: 'Parking', icon: Car },
    { id: 'cuisine', label: 'Cuisine équipée', icon: Coffee },
    { id: 'climatisation', label: 'Climatisation', icon: Heart },
    { id: 'terrasse', label: 'Terrasse/Balcon', icon: Heart },
    { id: 'machine-laver', label: 'Machine à laver', icon: Heart },
    { id: 'tv', label: 'Télévision', icon: Heart },
    { id: 'securite', label: 'Sécurité', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Modifier l'appartement</h1>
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
                  Localisation *
                </label>
                <Input
                  value={formData.location}
                  onChange={(value) => handleInputChange('location', value)}
                  placeholder="Ex: Ksar, Nouakchott"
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
                  value={formData.capacity.toString()}
                  onChange={(value) => handleInputChange('capacity', parseInt(value) || 2)}
                  placeholder="4"
                />
              </div>
            </div>
          </Card>

          {/* Services et équipements */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Heart className="text-primary-600" size={20} />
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
                  value={formData.hostName}
                  onChange={(value) => handleInputChange('hostName', value)}
                  placeholder="Ex: Fatima Diallo"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone de l'hôte
                </label>
                <Input
                  value={formData.hostPhone}
                  onChange={(value) => handleInputChange('hostPhone', value)}
                  placeholder="+222 12345678"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email de l'hôte
                </label>
                <Input
                  type="email"
                  value={formData.hostEmail}
                  onChange={(value) => handleInputChange('hostEmail', value)}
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

export default AdminEditApartmentPage; 