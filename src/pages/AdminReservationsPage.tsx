import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  CheckCircle,
  XCircle,
  Clock,
  User,
  Hotel,
  Building2,
  DollarSign
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface Reservation {
  id: number;
  guestName: string;
  guestEmail: string;
  propertyName: string;
  propertyType: 'hotel' | 'apartment';
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  paymentStatus: 'paid' | 'pending' | 'failed';
  createdAt: string;
  specialRequests?: string;
}

const AdminReservationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('all');

  useEffect(() => {
    // Vérifier si l'admin est connecté
    const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
      navigate('/login');
      return;
    }

    loadReservations();
  }, [navigate]);

  const loadReservations = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.get('/reservations/');
      
      // Mapper les données de l'API vers l'interface Reservation
      const mappedReservations: Reservation[] = (response.results || []).map((reservation: any) => ({
        id: reservation.id,
        guestName: reservation.user ? `${reservation.user.first_name} ${reservation.user.last_name}` : 'Client inconnu',
        guestEmail: reservation.user?.email || '',
        propertyName: reservation.hotel?.name || reservation.apartment?.name || 'Propriété inconnue',
        propertyType: reservation.hotel ? 'hotel' as const : 'apartment' as const,
        checkIn: reservation.check_in_date,
        checkOut: reservation.check_out_date,
        guests: reservation.number_of_guests || 0,
        totalPrice: parseFloat(reservation.total_amount?.toString() || '0'),
        status: reservation.status || 'pending',
        paymentStatus: reservation.payment_status || 'pending',
        createdAt: reservation.created_at,
        specialRequests: reservation.special_requests || '',
      }));
      
      setReservations(mappedReservations);
    } catch (error: any) {
      console.error('Erreur lors du chargement des réservations:', error);
      toast.error('Erreur lors du chargement des réservations');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (reservationId: number, newStatus: 'confirmed' | 'cancelled') => {
    try {
      // Mettre à jour le statut via l'API
      await apiService.patch(`/reservations/${reservationId}/`, { status: newStatus });
      
      // Mettre à jour l'état local
      setReservations(reservations.map(reservation => 
        reservation.id === reservationId ? { ...reservation, status: newStatus } : reservation
      ));
      toast.success(`Statut de la réservation mis à jour`);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  const handleDeleteReservation = async (reservationId: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette réservation ?')) {
      try {
        await apiService.delete(`/reservations/${reservationId}/`);
        setReservations(reservations.filter(reservation => reservation.id !== reservationId));
        toast.success('Réservation supprimée');
      } catch (error: any) {
        console.error('Erreur lors de la suppression:', error);
        toast.error('Erreur lors de la suppression de la réservation');
      }
    }
  };

  const filteredReservations = reservations.filter(reservation => {
    const matchesSearch = reservation.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reservation.guestEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reservation.propertyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || reservation.status === statusFilter;
    const matchesPropertyType = propertyTypeFilter === 'all' || reservation.propertyType === propertyTypeFilter;
    
    return matchesSearch && matchesStatus && matchesPropertyType;
  });

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      confirmed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800',
    };
    const statusLabels = {
      confirmed: 'Confirmée',
      pending: 'En attente',
      cancelled: 'Annulée',
      completed: 'Terminée',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses]}`}>
        {statusLabels[status as keyof typeof statusLabels]}
      </span>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusClasses = {
      paid: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
    };
    const statusLabels = {
      paid: 'Payé',
      pending: 'En attente',
      failed: 'Échoué',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses]}`}>
        {statusLabels[status as keyof typeof statusLabels]}
      </span>
    );
  };

  const getPropertyTypeIcon = (type: string) => {
    return type === 'hotel' ? <Hotel size={16} /> : <Building2 size={16} />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des réservations...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Gestion des Réservations</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {reservations.length} réservations au total
              </span>
            </div>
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
                  placeholder="Client, email ou propriété..."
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
                <option value="confirmed">Confirmée</option>
                <option value="pending">En attente</option>
                <option value="cancelled">Annulée</option>
                <option value="completed">Terminée</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={propertyTypeFilter}
                onChange={(e) => setPropertyTypeFilter(e.target.value)}
                className="input"
              >
                <option value="all">Tous les types</option>
                <option value="hotel">Hôtels</option>
                <option value="apartment">Appartements</option>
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

        {/* Reservations List */}
        <div className="space-y-4">
          {filteredReservations.map((reservation) => (
            <Card key={reservation.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex items-center space-x-2">
                      {getPropertyTypeIcon(reservation.propertyType)}
                      <span className="text-sm text-gray-500">
                        {reservation.propertyType === 'hotel' ? 'Hôtel' : 'Appartement'}
                      </span>
                    </div>
                    {getStatusBadge(reservation.status)}
                    {getPaymentStatusBadge(reservation.paymentStatus)}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{reservation.propertyName}</h3>
                      <p className="text-sm text-gray-600">{reservation.guestName}</p>
                      <p className="text-sm text-gray-500">{reservation.guestEmail}</p>
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <Calendar size={14} className="text-gray-400" />
                        <span className="text-sm font-medium">Dates</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {new Date(reservation.checkIn).toLocaleDateString('fr-FR')} - {new Date(reservation.checkOut).toLocaleDateString('fr-FR')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {Math.ceil((new Date(reservation.checkOut).getTime() - new Date(reservation.checkIn).getTime()) / (1000 * 60 * 60 * 24))} nuit(s)
                      </p>
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <User size={14} className="text-gray-400" />
                        <span className="text-sm font-medium">Voyageurs</span>
                      </div>
                      <p className="text-sm text-gray-600">{reservation.guests} personne(s)</p>
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <DollarSign size={14} className="text-gray-400" />
                        <span className="text-sm font-medium">Prix total</span>
                      </div>
                      <p className="text-lg font-bold text-gray-900">{reservation.totalPrice.toLocaleString()} MRU</p>
                    </div>
                  </div>
                  
                  {reservation.specialRequests && (
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <span className="font-medium">Demandes spéciales :</span> {reservation.specialRequests}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-gray-500">
                      Réservé le {new Date(reservation.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigate(`/admin/reservations/${reservation.id}`)}
                        className="text-primary-600 hover:text-primary-900"
                        title="Voir détails"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => navigate(`/admin/reservations/${reservation.id}/edit`)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Modifier"
                      >
                        <Edit size={16} />
                      </button>
                      {reservation.status === 'pending' && (
                        <button
                          onClick={() => handleStatusChange(reservation.id, 'confirmed')}
                          className="text-green-600 hover:text-green-900"
                          title="Confirmer"
                        >
                          <CheckCircle size={16} />
                        </button>
                      )}
                      {reservation.status === 'pending' && (
                        <button
                          onClick={() => handleStatusChange(reservation.id, 'cancelled')}
                          className="text-red-600 hover:text-red-900"
                          title="Annuler"
                        >
                          <XCircle size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteReservation(reservation.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        
        {/* Empty State */}
        {filteredReservations.length === 0 && (
          <Card className="text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune réservation trouvée</h3>
            <p className="mt-1 text-sm text-gray-500">
              Aucune réservation ne correspond à vos critères de recherche.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminReservationsPage; 