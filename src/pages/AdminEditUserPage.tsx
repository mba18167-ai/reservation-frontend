import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, User, Mail, Phone, Lock, MapPin, Calendar } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface UserFormData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  user_type: 'client' | 'admin';
  date_of_birth: string;
  is_verified: boolean;
  is_active: boolean;
  preferred_language: string;
  notification_email: boolean;
  notification_sms: boolean;
}

const AdminEditUserPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    user_type: 'client',
    date_of_birth: '',
    is_verified: false,
    is_active: true,
    preferred_language: 'fr',
    notification_email: true,
    notification_sms: false,
  });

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
      
      setFormData({
        username: response.username || '',
        email: response.email || '',
        first_name: response.first_name || '',
        last_name: response.last_name || '',
        phone: response.phone || '',
        address: response.address || '',
        user_type: response.user_type || 'client',
        date_of_birth: response.date_of_birth ? response.date_of_birth.split('T')[0] : '',
        is_verified: response.is_verified || false,
        is_active: response.is_active !== undefined ? response.is_active : true,
        preferred_language: response.preferred_language || 'fr',
        notification_email: response.notification_email !== undefined ? response.notification_email : true,
        notification_sms: response.notification_sms || false,
      });
    } catch (error: any) {
      console.error('Erreur lors du chargement de l\'utilisateur:', error);
      toast.error('Erreur lors du chargement de l\'utilisateur');
      navigate('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof UserFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.username.trim()) {
      toast.error('Le nom d\'utilisateur est requis');
      return false;
    }
    if (!formData.first_name.trim()) {
      toast.error('Le prénom est requis');
      return false;
    }
    if (!formData.last_name.trim()) {
      toast.error('Le nom de famille est requis');
      return false;
    }
    if (!formData.phone.trim()) {
      toast.error('Le numéro de téléphone est requis');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      
      const response = await apiService.patch(`/users/${id}/`, {
        username: formData.username,
        email: formData.email || null,
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone,
        address: formData.address,
        user_type: formData.user_type,
        date_of_birth: formData.date_of_birth || null,
        is_verified: formData.is_verified,
        is_active: formData.is_active,
        preferred_language: formData.preferred_language,
        notification_email: formData.notification_email,
        notification_sms: formData.notification_sms,
      });

      toast.success('Utilisateur mis à jour avec succès');
      navigate(`/admin/users/${id}`);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour:', error);
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        Object.keys(errors).forEach(key => {
          toast.error(`${key}: ${errors[key][0]}`);
        });
      } else if (error.response?.data?.error) {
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
            toast.error(errorMessage || 'Erreur lors de la mise à jour de l\'utilisateur');
        }
      } else {
        toast.error('Erreur lors de la mise à jour de l\'utilisateur');
      }
    } finally {
      setSaving(false);
    }
  };

  const isCurrentUser = () => {
    return currentUserId === parseInt(id || '0');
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(`/admin/users/${id}`)}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">
                Modifier l'utilisateur
                {isCurrentUser() && (
                  <span className="ml-2 inline-flex items-center px-2 py-1 rounded text-sm font-medium bg-blue-100 text-blue-800">
                    Vous
                  </span>
                )}
              </h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informations de base */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Informations de base</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom d'utilisateur *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <Input
                      type="text"
                      value={formData.username}
                      onChange={(value) => handleInputChange('username', value)}
                      placeholder="Nom d'utilisateur"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type d'utilisateur
                  </label>
                  <select
                    value={formData.user_type}
                    onChange={(e) => handleInputChange('user_type', e.target.value as 'client' | 'admin')}
                    className="input"
                  >
                    <option value="client">Client</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prénom *
                  </label>
                  <Input
                    type="text"
                    value={formData.first_name}
                    onChange={(value) => handleInputChange('first_name', value)}
                    placeholder="Prénom"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom de famille *
                  </label>
                  <Input
                    type="text"
                    value={formData.last_name}
                    onChange={(value) => handleInputChange('last_name', value)}
                    placeholder="Nom de famille"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Informations de contact</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(value) => handleInputChange('email', value)}
                      placeholder="email@exemple.com"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Téléphone *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <Input
                      type="tel"
                      value={formData.phone}
                      onChange={(value) => handleInputChange('phone', value)}
                      placeholder="+222 12 34 56 78"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adresse
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400" size={20} />
                    <textarea
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="Adresse complète"
                      className="input pl-10"
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Informations supplémentaires */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Informations supplémentaires</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de naissance
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <Input
                      type="date"
                      value={formData.date_of_birth}
                      onChange={(value) => handleInputChange('date_of_birth', value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Langue préférée
                  </label>
                  <select
                    value={formData.preferred_language}
                    onChange={(e) => handleInputChange('preferred_language', e.target.value)}
                    className="input"
                  >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>

                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.is_verified}
                      onChange={(e) => handleInputChange('is_verified', e.target.checked)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Compte vérifié</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => handleInputChange('is_active', e.target.checked)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      disabled={isCurrentUser()}
                    />
                    <span className="ml-2 text-sm text-gray-700">
                      Compte actif
                      {isCurrentUser() && (
                        <span className="ml-1 text-xs text-gray-500">(Vous ne pouvez pas désactiver votre propre compte)</span>
                      )}
                    </span>
                  </label>
                </div>

                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.notification_email}
                      onChange={(e) => handleInputChange('notification_email', e.target.checked)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Notifications par email</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.notification_sms}
                      onChange={(e) => handleInputChange('notification_sms', e.target.checked)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Notifications par SMS</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(`/admin/users/${id}`)}
                disabled={saving}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={saving}
              >
                <Save size={16} className="mr-2" />
                {saving ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AdminEditUserPage; 