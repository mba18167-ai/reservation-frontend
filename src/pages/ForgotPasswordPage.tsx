import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Phone, ArrowLeft, CheckCircle } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import toast from 'react-hot-toast';
import api from '../services/api';

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'phone' | 'code' | 'password'>('phone');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validation du numéro de téléphone
      const phoneRegex = /^(\+222|222)?[0-9]{8}$/;
      if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
        toast.error('Veuillez entrer un numéro de téléphone valide');
        return;
      }

      // Appel API pour envoyer le code
      await api.requestPasswordReset(phone);
      
      toast.success('Code de vérification envoyé par SMS');
      setStep('code');
    } catch (error: any) {
      const serverFieldError = error?.errors?.phone || error?.errors?.detail || error?.errors?.non_field_errors;
      const msg = serverFieldError || error?.message || 'Erreur lors de l\'envoi du code';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.verifyPasswordReset(phone, code);
      toast.success('Code vérifié avec succès');
      setStep('password');
    } catch (error: any) {
      const serverFieldError = error?.errors?.token || error?.errors?.detail || error?.errors?.non_field_errors;
      const msg = serverFieldError || error?.message || 'Erreur lors de la vérification';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (newPassword.length < 6) {
        toast.error('Le mot de passe doit contenir au moins 6 caractères');
        return;
      }

      if (newPassword !== confirmPassword) {
        toast.error('Les mots de passe ne correspondent pas');
        return;
      }

      // Appel API pour réinitialiser le mot de passe avec le code saisi
      await api.confirmPasswordReset(phone, code, newPassword);
      
      toast.success('Mot de passe réinitialisé avec succès');
      navigate('/login');
    } catch (error: any) {
      const serverFieldError = error?.errors?.new_password || error?.errors?.token || error?.errors?.detail || error?.errors?.non_field_errors;
      const msg = serverFieldError || error?.message || 'Erreur lors de la réinitialisation';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  const renderPhoneStep = () => (
    <form onSubmit={handleSendCode} className="space-y-6">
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
            value={phone}
            onChange={setPhone}
            className="pl-10"
            required
          />
        </div>
        <p className="mt-2 text-sm text-gray-600">
          Nous enverrons un code de vérification par SMS
        </p>
      </div>

      <Button
        type="submit"
        className="w-full"
        loading={loading}
      >
        Envoyer le code
      </Button>
    </form>
  );

  const renderCodeStep = () => (
    <form onSubmit={handleVerifyCode} className="space-y-6">
      <div className="text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Code envoyé
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Nous avons envoyé un code à {phone}
        </p>
      </div>

      <div>
        <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
          Code de vérification
        </label>
        <Input
          id="code"
          type="text"
          placeholder="123456"
          value={code}
          onChange={setCode}
          className="text-center text-lg font-mono"
          required
        />
        <p className="mt-2 text-sm text-gray-600">
          Un code est valable 10 minutes
        </p>
      </div>

      <Button
        type="submit"
        className="w-full"
        loading={loading}
      >
        Vérifier le code
      </Button>
    </form>
  );

  const renderPasswordStep = () => (
    <form onSubmit={handleResetPassword} className="space-y-6">
      <div className="text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Nouveau mot de passe
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Choisissez votre nouveau mot de passe
        </p>
      </div>

      <div>
        <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
          Nouveau mot de passe
        </label>
        <Input
          id="newPassword"
          type="password"
          placeholder="Nouveau mot de passe"
          value={newPassword}
          onChange={setNewPassword}
          required
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
          Confirmer le mot de passe
        </label>
        <Input
          id="confirmPassword"
          type="password"
          placeholder="Confirmer le mot de passe"
          value={confirmPassword}
          onChange={setConfirmPassword}
          required
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        loading={loading}
      >
        Réinitialiser le mot de passe
      </Button>
    </form>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4"
          >
            <ArrowLeft className="mr-2" size={20} />
            Retour à la connexion
          </button>
          
          <h2 className="text-3xl font-bold text-gray-900">
            Mot de passe oublié
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {step === 'phone' && 'Entrez votre numéro de téléphone pour recevoir un code de vérification'}
            {step === 'code' && 'Entrez le code reçu par SMS'}
            {step === 'password' && 'Choisissez votre nouveau mot de passe'}
          </p>
        </div>

        <Card className="p-8">
          {step === 'phone' && renderPhoneStep()}
          {step === 'code' && renderCodeStep()}
          {step === 'password' && renderPasswordStep()}
        </Card>
      </div>
    </div>
  );
};

export default ForgotPasswordPage; 