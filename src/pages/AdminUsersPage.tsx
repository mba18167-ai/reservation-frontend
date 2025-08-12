import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Plus,
  Mail,
  Phone,
  Calendar,
  Shield,
  UserCheck,
  UserX
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'client' | 'admin';
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  lastLogin: string;
  reservationsCount: number;
}

const AdminUsersPage: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    loadUsers();
    // Récupérer l'ID de l'utilisateur actuel depuis le localStorage ou l'API
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        setCurrentUserId(user.id);
      } catch (e) {
        console.error('Erreur lors du parsing des données utilisateur:', e);
      }
    }
  }, [navigate]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.get('/users/');
      
      // Mapper les données de l'API vers l'interface User
      const mappedUsers: User[] = (response.results || []).map((user: any) => ({
        id: user.id,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        phone: user.phone,
        role: user.user_type === 'admin' ? 'admin' as const : 'client' as const,
        status: user.is_active ? 'active' as const : 'inactive' as const,
        createdAt: user.created_at,
        lastLogin: user.last_login || user.created_at,
        reservationsCount: 0, // À implémenter si nécessaire
      }));
      
      setUsers(mappedUsers);
    } catch (error: any) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
      toast.error('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId: number, newStatus: 'active' | 'inactive') => {
    const action = newStatus === 'active' ? 'activer' : 'désactiver';
    const confirmed = window.confirm(`Êtes-vous sûr de vouloir ${action} cet utilisateur ?\n\nCliquez sur "OK" pour confirmer ou "Annuler" pour abandonner.`);
    
    if (!confirmed) {
      return;
    }

    try {
      // Mettre à jour le statut via l'API
      const response = await apiService.patch(`/users/${userId}/`, { 
        is_active: newStatus === 'active' 
      });
      
      // Recharger les utilisateurs pour avoir les données fraîches
      await loadUsers();
      toast.success(`Utilisateur ${action} avec succès`);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      
      // Gestion des erreurs spécifiques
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

  const handleDeleteUser = async (userId: number) => {
    const confirmed = window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?\n\nCette action est irréversible et désactivera définitivement le compte.\n\nCliquez sur "OK" pour confirmer ou "Annuler" pour abandonner.');
    
    if (!confirmed) {
      return;
    }

    try {
      const response = await apiService.delete(`/users/${userId}/`);
      // Recharger les utilisateurs après suppression
      await loadUsers();
      toast.success('Utilisateur supprimé avec succès');
    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);
      
      // Gestion des erreurs spécifiques
      if (error.response?.data?.error) {
        const errorCode = error.response.data.error;
        const errorMessage = error.response.data.message;
        
        switch (errorCode) {
          case 'self_deletion_forbidden':
            toast.error('❌ Vous ne pouvez pas supprimer votre propre compte');
            break;
          case 'superuser_deletion_forbidden':
            toast.error('❌ Vous ne pouvez pas supprimer un autre superutilisateur');
            break;
          default:
            toast.error(errorMessage || 'Erreur lors de la suppression de l\'utilisateur');
        }
      } else {
        toast.error('Erreur lors de la suppression de l\'utilisateur');
      }
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesStatus && matchesRole;
  });

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses]}`}>
        {status === 'active' ? 'Actif' : status === 'inactive' ? 'Inactif' : 'En attente'}
      </span>
    );
  };

  const getRoleBadge = (role: string) => {
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
      }`}>
        {role === 'admin' ? 'Admin' : 'Client'}
      </span>
    );
  };

  const isCurrentUser = (userId: number) => {
    return currentUserId === userId;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des utilisateurs...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
            </div>
            <Button onClick={() => navigate('/admin/users/add')}>
              <Plus size={16} className="mr-2" />
              Ajouter un utilisateur
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rechercher</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <Input
                  placeholder="Nom ou email..."
                  value={searchTerm}
                  onChange={setSearchTerm}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input"
              >
                <option value="all">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
                <option value="pending">En attente</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rôle</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="input"
              >
                <option value="all">Tous les rôles</option>
                <option value="client">Client</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <Button variant="secondary" className="w-full">
                <Filter size={16} className="mr-2" />
                Filtrer
              </Button>
            </div>
          </div>
        </Card>

        {/* Users Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rôle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Réservations
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dernière connexion
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className={`hover:bg-gray-50 ${isCurrentUser(user.id) ? 'bg-blue-50' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-primary-600 font-medium">
                              {user.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                            {isCurrentUser(user.id) && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                Vous
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-500">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{user.email}</div>
                      <div className="text-sm text-gray-500">{user.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.reservationsCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.lastLogin).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <div title="Voir">
                          <button
                            onClick={() => navigate(`/admin/users/${user.id}`)}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                        <div title="Modifier">
                          <button
                            onClick={() => navigate(`/admin/users/${user.id}/edit`)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit size={16} />
                          </button>
                        </div>
                        {user.status === 'active' ? (
                          <div title={isCurrentUser(user.id) ? "Vous ne pouvez pas désactiver votre propre compte" : "Désactiver"}>
                            <button
                              onClick={() => handleStatusChange(user.id, 'inactive')}
                              className={`${isCurrentUser(user.id) ? 'text-gray-400 cursor-not-allowed' : 'text-yellow-600 hover:text-yellow-900'}`}
                              disabled={isCurrentUser(user.id)}
                            >
                              <UserX size={16} />
                            </button>
                          </div>
                        ) : (
                          <div title="Activer">
                            <button
                              onClick={() => handleStatusChange(user.id, 'active')}
                              className="text-green-600 hover:text-green-900"
                            >
                              <UserCheck size={16} />
                            </button>
                          </div>
                        )}
                        <div title={isCurrentUser(user.id) ? "Vous ne pouvez pas supprimer votre propre compte" : "Supprimer"}>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className={`${isCurrentUser(user.id) ? 'text-gray-400 cursor-not-allowed' : 'text-red-600 hover:text-red-900'}`}
                            disabled={isCurrentUser(user.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <Button variant="secondary" size="sm">
                Précédent
              </Button>
              <Button variant="secondary" size="sm">
                Suivant
              </Button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Affichage de <span className="font-medium">1</span> à <span className="font-medium">{filteredUsers.length}</span> sur{' '}
                  <span className="font-medium">{users.length}</span> résultats
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <Button variant="secondary" size="sm">
                    Précédent
                  </Button>
                  <Button variant="secondary" size="sm">
                    Suivant
                  </Button>
                </nav>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminUsersPage; 