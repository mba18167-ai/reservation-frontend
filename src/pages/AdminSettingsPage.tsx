import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Settings, 
  Save, 
  Eye, 
  EyeOff, 
  Shield,
  Bell,
  Globe,
  Database,
  Mail,
  CreditCard,
  Users,
  FileText,
  Calendar
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';

interface AdminSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  language: string;
  timezone: string;
  maxGuests: number;
  minBookingDays: number;
  maxBookingDays: number;
  commissionRate: number;
  autoApproveReviews: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  maintenanceMode: boolean;
}

const AdminSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<AdminSettings>({
    siteName: 'Reservation Nouakchott',
    siteDescription: 'Plateforme de réservation d\'hôtels et appartements à Nouakchott',
    contactEmail: 'contact@reservation.com',
    contactPhone: '+222 12345678',
    address: 'Nouakchott, Mauritanie',
    currency: 'MRU',
    language: 'fr',
    timezone: 'Africa/Nouakchott',
    maxGuests: 10,
    minBookingDays: 1,
    maxBookingDays: 30,
    commissionRate: 10,
    autoApproveReviews: false,
    emailNotifications: true,
    smsNotifications: false,
    maintenanceMode: false,
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    loadSettings();
  }, [navigate]);

  const loadSettings = () => {
    // Simulation de chargement des paramètres
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    
    // Simulation de sauvegarde
    setTimeout(() => {
      toast.success('Paramètres sauvegardés avec succès');
      setLoading(false);
    }, 1000);
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    setLoading(true);
    
    // Simulation de changement de mot de passe
    setTimeout(() => {
      toast.success('Mot de passe modifié avec succès');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setLoading(false);
    }, 1000);
  };

  const handleMaintenanceToggle = () => {
    setSettings(prev => ({
      ...prev,
      maintenanceMode: !prev.maintenanceMode
    }));
    toast.success(`Mode maintenance ${!settings.maintenanceMode ? 'activé' : 'désactivé'}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
            </div>
            <Button onClick={handleSaveSettings} disabled={loading}>
              <Save size={16} className="mr-2" />
              {loading ? 'Sauvegarde...' : 'Sauvegarder'}
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Site Settings */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Globe className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Paramètres du site</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom du site
                </label>
                <Input
                  value={settings.siteName}
                  onChange={(value) => setSettings({ ...settings, siteName: value })}
                  placeholder="Nom du site"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <Input
                  value={settings.siteDescription}
                  onChange={(value) => setSettings({ ...settings, siteDescription: value })}
                  placeholder="Description du site"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email de contact
                </label>
                <Input
                  type="email"
                  value={settings.contactEmail}
                  onChange={(value) => setSettings({ ...settings, contactEmail: value })}
                  placeholder="contact@example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone de contact
                </label>
                <Input
                  value={settings.contactPhone}
                  onChange={(value) => setSettings({ ...settings, contactPhone: value })}
                  placeholder="+222 12345678"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Adresse
                </label>
                <Input
                  value={settings.address}
                  onChange={(value) => setSettings({ ...settings, address: value })}
                  placeholder="Adresse complète"
                />
              </div>
            </div>
          </Card>

          {/* Booking Settings */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Calendar className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Paramètres de réservation</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre max de voyageurs
                </label>
                <Input
                  type="number"
                  value={settings.maxGuests.toString()}
                  onChange={(value) => setSettings({ ...settings, maxGuests: parseInt(value) || 1 })}
                  placeholder="10"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jours min de réservation
                </label>
                <Input
                  type="number"
                  value={settings.minBookingDays.toString()}
                  onChange={(value) => setSettings({ ...settings, minBookingDays: parseInt(value) || 1 })}
                  placeholder="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jours max de réservation
                </label>
                <Input
                  type="number"
                  value={settings.maxBookingDays.toString()}
                  onChange={(value) => setSettings({ ...settings, maxBookingDays: parseInt(value) || 30 })}
                  placeholder="30"
                />
              </div>
            </div>
          </Card>

          {/* Business Settings */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <CreditCard className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Paramètres commerciaux</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Devise
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                  className="input"
                >
                  <option value="MRU">MRU (Ouguiya)</option>
                  <option value="EUR">EUR (Euro)</option>
                  <option value="USD">USD (Dollar)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Taux de commission (%)
                </label>
                <Input
                  type="number"
                  value={settings.commissionRate.toString()}
                  onChange={(value) => setSettings({ ...settings, commissionRate: parseFloat(value) || 0 })}
                  placeholder="10"
                />
              </div>
            </div>
          </Card>

          {/* Notification Settings */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Bell className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Paramètres de notification</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Notifications par email</h3>
                  <p className="text-sm text-gray-500">Recevoir les notifications par email</p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, emailNotifications: !settings.emailNotifications })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.emailNotifications ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Notifications SMS</h3>
                  <p className="text-sm text-gray-500">Recevoir les notifications par SMS</p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, smsNotifications: !settings.smsNotifications })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.smsNotifications ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.smsNotifications ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Approbation automatique des avis</h3>
                  <p className="text-sm text-gray-500">Approuver automatiquement les nouveaux avis</p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, autoApproveReviews: !settings.autoApproveReviews })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.autoApproveReviews ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.autoApproveReviews ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          </Card>

          {/* System Settings */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Shield className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Paramètres système</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Mode maintenance</h3>
                  <p className="text-sm text-gray-500">Mettre le site en mode maintenance</p>
                </div>
                <button
                  onClick={handleMaintenanceToggle}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.maintenanceMode ? 'bg-red-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          </Card>

          {/* Password Change */}
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <Shield className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Changer le mot de passe</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mot de passe actuel
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    placeholder="••••••••"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nouveau mot de passe
                </label>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={setNewPassword}
                  placeholder="••••••••"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmer le nouveau mot de passe
                </label>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="••••••••"
                />
              </div>
              
              <div className="flex items-end">
                <Button onClick={handlePasswordChange} disabled={loading}>
                  <Shield size={16} className="mr-2" />
                  Changer le mot de passe
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsPage; 