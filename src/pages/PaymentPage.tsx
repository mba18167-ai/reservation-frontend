import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { CreditCard, Lock, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import apiService from '../services/api';

interface PaymentForm {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
}

interface ReservationDetails {
  id: number;
  propertyName: string;
  propertyType: 'hotel' | 'apartment';
  checkIn: string;
  checkOut: string;
  guests: number;
  totalAmount: number;
  nights: number;
}

const PaymentPage: React.FC = () => {
  const { reservationId } = useParams<{ reservationId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [reservation, setReservation] = useState<ReservationDetails | null>(null);
  const [formData, setFormData] = useState<PaymentForm>({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
  });

  useEffect(() => {
    // Vérifier si l'utilisateur est connecté
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    // Charger les détails de la réservation
    if (reservationId) {
      loadReservationDetails();
    } else if (location.state?.reservation) {
      setReservation(location.state.reservation);
    } else {
      navigate('/profile');
    }
  }, [reservationId, navigate, location]);

  const loadReservationDetails = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.get(`/reservations/${reservationId}/`);
      
      const reservationData = response.data || response;
      const nights = Math.ceil(
        (new Date(reservationData.check_out_date).getTime() - 
         new Date(reservationData.check_in_date).getTime()) / (1000 * 60 * 60 * 24)
      );

      setReservation({
        id: reservationData.id,
        propertyName: reservationData.hotel?.name || reservationData.apartment?.name || 'Propriété inconnue',
        propertyType: reservationData.hotel ? 'hotel' : 'apartment',
        checkIn: reservationData.check_in_date,
        checkOut: reservationData.check_out_date,
        guests: reservationData.number_of_guests,
        totalAmount: parseFloat(reservationData.total_amount?.toString() || '0'),
        nights,
      });
    } catch (error: any) {
      console.error('Erreur lors du chargement de la réservation:', error);
      toast.error('Erreur lors du chargement de la réservation');
      navigate('/profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof PaymentForm, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.cardNumber || !formData.cardHolder || !formData.expiryDate || !formData.cvv) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    if (formData.cardNumber.replace(/\s/g, '').length !== 16) {
      toast.error('Numéro de carte invalide');
      return;
    }

    if (formData.cvv.length !== 3) {
      toast.error('Code CVV invalide');
      return;
    }

    setProcessing(true);

    try {
      // Simuler un paiement (remplacer par l'intégration réelle Stripe/PayPal)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mettre à jour le statut de la réservation
      if (reservationId) {
        await apiService.patch(`/reservations/${reservationId}/`, {
          payment_status: 'paid',
          status: 'confirmed'
        });
      }

      toast.success('Paiement effectué avec succès !');
      navigate('/profile', { 
        state: { 
          message: 'Votre réservation a été confirmée et payée avec succès.' 
        } 
      });
    } catch (error: any) {
      console.error('Erreur lors du paiement:', error);
      toast.error('Erreur lors du paiement. Veuillez réessayer.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des détails de paiement...</p>
        </div>
      </div>
    );
  }

  if (!reservation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Réservation non trouvée</h2>
          <p className="text-gray-600 mb-4">Impossible de charger les détails de la réservation.</p>
          <Button onClick={() => navigate('/profile')}>
            Retour au profil
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="secondary"
            onClick={() => navigate('/profile')}
            className="mb-4"
          >
            <ArrowLeft size={16} className="mr-2" />
            Retour au profil
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Paiement sécurisé</h1>
          <p className="text-gray-600 mt-2">Finalisez votre réservation en toute sécurité</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Détails de la réservation */}
          <div>
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Détails de la réservation</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Propriété</span>
                  <span className="font-medium">{reservation.propertyName}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Type</span>
                  <span className="font-medium capitalize">
                    {reservation.propertyType === 'hotel' ? 'Hôtel' : 'Appartement'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Dates</span>
                  <span className="font-medium">
                    {new Date(reservation.checkIn).toLocaleDateString('fr-FR')} - {new Date(reservation.checkOut).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Voyageurs</span>
                  <span className="font-medium">{reservation.guests} personne(s)</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Nuits</span>
                  <span className="font-medium">{reservation.nights} nuit(s)</span>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">Total à payer</span>
                    <span className="text-2xl font-bold text-primary-600">
                      {reservation.totalAmount.toLocaleString()} MRU
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Formulaire de paiement */}
          <div>
            <Card className="p-6">
              <div className="flex items-center mb-6">
                <CreditCard className="text-primary-600 mr-2" size={20} />
                <h2 className="text-xl font-semibold text-gray-900">Informations de paiement</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Numéro de carte
                  </label>
                  <Input
                    value={formData.cardNumber}
                    onChange={(value) => handleInputChange('cardNumber', formatCardNumber(value))}
                    placeholder="1234 5678 9012 3456"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Titulaire de la carte
                  </label>
                  <Input
                    value={formData.cardHolder}
                    onChange={(value) => handleInputChange('cardHolder', value.toUpperCase())}
                    placeholder="NOM PRÉNOM"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date d'expiration
                    </label>
                    <Input
                      value={formData.expiryDate}
                      onChange={(value) => handleInputChange('expiryDate', formatExpiryDate(value))}
                      placeholder="MM/AA"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Code CVV
                    </label>
                    <Input
                      value={formData.cvv}
                      onChange={(value) => handleInputChange('cvv', value.replace(/\D/g, ''))}
                      placeholder="123"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Lock size={16} />
                  <span>Vos informations de paiement sont sécurisées et chiffrées</span>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={processing}
                >
                  {processing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Traitement en cours...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} className="mr-2" />
                      Payer {reservation.totalAmount.toLocaleString()} MRU
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start">
                  <AlertCircle className="text-blue-600 mr-2 mt-0.5" size={16} />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Paiement sécurisé</p>
                    <p>Vos données de paiement sont protégées par un chiffrement SSL de niveau bancaire.</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage; 