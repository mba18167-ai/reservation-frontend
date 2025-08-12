import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Menu, X, Home, Search, Hotel, Building2, UserCircle, Settings } from 'lucide-react';
import Button from './ui/Button';
import { useAuth } from '../contexts/AuthContext';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  
  const { isLoggedIn, isAdminLoggedIn, user, logout, adminLogout } = useAuth();

  const handleLogout = () => {
    if (isAdminLoggedIn) {
      adminLogout();
      navigate('/login');
    } else {
      logout();
      navigate('/');
    }
    setIsProfileMenuOpen(false);
  };

  const handleLogoutClick = () => {
    if (isAdminLoggedIn) {
      adminLogout();
      navigate('/login');
    } else {
      logout();
      navigate('/');
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">R</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Reservation</span>
            </Link>
          </div>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-600 hover:text-primary-600 transition-colors">
              Accueil
            </Link>
            <Link to="/hotels" className="text-gray-600 hover:text-primary-600 transition-colors">
              Hôtels
            </Link>
            <Link to="/apartments" className="text-gray-600 hover:text-primary-600 transition-colors">
              Appartements
            </Link>
            <Link to="/search" className="text-gray-600 hover:text-primary-600 transition-colors">
              Rechercher
            </Link>
          </nav>

          {/* Actions Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {isLoggedIn || isAdminLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                >
                  <UserCircle size={20} />
                  <span>{user?.name || user?.email || 'Mon Profil'}</span>
                </button>

                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                    {isAdminLoggedIn ? (
                      <>
                        <Link
                          to="/admin/dashboard"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          <Settings size={16} className="inline mr-2" />
                          Dashboard Admin
                        </Link>
                        <Link
                          to="/admin/hotels"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          <Hotel size={16} className="inline mr-2" />
                          Gérer Hôtels
                        </Link>
                        <Link
                          to="/admin/apartments"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          <Building2 size={16} className="inline mr-2" />
                          Gérer Appartements
                        </Link>
                      </>
                    ) : (
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <User size={16} className="inline mr-2" />
                        Mon Profil
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut size={16} className="inline mr-2" />
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login">
                  <Button variant="secondary" size="sm">
                    Connexion
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">
                    Inscription
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Menu Mobile */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 hover:text-primary-600"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Menu Mobile */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t">
              <Link
                to="/"
                className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                onClick={() => setIsMenuOpen(false)}
              >
                <Home size={16} className="inline mr-2" />
                Accueil
              </Link>
              <Link
                to="/hotels"
                className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                onClick={() => setIsMenuOpen(false)}
              >
                <Hotel size={16} className="inline mr-2" />
                Hôtels
              </Link>
              <Link
                to="/apartments"
                className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                onClick={() => setIsMenuOpen(false)}
              >
                <Building2 size={16} className="inline mr-2" />
                Appartements
              </Link>
              <Link
                to="/search"
                className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                onClick={() => setIsMenuOpen(false)}
              >
                <Search size={16} className="inline mr-2" />
                Rechercher
              </Link>
              
              {isLoggedIn || isAdminLoggedIn ? (
                <>
                  {isAdminLoggedIn ? (
                    <>
                      <Link
                        to="/admin/dashboard"
                        className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Settings size={16} className="inline mr-2" />
                        Dashboard Admin
                      </Link>
                      <Link
                        to="/admin/hotels"
                        className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Hotel size={16} className="inline mr-2" />
                        Gérer Hôtels
                      </Link>
                      <Link
                        to="/admin/apartments"
                        className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Building2 size={16} className="inline mr-2" />
                        Gérer Appartements
                      </Link>
                    </>
                  ) : (
                    <Link
                      to="/profile"
                      className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <User size={16} className="inline mr-2" />
                      Mon Profil
                    </Link>
                  )}
                  <button
                    onClick={handleLogoutClick}
                    className="block w-full text-left px-3 py-2 text-gray-600 hover:text-primary-600"
                  >
                    <LogOut size={16} className="inline mr-2" />
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/register"
                    className="block px-3 py-2 text-gray-600 hover:text-primary-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Inscription
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header; 