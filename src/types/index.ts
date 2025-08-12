// Types pour les utilisateurs
export interface User {
  id: number;
  username: string;
  email?: string; // Email optionnel
  first_name: string;
  last_name: string;
  phone: string; // Téléphone obligatoire
  address?: string;
  user_type: 'client' | 'admin';
  profile_picture?: string;
  profile_picture_url?: string;
  date_of_birth?: string;
  is_verified: boolean;
  preferred_language: string;
  notification_email: boolean;
  notification_sms: boolean;
  created_at: string;
  updated_at: string;
}

// Types pour les hôtels
export interface Hotel {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  latitude?: number;
  longitude?: number;
  phone: string;
  email: string;
  stars: 1 | 2 | 3 | 4 | 5;
  rating: number;
  total_reviews: number;
  wifi: boolean;
  air_conditioning: boolean;
  restaurant: boolean;
  pool: boolean;
  gym: boolean;
  spa: boolean;
  parking: boolean;
  airport_shuttle: boolean;
  is_active: boolean;
  is_featured: boolean;
  created_by?: User;
  created_at: string;
  updated_at: string;
  images: HotelImage[];
  room_types: RoomType[];
  reviews: HotelReview[];
}

export interface HotelImage {
  id: number;
  hotel: number;
  image: string;
  caption?: string;
  is_primary: boolean;
  order: number;
  created_at: string;
}

export interface RoomType {
  id: number;
  hotel: number;
  name: string;
  category: string;
  description: string;
  capacity: number;
  price_per_night: number;
  discount_percentage: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface HotelReview {
  id: number;
  hotel: number;
  user: User;
  rating: number;
  title: string;
  comment: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

// Types pour les appartements
export interface Apartment {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  latitude?: number;
  longitude?: number;
  apartment_type: string;
  property_type: string;
  bedrooms: number;
  bathrooms: number;
  max_guests: number;
  surface_area?: number;
  floor?: number;
  price_per_night: number;
  discount_percentage: number;
  cleaning_fee: number;
  service_fee: number;
  wifi: boolean;
  air_conditioning: boolean;
  heating: boolean;
  kitchen: boolean;
  washing_machine: boolean;
  dryer: boolean;
  tv: boolean;
  balcony: boolean;
  terrace: boolean;
  garden: boolean;
  parking: boolean;
  elevator: boolean;
  pool: boolean;
  gym: boolean;
  rating: number;
  total_reviews: number;
  is_active: boolean;
  is_featured: boolean;
  is_instant_bookable: boolean;
  owner: User;
  created_at: string;
  updated_at: string;
  images: ApartmentImage[];
  reviews: ApartmentReview[];
  availability: ApartmentAvailability[];
}

export interface ApartmentImage {
  id: number;
  apartment: number;
  image: string;
  caption?: string;
  is_primary: boolean;
  order: number;
  created_at: string;
}

export interface ApartmentReview {
  id: number;
  apartment: number;
  user: User;
  rating: number;
  title: string;
  comment: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApartmentAvailability {
  id: number;
  apartment: number;
  date: string;
  is_available: boolean;
  price_override?: number;
  notes?: string;
}

// Types pour les réservations
export interface Reservation {
  id: number;
  user: User;
  reservation_number: string;
  check_in_date: string;
  check_out_date: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  number_of_guests: number;
  special_requests?: string;
  total_amount: number;
  tax_amount: number;
  discount_amount: number;
  final_amount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'refunded';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  is_cancelled: boolean;
  cancellation_reason?: string;
  cancelled_at?: string;
  cancelled_by?: User;
  created_at: string;
  updated_at: string;
  payments: Payment[];
}

export interface HotelReservation extends Reservation {
  hotel: Hotel;
  room_type: RoomType;
}

export interface ApartmentReservation extends Reservation {
  apartment: Apartment;
}

export interface Payment {
  id: number;
  reservation: number;
  amount: number;
  payment_method: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  transaction_id?: string;
  payment_gateway?: string;
  created_at: string;
  updated_at: string;
  processed_at?: string;
  error_message?: string;
}

export interface CancellationPolicy {
  id: number;
  name: string;
  description: string;
  free_cancellation_hours: number;
  refund_percentage_24h: number;
  refund_percentage_48h: number;
  refund_percentage_72h: number;
  is_active: boolean;
  created_at: string;
}

// Types pour les filtres et recherche
export interface SearchFilters {
  destination?: string;
  check_in?: string;
  check_out?: string;
  guests?: number;
  price_min?: number;
  price_max?: number;
  stars?: number[];
  amenities?: string[];
  property_type?: string[];
  rating?: number;
}

export interface HotelFilters extends SearchFilters {
  hotel_type?: string[];
  services?: string[];
}

export interface ApartmentFilters extends SearchFilters {
  apartment_type?: string[];
  bedrooms?: number[];
  bathrooms?: number[];
  max_guests?: number;
  features?: string[];
}

// Types pour les formulaires
export interface LoginForm {
  phone: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email?: string; // Email optionnel
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
  phone: string; // Téléphone obligatoire
  address?: string;
  user_type: 'client' | 'admin';
}

export interface ReservationForm {
  check_in_date: string;
  check_out_date: string;
  number_of_guests: number;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  special_requests?: string;
}

export interface ReviewForm {
  rating: number;
  title: string;
  comment: string;
}

// Types pour l'API
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: 'success' | 'error';
}

export interface PaginatedResponse<T> {
  count: number;
  next?: string;
  previous?: string;
  results: T[];
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status: number;
}

// Types pour l'état de l'application
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface UIState {
  isLoading: boolean;
  notifications: Notification[];
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;
  darkMode: boolean;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

// Types pour les composants
export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export interface InputProps {
  label?: string;
  placeholder?: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface CardProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
  image?: string;
  title?: string;
  location?: string;
  price?: number;
  rating?: number;
  type?: 'hotel' | 'apartment';
}

// Types pour les statistiques
export interface DashboardStats {
  total_reservations: number;
  total_revenue: number;
  total_users: number;
  total_properties: number;
  monthly_reservations: number;
  monthly_revenue: number;
  occupancy_rate: number;
  average_rating: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
  }[];
} 