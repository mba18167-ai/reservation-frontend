import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Hotel, 
  Building2, 
  Calendar, 
  Star, 
  DollarSign, 
  TrendingUp, 
  Settings, 
  LogOut,
  Plus,
  Edit,
  Trash2,
  Eye,
  BarChart3,
  FileText,
  MessageSquare
} from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface AdminStats {
  totalUsers: number;
  totalHotels: number;
  totalApartments: number;
  totalReservations: number;
  totalRevenue: number;
  averageRating: number;
}

interface RecentActivity {
  id: number;
  type: 'reservation' | 'user' | 'hotel' | 'apartment' | 'review';
  title: string;
  description: string;
  time: string;
  status: 'success' | 'warning' | 'error';
}

const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalHotels: 0,
    totalApartments: 0,
    totalReservations: 0,
    totalRevenue: 0,
    averageRating: 0,
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    // Charger les statistiques
    loadStats();
    loadRecentActivities();
  }, [navigate]);

  const loadStats = async () => {
    try {
      setLoading(true);
      
      // Charger les statistiques depuis l'API
      const [usersResponse, hotelsResponse, apartmentsResponse, reservationsResponse] = await Promise.all([
        apiService.get('/users/'),
        apiService.get('/hotels/'),
        apiService.get('/apartments/'),
        apiService.get('/reservations/'),
      ]) as any[];

      // Calculer les statistiques
      const totalUsers = usersResponse.count || 0;
      const totalHotels = hotelsResponse.count || 0;
      const totalApartments = apartmentsResponse.count || 0;
      const totalReservations = reservationsResponse.count || 0;
      
      // Calculer le revenu total (somme de toutes les réservations)
      const totalRevenue = (reservationsResponse.results || []).reduce((sum: number, reservation: any) => {
        return sum + (parseFloat(reservation.total_amount?.toString() || '0'));
      }, 0);

      // Calculer la note moyenne (moyenne des notes des hôtels et appartements)
      const allHotels = hotelsResponse.results || [];
      const allApartments = apartmentsResponse.results || [];
      const allRatings = [
        ...allHotels.map((hotel: any) => parseFloat(hotel.rating?.toString() || '0')),
        ...allApartments.map((apartment: any) => parseFloat(apartment.rating?.toString() || '0'))
      ].filter(rating => rating > 0);
      
      const averageRating = allRatings.length > 0 
        ? allRatings.reduce((sum, rating) => sum + rating, 0) / allRatings.length 
        : 0;

      setStats({
        totalUsers,
        totalHotels,
        totalApartments,
        totalReservations,
        totalRevenue,
        averageRating: Math.round(averageRating * 10) / 10, // Arrondir à 1 décimale
      });
    } catch (error: any) {
      console.error('Erreur lors du chargement des statistiques:', error);
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const loadRecentActivities = async () => {
    try {
      // Charger les activités récentes depuis l'API
      const [recentReservations, recentUsers] = await Promise.all([
        apiService.get('/reservations/', { params: { limit: 5 } }),
        apiService.get('/users/', { params: { limit: 5 } }),
      ]) as any[];

      const activities: RecentActivity[] = [];

      // Ajouter les réservations récentes
      (recentReservations.results || []).forEach((reservation: any) => {
        const propertyName = reservation.hotel?.name || reservation.apartment?.name || 'Propriété inconnue';
        activities.push({
          id: reservation.id,
          type: 'reservation',
          title: 'Nouvelle réservation',
          description: `${propertyName} - ${reservation.number_of_guests} personne(s) - ${reservation.total_amount?.toLocaleString()} MRU`,
          time: new Date(reservation.created_at).toLocaleString('fr-FR'),
          status: 'success',
        });
      });

      // Ajouter les nouveaux utilisateurs
      (recentUsers.results || []).forEach((user: any) => {
        activities.push({
          id: user.id,
          type: 'user',
          title: 'Nouvel utilisateur',
          description: `${user.first_name} ${user.last_name} s'est inscrit`,
          time: new Date(user.created_at).toLocaleString('fr-FR'),
          status: 'success',
        });
      });

      // Trier par date de création (plus récent en premier)
      activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      
      setRecentActivities(activities.slice(0, 10)); // Limiter à 10 activités
    } catch (error: any) {
      console.error('Erreur lors du chargement des activités récentes:', error);
      toast.error('Erreur lors du chargement des activités récentes');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdminLoggedIn');
    localStorage.removeItem('adminUser');
    toast.success('Déconnexion réussie');
    navigate('/login');
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    // Navigation vers les différentes sections
    switch (tab) {
      case 'users':
        navigate('/admin/users');
        break;
      case 'hotels':
        navigate('/admin/hotels');
        break;
      case 'apartments':
        navigate('/admin/apartments');
        break;
      case 'reservations':
        navigate('/admin/reservations');
        break;
      case 'reviews':
        navigate('/admin/reviews');
        break;
      case 'settings':
        navigate('/admin/settings');
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Administrateur</span>
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOut size={16} className="mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
              { id: 'users', label: 'Utilisateurs', icon: Users },
              { id: 'hotels', label: 'Hôtels', icon: Hotel },
              { id: 'apartments', label: 'Appartements', icon: Building2 },
              { id: 'reservations', label: 'Réservations', icon: Calendar },
              { id: 'reviews', label: 'Avis', icon: Star },
              { id: 'settings', label: 'Paramètres', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <tab.icon size={16} />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="text-blue-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Utilisateurs</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Hotel className="text-green-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Hôtels</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalHotels}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Building2 className="text-purple-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Appartements</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalApartments}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Calendar className="text-orange-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Réservations</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalReservations}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Revenue and Rating */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Revenus</h3>
              <TrendingUp className="text-green-600" size={20} />
            </div>
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="text-green-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-3xl font-bold text-gray-900">
                  {(stats.totalRevenue / 1000000).toFixed(1)}M MRU
                </p>
                <p className="text-sm text-green-600">+12% ce mois</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Note moyenne</h3>
              <Star className="text-yellow-500" size={20} />
            </div>
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Star className="text-yellow-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-3xl font-bold text-gray-900">{stats.averageRating}</p>
                <p className="text-sm text-gray-600">sur 5 étoiles</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Activités récentes</h3>
            <Button variant="secondary" size="sm">
              Voir tout
            </Button>
          </div>
          
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${
                  activity.status === 'success' ? 'bg-green-500' :
                  activity.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{activity.title}</p>
                  <p className="text-sm text-gray-600">{activity.description}</p>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions rapides</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button onClick={() => navigate('/admin/hotels/add')} className="w-full">
              <Plus size={16} className="mr-2" />
              Ajouter un hôtel
            </Button>
            <Button onClick={() => navigate('/admin/apartments/add')} className="w-full">
              <Plus size={16} className="mr-2" />
              Ajouter un appartement
            </Button>
            <Button onClick={() => navigate('/admin/users')} className="w-full">
              <Users size={16} className="mr-2" />
              Gérer les utilisateurs
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage; 