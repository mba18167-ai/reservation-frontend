import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, User, Mail, Phone, MapPin, Calendar, Shield, UserCheck, UserX } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface UserDetail {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  user_type: 'client' | 'admin';
  is_active: boolean;
  is_verified: boolean;
  date_of_birth: string;
  created_at: string;
  last_login: string;
  preferred_language: string;
  notification_email: boolean;
  notification_sms: boolean;
}

const AdminUserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    // Récupérer l'ID de l'utilisateur actuel
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const currentUser = JSON.parse(userData);
        setCurrentUserId(currentUser.id);
      } catch (e) {
        console.error('Erreur lors du parsing des données utilisateur:', e);
      }
    }

    loadUser();
  }, [id, navigate]);

  const loadUser = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.get(`/users/${id}/`);
      setUser(response);
    } catch (error: any) {
      console.error('Erreur lors du chargement de l\'utilisateur:', error);
      toast.error('Erreur lors du chargement de l\'utilisateur');
      navigate('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: boolean) => {
    const action = newStatus ? 'activer' : 'désactiver';
    const confirmed = window.confirm(`Êtes-vous sûr de vouloir ${action} cet utilisateur ?`);
    
    if (!confirmed) {
      return;
    }

    try {
      await apiService.patch(`/users/${id}/`, { 
        is_active: newStatus 
      });
      
      // Recharger les données utilisateur
      await loadUser();
      toast.success(`Utilisateur ${action} avec succès`);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      
      if (error.response?.data?.error) {
        const errorCode = error.response.data.error;
        const errorMessage = error.response.data.message;
        
        switch (errorCode) {
          case 'self_deactivation_forbidden':
            toast.error('❌ Vous ne pouvez pas désactiver votre propre compte administrateur');
            break;
          case 'superuser_deactivation_forbidden':
            toast.error('❌ Vous ne pouvez pas désactiver un autre superutilisateur');
            break;
          default:
            toast.error(errorMessage || 'Erreur lors de la mise à jour du statut');
        }
      } else {
        toast.error('Erreur lors de la mise à jour du statut');
      }
    }
  };

  const isCurrentUser = () => {
    return currentUserId === user?.id;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de l'utilisateur...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Utilisateur non trouvé</p>
          <Button onClick={() => navigate('/admin/users')} className="mt-4">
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
              <button
                onClick={() => navigate('/admin/users')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">
                Détails de l'utilisateur
                {isCurrentUser() && (
                  <span className="ml-2 inline-flex items-center px-2 py-1 rounded text-sm font-medium bg-blue-100 text-blue-800">
                    Vous
                  </span>
                )}
              </h1>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={() => navigate(`/admin/users/${id}/edit`)}
                variant="secondary"
              >
                <Edit size={16} className="mr-2" />
                Modifier
              </Button>
              {user.is_active ? (
                <div title={isCurrentUser() ? "Vous ne pouvez pas désactiver votre propre compte" : "Désactiver"}>
                  <Button
                    onClick={() => handleStatusChange(false)}
                    variant="secondary"
                    disabled={isCurrentUser()}
                  >
                    <UserX size={16} className="mr-2" />
                    Désactiver
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => handleStatusChange(true)}
                  variant="secondary"
                >
                  <UserCheck size={16} className="mr-2" />
                  Activer
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations de base */}
            <Card>
              <div className="flex items-center space-x-4 mb-6">
                <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-primary-600 font-medium text-xl">
                    {user.first_name[0]}{user.last_name[0]}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {user.first_name} {user.last_name}
                  </h2>
                  <p className="text-gray-600">@{user.username}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom d'utilisateur</label>
                  <div className="flex items-center space-x-2">
                    <User size={16} className="text-gray-400" />
                    <span className="text-gray-900">{user.username}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type d'utilisateur</label>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.user_type === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user.user_type === 'admin' ? 'Administrateur' : 'Client'}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <div className="flex items-center space-x-2">
                    <Mail size={16} className="text-gray-400" />
                    <span className="text-gray-900">{user.email || 'Non renseigné'}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                  <div className="flex items-center space-x-2">
                    <Phone size={16} className="text-gray-400" />
                    <span className="text-gray-900">{user.phone}</span>
                  </div>
                </div>

                {user.address && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                    <div className="flex items-start space-x-2">
                      <MapPin size={16} className="text-gray-400 mt-0.5" />
                      <span className="text-gray-900">{user.address}</span>
                    </div>
                  </div>
                )}

                {user.date_of_birth && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
                    <div className="flex items-center space-x-2">
                      <Calendar size={16} className="text-gray-400" />
                      <span className="text-gray-900">
                        {new Date(user.date_of_birth).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Statut et permissions */}
            <Card>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Statut et permissions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Statut du compte</label>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {user.is_active ? 'Actif' : 'Inactif'}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vérification</label>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.is_verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user.is_verified ? 'Vérifié' : 'Non vérifié'}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Langue préférée</label>
                  <span className="text-gray-900">{user.preferred_language.toUpperCase()}</span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notifications</label>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${user.notification_email ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                      <span className="text-sm text-gray-600">Email: {user.notification_email ? 'Activées' : 'Désactivées'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${user.notification_sms ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                      <span className="text-sm text-gray-600">SMS: {user.notification_sms ? 'Activées' : 'Désactivées'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Informations secondaires */}
          <div className="space-y-6">
            {/* Dates importantes */}
            <Card>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Dates importantes</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Créé le</label>
                  <span className="text-gray-900">
                    {new Date(user.created_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dernière connexion</label>
                  <span className="text-gray-900">
                    {user.last_login ? new Date(user.last_login).toLocaleDateString('fr-FR') : 'Jamais'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Actions rapides */}
            <Card>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Actions rapides</h3>
              <div className="space-y-3">
                <Button
                  onClick={() => navigate(`/admin/users/${id}/edit`)}
                  className="w-full"
                  variant="secondary"
                >
                  <Edit size={16} className="mr-2" />
                  Modifier l'utilisateur
                </Button>
                
                {user.is_active ? (
                  <div title={isCurrentUser() ? "Vous ne pouvez pas désactiver votre propre compte" : "Désactiver l'utilisateur"}>
                    <Button
                      onClick={() => handleStatusChange(false)}
                      className="w-full"
                      variant="secondary"
                      disabled={isCurrentUser()}
                    >
                      <UserX size={16} className="mr-2" />
                      Désactiver
                    </Button>
                  </div>
                ) : (
                  <Button
                    onClick={() => handleStatusChange(true)}
                    className="w-full"
                    variant="secondary"
                  >
                    <UserCheck size={16} className="mr-2" />
                    Activer
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUserDetailPage; 