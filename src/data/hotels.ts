export type Room = {
  id: string
  name: string
  description: string
  occupancy: number
  price: number
}

export type Amenity = 'Wi-Fi' | 'Swimming Pool' | 'Restaurant' | 'Parking' | 'Gym' | 'Air Conditioning'

export type Hotel = {
  id: string
  name: string
  location: string
  city: string
  country: string
  rating: number
  score: number
  reviews: number
  price: number
  category: string
  description: string
  image: string
  gallery: string[]
  amenities: Amenity[]
  rooms: Room[]
  badge?: string
}

const photos = {
  coast: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=75',
  room: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=75',
  lobby: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=75',
  pool: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=1200&q=75',
  city: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=75',
  resort: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=75',
  bedroom: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=75',
  dining: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=75',
  mountain: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=75',
}

export const hotels: Hotel[] = [
  {
    id: 'azure-palace',
    name: 'Azure Palace Resort',
    location: 'Oia, Santorini',
    city: 'Santorini',
    country: 'Greece',
    rating: 5,
    score: 9.8,
    reviews: 1248,
    price: 385,
    category: 'Resort',
    description: 'A serene clifftop hideaway with private infinity pools, sunlit suites, and wide-open views over the Aegean Sea.',
    image: photos.coast,
    gallery: [photos.coast, photos.room, photos.pool],
    amenities: ['Wi-Fi', 'Swimming Pool', 'Restaurant', 'Air Conditioning'],
    badge: 'Guest favorite',
    rooms: [
      { id: 'caldera-suite', name: 'Caldera View Suite', description: 'A private terrace with uninterrupted caldera views and a deep-soaking tub.', occupancy: 2, price: 385 },
      { id: 'azure-villa', name: 'Azure Private Villa', description: 'A spacious villa with a heated plunge pool and a separate lounge.', occupancy: 4, price: 620 },
    ],
  },
  {
    id: 'atelier-paris',
    name: 'Maison Atelier',
    location: 'Le Marais, Paris',
    city: 'Paris',
    country: 'France',
    rating: 4,
    score: 9.4,
    reviews: 876,
    price: 248,
    category: 'Boutique',
    description: 'An intimate Parisian address blending thoughtful contemporary design with the charm of a storied neighborhood.',
    image: photos.city,
    gallery: [photos.city, photos.bedroom, photos.dining],
    amenities: ['Wi-Fi', 'Restaurant', 'Air Conditioning', 'Gym'],
    rooms: [
      { id: 'atelier-queen', name: 'Atelier Queen', description: 'A beautifully composed room with custom furnishings and a rain shower.', occupancy: 2, price: 248 },
      { id: 'marais-suite', name: 'Marais Suite', description: 'A generous corner suite with a separate living space and city views.', occupancy: 3, price: 360 },
    ],
  },
  {
    id: 'casa-palmera',
    name: 'Casa Palmera',
    location: 'Tulum Beach, Tulum',
    city: 'Tulum',
    country: 'Mexico',
    rating: 5,
    score: 9.6,
    reviews: 693,
    price: 310,
    category: 'Resort',
    description: 'A barefoot-luxury retreat tucked between the jungle and the Caribbean, designed for slower mornings and salt-air evenings.',
    image: photos.resort,
    gallery: [photos.resort, photos.pool, photos.bedroom],
    amenities: ['Wi-Fi', 'Swimming Pool', 'Restaurant', 'Parking'],
    badge: 'Limited-time rate',
    rooms: [
      { id: 'jungle-casita', name: 'Jungle Casita', description: 'A secluded casita framed by palms, with an outdoor rainfall shower.', occupancy: 2, price: 310 },
      { id: 'ocean-bungalow', name: 'Oceanfront Bungalow', description: 'Wake up steps from the beach in this breezy private bungalow.', occupancy: 3, price: 475 },
    ],
  },
  {
    id: 'cedar-house',
    name: 'The Cedar House',
    location: 'Niseko Village, Hokkaido',
    city: 'Niseko',
    country: 'Japan',
    rating: 4,
    score: 9.2,
    reviews: 542,
    price: 195,
    category: 'Lodge',
    description: 'A warm, design-led mountain lodge with forest-framed views, considered comforts, and easy access to the slopes.',
    image: photos.mountain,
    gallery: [photos.mountain, photos.room, photos.dining],
    amenities: ['Wi-Fi', 'Restaurant', 'Parking', 'Air Conditioning'],
    rooms: [
      { id: 'cedar-double', name: 'Cedar Double', description: 'A peaceful room with natural timber finishes and a mountain outlook.', occupancy: 2, price: 195 },
      { id: 'alpine-family', name: 'Alpine Family Room', description: 'A flexible two-bedroom layout for small groups and families.', occupancy: 4, price: 280 },
    ],
  },
  {
    id: 'cielo-milano',
    name: 'Cielo Milano',
    location: 'Brera, Milan',
    city: 'Milan',
    country: 'Italy',
    rating: 5,
    score: 9.5,
    reviews: 1031,
    price: 275,
    category: 'Boutique',
    description: 'A stylish city sanctuary in the heart of Brera, where Italian craftsmanship meets relaxed, modern hospitality.',
    image: photos.lobby,
    gallery: [photos.lobby, photos.bedroom, photos.dining],
    amenities: ['Wi-Fi', 'Restaurant', 'Gym', 'Air Conditioning'],
    rooms: [
      { id: 'brera-deluxe', name: 'Brera Deluxe', description: 'A refined city room with Italian linens and a marble-finished bathroom.', occupancy: 2, price: 275 },
      { id: 'cielo-suite', name: 'Cielo Suite', description: 'An elegant suite with a separate sitting room and a private balcony.', occupancy: 3, price: 410 },
    ],
  },
  {
    id: 'palm-house',
    name: 'Palm House Miami',
    location: 'South Beach, Miami',
    city: 'Miami',
    country: 'United States',
    rating: 4,
    score: 9.1,
    reviews: 789,
    price: 220,
    category: 'Hotel',
    description: 'A sun-drenched coastal classic, a short walk from the water, with a lively pool deck and easygoing service.',
    image: photos.pool,
    gallery: [photos.pool, photos.room, photos.dining],
    amenities: ['Wi-Fi', 'Swimming Pool', 'Restaurant', 'Parking', 'Gym'],
    rooms: [
      { id: 'palm-king', name: 'Palm King', description: 'A bright, spacious king room with a pool or garden view.', occupancy: 2, price: 220 },
      { id: 'beach-suite', name: 'Beach Suite', description: 'A roomy suite with a furnished balcony and separate living area.', occupancy: 4, price: 345 },
    ],
  },
]

export const popularDestinations = [
  { name: 'Santorini', country: 'Greece', stays: '240+ stays', image: photos.coast },
  { name: 'Paris', country: 'France', stays: '680+ stays', image: photos.city },
  { name: 'Tulum', country: 'Mexico', stays: '190+ stays', image: photos.resort },
  { name: 'Niseko', country: 'Japan', stays: '120+ stays', image: photos.mountain },
]
