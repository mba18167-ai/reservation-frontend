import React from 'react';
import { CardProps } from '../../types';
import { MapPin, Star } from 'lucide-react';

const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
  hover = false,
  image,
  title,
  location,
  price,
  rating,
  type,
}) => {
  const classes = [
    'card',
    hover ? 'hover:shadow-lg transition-shadow duration-300' : '',
    onClick ? 'cursor-pointer' : '',
    className,
  ].filter(Boolean).join(' ');

  // Si on a des propriétés spécifiques, afficher une carte de propriété
  if (image || title || location || price !== undefined || rating !== undefined) {
    return (
      <div className={classes} onClick={onClick}>
        <div className="relative">
          <img
            src={image || '/images/default-property.jpg'}
            alt={title}
            className="w-full h-48 object-cover rounded-t-lg"
          />
          <div className="absolute top-2 right-2">
            <span className="bg-primary-600 text-white px-2 py-1 rounded-full text-xs font-medium">
              {type === 'hotel' ? 'Hôtel' : 'Appartement'}
            </span>
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
          <div className="flex items-center text-gray-600 mb-2">
            <MapPin size={16} className="mr-1" />
            <span className="text-sm">{location}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Star size={16} className="text-yellow-400 fill-current mr-1" />
              <span className="text-sm font-medium">{rating}</span>
            </div>
            <div className="text-right">
              <div className="font-semibold text-gray-900">{price?.toLocaleString()} MRU</div>
              <div className="text-sm text-gray-600">par nuit</div>
            </div>
          </div>
        </div>
        {children}
      </div>
    );
  }

  // Sinon, afficher une carte normale
  return (
    <div className={classes} onClick={onClick}>
      {children}
    </div>
  );
};

export default Card; 