import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User as ApiUser } from '../types';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';
import apiService from '../services/api';



interface Reservation {
  id: number;
  hotel?: {
    id: number;
    name: string;
    city: string;
    country: string;
  };
  apartment?: {
    id: number;
    name: string;
    city: string;
    country: string;
  };
  room_type?: {
    id: number;
    name: string;
  };
  check_in_date: string;
  check_out_date: string;
  number_of_guests: number;
  total_amount: number;
  status: string;
  created_at: string;
}

const ProfilePage: React.FC = () => {
  const { user: authUser, isLoggedIn, logout, setUser } = useAuth();
  const [user, setLocalUser] = useState<ApiUser | null>(null);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'profile' | 'reservations'>('profile');
  const [showEditModal, setShowEditModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadingReservations, setLoadingReservations] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiService.getProfile();
        const userData = response.data || response;
        setLocalUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        toast.error('Erreur lors du chargement du profil.');
        navigate('/login');
      }
    };

    if (isLoggedIn) {
      fetchProfile();
    } else {
      navigate('/login');
    }
  }, [navigate, isLoggedIn]);

  useEffect(() => {
    if (activeTab === 'reservations' && isLoggedIn) {
      fetchReservations();
    }
  }, [activeTab, isLoggedIn]);

  const fetchReservations = async () => {
    try {
      setLoadingReservations(true);
      const response: any = await apiService.get('/reservations/');
      setReservations(response.results || []);
    } catch (error: any) {
      console.error('Failed to fetch reservations:', error);
      toast.error('Erreur lors du chargement des réservations');
    } finally {
      setLoadingReservations(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setUploading(true);
      try {
        const response = await apiService.uploadFile(file, 'profile');
        toast.success('Photo de profil mise à jour !');
        if (user) {
          const updatedUser = { ...user, profile_picture_url: (response as any).data?.url || (response as any).url };
          setLocalUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
        setUploadedImageUrl((response as any).data?.url || (response as any).url);
      } catch (error: any) {
        toast.error(error.message || 'Échec de l\'upload de l\'image.');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'Confirmée';
      case 'pending':
        return 'En attente';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center space-x-6">
            <div className="relative">
              <img
                src={user.profile_picture_url || '/images/default-profile.png'}
                alt="Photo de profil"
                className="w-24 h-24 rounded-full object-cover border-2 border-primary-500"
              />
              <label className="absolute bottom-0 right-0 bg-primary-600 text-white rounded-full p-2 cursor-pointer hover:bg-primary-700 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
                {uploading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                )}
              </label>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {user.first_name} {user.last_name}
              </h1>
              <p className="text-gray-600">{user.email}</p>
              <p className="text-sm text-gray-500">Membre depuis {new Date(user.created_at).toLocaleDateString('fr-FR')}</p>
            </div>
            <Button onClick={handleLogout} variant="secondary">
              Déconnexion
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('profile')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'profile'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Profil
              </button>
              <button
                onClick={() => setActiveTab('reservations')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'reservations'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Mes Réservations
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'profile' ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prénom
                    </label>
                    <p className="text-gray-900">{user.first_name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom
                    </label>
                    <p className="text-gray-900">{user.last_name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <p className="text-gray-900">{user.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Téléphone
                    </label>
                    <p className="text-gray-900">{user.phone}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Adresse
                    </label>
                    <p className="text-gray-900">{user.address || 'Non renseignée'}</p>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <Button onClick={() => setShowEditModal(true)}>
                    Modifier le profil
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Mes Réservations</h3>
                  <Button onClick={fetchReservations} variant="secondary" size="sm">
                    Actualiser
                  </Button>
                </div>

                {loadingReservations ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement des réservations...</p>
                  </div>
                ) : reservations.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">Aucune réservation trouvée.</p>
                    <Button onClick={() => navigate('/hotels')}>
                      Découvrir nos hôtels
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reservations.map((reservation) => (
                      <Card key={reservation.id} className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-2">
                              {reservation.hotel ? reservation.hotel.name : reservation.apartment?.name}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {reservation.hotel 
                                ? `${reservation.hotel.city}, ${reservation.hotel.country}`
                                : `${reservation.apartment?.city}, ${reservation.apartment?.country}`
                              }
                              {reservation.room_type && ` • ${reservation.room_type.name}`}
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                              <span>
                                {new Date(reservation.check_in_date).toLocaleDateString('fr-FR')} - {new Date(reservation.check_out_date).toLocaleDateString('fr-FR')}
                              </span>
                              <span>{reservation.number_of_guests} {reservation.number_of_guests === 1 ? 'personne' : 'personnes'}</span>
                              <span className="font-medium text-gray-900">
                                {reservation.total_amount.toLocaleString()} MRU
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(reservation.status)}`}>
                              {getStatusText(reservation.status)}
                            </span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal d'édition */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Modifier le profil"
      >
        <form className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prénom
              </label>
              <Input
                value={user.first_name}
                onChange={() => {}}
                placeholder="Prénom"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom
              </label>
              <Input
                value={user.last_name}
                onChange={() => {}}
                placeholder="Nom"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Téléphone
            </label>
            <Input
              value={user.phone}
              onChange={() => {}}
              placeholder="Téléphone"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adresse
            </label>
            <Input
              value={user.address || ''}
              onChange={() => {}}
              placeholder="Adresse"
            />
          </div>
          <div className="flex space-x-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowEditModal(false)}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="flex-1"
            >
              Sauvegarder
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProfilePage; 