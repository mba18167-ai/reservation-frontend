import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Phone, Lock, User, Shield } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import apiService from '../services/api';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, adminLogin } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Vérification basique
      if (!formData.phone || !formData.password) {
        toast.error('Veuillez remplir tous les champs');
        return;
      }

      // Validation basique du numéro de téléphone (format mauritanien)
      const phoneRegex = /^(\+222|222)?[0-9]{8}$/;
      if (!phoneRegex.test(formData.phone.replace(/\s/g, ''))) {
        toast.error('Veuillez entrer un numéro de téléphone valide');
        return;
      }

      // Appel API réel
      const data: any = await apiService.login(formData.phone, formData.password);
      const { access, refresh, user } = data || {};
      if (!access || !user) {
        toast.error("Informations d'authentification incorrectes");
        return;
      }

      // Stocker les tokens pour les requêtes protégées
      localStorage.setItem('token', access);
      if (refresh) localStorage.setItem('refresh', refresh);

      // Persister l'état de connexion attendu par l'app existante
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('user', JSON.stringify(user));

      // Détecter le type d'utilisateur et rediriger
      const userType = user.user_type || 'client';
      const isAdmin = userType === 'admin' || user.is_staff || user.is_superuser;

      if (isAdmin) {
        // Connexion admin
        localStorage.setItem('isAdminLoggedIn', 'true');
        adminLogin({
          id: String(user.id),
          phone: user.phone,
          name: user.first_name || user.last_name ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : (user.username || 'Administrateur'),
          userType: 'admin',
        });
        toast.success('Connexion administrateur réussie');
        navigate('/admin/dashboard');
      } else {
        // Connexion client
        login({
          id: String(user.id),
          phone: user.phone,
          name: user.first_name || user.last_name ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : (user.username || 'Utilisateur'),
          userType: 'client',
        });
        toast.success('Connexion réussie');
        navigate('/');
      }

    } catch (error: any) {
      toast.error(error?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mb-4">
            <User className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">
            Connexion
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Connectez-vous à votre compte client ou administrateur
          </p>
        </div>

        <Card className="p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                Numéro de téléphone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+222 45 25 12 34"
                  value={formData.phone}
                  onChange={(value) => setFormData({ ...formData, phone: value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Votre mot de passe"
                  value={formData.password}
                  onChange={(value) => setFormData({ ...formData, password: value })}
                  className="pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Se souvenir de moi
                </label>
              </div>

              <div className="text-sm">
                <Link to="/forgot-password" className="font-medium text-primary-600 hover:text-primary-500">
                  Mot de passe oublié ?
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              loading={loading}
            >
              Se connecter
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Pas encore de compte ?{' '}
                <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
                  S'inscrire
                </Link>
              </p>
            </div>

            {/* Informations sur les types de connexion */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center mb-2">
                <Shield className="h-4 w-4 text-blue-600 mr-2" />
                <span className="text-sm font-medium text-blue-800">Types de connexion</span>
              </div>
              <div className="text-xs text-blue-700 space-y-1">
                <p>• <strong>Client :</strong> Accès aux réservations et profil utilisateur</p>
                <p>• <strong>Administrateur :</strong> Accès au tableau de bord d'administration</p>
              </div>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage; 