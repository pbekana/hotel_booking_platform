import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowRight, Check, CircleDollarSign, Clock3, Coffee,
  Dumbbell, Heart, MapPin, Menu, ParkingCircle, Search, ShieldCheck,
  Sparkles, Star, TreePalm, Users, Wifi, Wind, X, Waves, Mail, Phone,
} from 'lucide-react'
import { hotels, popularDestinations, type Amenity, type Hotel, type Room } from './data/hotels'
import type { ReactNode } from 'react'

type SearchCriteria = {
  destination: string
  checkIn: string
  checkOut: string
  adults: number
  children: number
  rooms: number
}

type BookingDetails = SearchCriteria & {
  roomId: string
  fullName: string
  email: string
  phone: string
}

type AccountMode = 'sign-in' | 'register'

const TAX_RATE = 0.12
const currentYear = new Date().getFullYear()
const AMENITIES: Amenity[] = ['Wi-Fi', 'Swimming Pool', 'Restaurant', 'Parking', 'Gym', 'Air Conditioning']
const amenityIcons: Record<Amenity, typeof Wifi> = {
  'Wi-Fi': Wifi,
  'Swimming Pool': Waves,
  Restaurant: Coffee,
  Parking: ParkingCircle,
  Gym: Dumbbell,
  'Air Conditioning': Wind,
}
const today = new Date()
const localDateString = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
const addDays = (date: string, days: number) => {
  const next = new Date(`${date}T12:00:00`)
  next.setDate(next.getDate() + days)
  return localDateString(next)
}
const initialCheckIn = addDays(localDateString(today), 7)
const initialCheckOut = addDays(initialCheckIn, 3)
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0
  const days = (new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86_400_000
  return Number.isFinite(days) && days > 0 ? days : 0
}

function App() {
  const [criteria, setCriteria] = useState<SearchCriteria>({
    destination: '',
    checkIn: initialCheckIn,
    checkOut: initialCheckOut,
    adults: 2,
    children: 0,
    rooms: 1,
  })
  const [searchError, setSearchError] = useState('')
  const [minRating, setMinRating] = useState(0)
  const [maxPrice, setMaxPrice] = useState(500)
  const [selectedAmenities, setSelectedAmenities] = useState<Amenity[]>([])
  const [category, setCategory] = useState('Any category')
  const [sortBy, setSortBy] = useState('recommended')
  const [favorites, setFavorites] = useState<string[]>([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [detailHotel, setDetailHotel] = useState<Hotel | null>(null)
  const [bookingHotel, setBookingHotel] = useState<Hotel | null>(null)
  const [availabilityOpen, setAvailabilityOpen] = useState(false)
  const [booking, setBooking] = useState<BookingDetails | null>(null)
  const [bookingError, setBookingError] = useState('')
  const [bookingSaveError, setBookingSaveError] = useState('')
  const [toast, setToast] = useState('')
  const [accountMode, setAccountMode] = useState<AccountMode | null>(null)
  const [accountMessage, setAccountMessage] = useState('')
  const [newsletterMessage, setNewsletterMessage] = useState('')

  const filteredHotels = useMemo(() => {
    const destination = criteria.destination.trim().toLowerCase()
    const matches = hotels.filter((hotel) => {
      const location = `${hotel.city} ${hotel.country} ${hotel.location} ${hotel.name}`.toLowerCase()
      return (!destination || location.includes(destination))
        && hotel.rating >= minRating
        && hotel.price <= maxPrice
        && (category === 'Any category' || hotel.category === category)
        && selectedAmenities.every((amenity) => hotel.amenities.includes(amenity))
    })
    return matches.sort((a, b) => {
      if (sortBy === 'lowest-price') return a.price - b.price
      if (sortBy === 'highest-price') return b.price - a.price
      if (sortBy === 'highest-rating') return b.score - a.score
      return Number(Boolean(b.badge)) - Number(Boolean(a.badge)) || b.score - a.score
    })
  }, [criteria.destination, minRating, maxPrice, selectedAmenities, category, sortBy])

  const currentRoom = bookingHotel?.rooms.find((room) => room.id === booking?.roomId) ?? bookingHotel?.rooms[0]
  const nights = booking ? nightsBetween(booking.checkIn, booking.checkOut) : 0
  const subtotal = currentRoom && booking ? currentRoom.price * nights * booking.rooms : 0
  const taxes = subtotal * TAX_RATE
  const total = subtotal + taxes

  useEffect(() => {
    if (!detailHotel && !bookingHotel && !availabilityOpen && !accountMode) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDetailHotel(null)
        setBookingHotel(null)
        setAvailabilityOpen(false)
        setAccountMode(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [detailHotel, bookingHotel, availabilityOpen, accountMode])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 4500)
    return () => window.clearTimeout(timeout)
  }, [toast])

  function updateCriteria<K extends keyof SearchCriteria>(field: K, value: SearchCriteria[K]) {
    setCriteria((current) => ({ ...current, [field]: value }))
    setSearchError('')
  }

  function searchHotels(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!criteria.destination.trim()) {
      setSearchError('Please enter a destination to find your stay.')
      return
    }
    if (!criteria.checkIn || !criteria.checkOut || nightsBetween(criteria.checkIn, criteria.checkOut) < 1) {
      setSearchError('Choose a check-out date that is later than your check-in date.')
      return
    }
    if (criteria.adults < 1 || criteria.children < 0 || criteria.rooms < 1) {
      setSearchError('Select at least one adult and one room.')
      return
    }
    document.getElementById('hotels')?.scrollIntoView({ behavior: 'smooth' })
  }

  function toggleAmenity(amenity: Amenity) {
    setSelectedAmenities((current) => current.includes(amenity)
      ? current.filter((value) => value !== amenity)
      : [...current, amenity])
  }

  function clearFilters() {
    setCriteria((current) => ({ ...current, destination: '' }))
    setMinRating(0)
    setMaxPrice(500)
    setSelectedAmenities([])
    setCategory('Any category')
  }

  function beginBooking(hotel: Hotel) {
    setDetailHotel(null)
    setBookingError('')
    setBookingSaveError('')
    setAvailabilityOpen(false)
    setBookingHotel(hotel)
    setBooking({
      ...criteria,
      roomId: hotel.rooms[0].id,
      fullName: '',
      email: '',
      phone: '',
    })
  }

  function updateBooking<K extends keyof BookingDetails>(field: K, value: BookingDetails[K]) {
    setBooking((current) => current ? { ...current, [field]: value } : current)
    setBookingError('')
    setBookingSaveError('')
  }

  function checkAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!booking || !bookingHotel || !currentRoom) return
    if (nightsBetween(booking.checkIn, booking.checkOut) < 1) {
      setBookingError('Check-out must be at least one night after check-in.')
      return
    }
    if (booking.adults < 1 || booking.children < 0 || booking.rooms < 1) {
      setBookingError('Please choose valid guest and room counts.')
      return
    }
    if (booking.adults + booking.children > currentRoom.occupancy * booking.rooms) {
      setBookingError(`The selected room accommodates up to ${currentRoom.occupancy * booking.rooms} guests for ${booking.rooms} room${booking.rooms === 1 ? '' : 's'}. Choose another room or adjust the guest count.`)
      return
    }
    setAvailabilityOpen(true)
  }

  function confirmBooking() {
    if (!booking || !bookingHotel || !currentRoom) return
    const confirmedAt = new Date().toISOString()
    const savedBooking = {
      confirmationCode: `HVN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      hotel: bookingHotel.name,
      room: currentRoom.name,
      ...booking,
      nights,
      subtotal,
      taxes,
      total,
      confirmedAt,
      availability: 'simulated',
    }
    try {
      const saved = window.localStorage.getItem('haven-demo-bookings')
      const previousBookings: unknown = saved ? JSON.parse(saved) : []
      if (!Array.isArray(previousBookings)) throw new Error('Stored bookings are not in the expected format.')
      window.localStorage.setItem('haven-demo-bookings', JSON.stringify([...previousBookings, savedBooking]))
      setAvailabilityOpen(false)
      setBookingHotel(null)
      setBooking(null)
      setToast(`Your demo booking request for ${bookingHotel.name} was saved in this browser. Confirmation ${savedBooking.confirmationCode}.`)
    } catch (error) {
      console.error('Unable to save demo booking:', error)
      setBookingSaveError('We could not save this booking in your browser. Check your browser storage settings and try again.')
    }
  }

  function submitNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNewsletterMessage('Thanks! Your email has been noted for this demo.')
    event.currentTarget.reset()
  }

  function submitAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAccountMessage('Account services are not connected in this demo. You can still explore stays and save a simulated booking.')
  }

  function selectDestination(name: string) {
    updateCriteria('destination', name)
    document.getElementById('hotels')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <header className="site-header">
        <div className="nav-inner">
          <a className="brand" href="#home" aria-label="Haven home">
            <span className="brand-mark"><TreePalm size={18} strokeWidth={1.8} /></span>
            haven
          </a>
          <nav className={`nav-links${mobileMenuOpen ? ' open' : ''}`} aria-label="Main navigation">
            <a href="#home" onClick={() => setMobileMenuOpen(false)}>Home</a>
            <a href="#hotels" onClick={() => setMobileMenuOpen(false)}>Hotels</a>
            <a href="#offers" onClick={() => setMobileMenuOpen(false)}>Offers</a>
            <a href="#why-haven" onClick={() => setMobileMenuOpen(false)}>About</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
          </nav>
          <div className="nav-actions">
            <button type="button" className="text-button" onClick={() => { setAccountMode('sign-in'); setAccountMessage('') }}>Sign in</button>
            <button type="button" className="outline-button" onClick={() => { setAccountMode('register'); setAccountMessage('') }}>Register</button>
          </div>
          <button type="button" className="menu-toggle" aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow"><Sparkles size={14} /> A little more away</span>
            <h1>Find your perfect stay.</h1>
            <p className="hero-copy">Thoughtfully chosen places, unforgettable moments. Your next great story starts with where you stay.</p>
          </div>
        </section>

        <form className="search-panel" onSubmit={searchHotels} aria-label="Search stays">
          <div className="search-field">
            <label htmlFor="destination">Destination</label>
            <input id="destination" name="destination" placeholder="Where would you like to go?" value={criteria.destination} onChange={(event) => updateCriteria('destination', event.target.value)} />
          </div>
          <div className="search-field">
            <label htmlFor="search-checkin">Check in</label>
            <input id="search-checkin" type="date" min={localDateString(today)} value={criteria.checkIn} onChange={(event) => {
              const nextCheckIn = event.target.value
              setCriteria((current) => ({ ...current, checkIn: nextCheckIn, checkOut: current.checkOut <= nextCheckIn ? addDays(nextCheckIn, 1) : current.checkOut }))
              setSearchError('')
            }} />
          </div>
          <div className="search-field">
            <label htmlFor="search-checkout">Check out</label>
            <input id="search-checkout" type="date" min={criteria.checkIn ? addDays(criteria.checkIn, 1) : localDateString(today)} value={criteria.checkOut} onChange={(event) => updateCriteria('checkOut', event.target.value)} />
          </div>
          <div className="search-field">
            <label htmlFor="search-guests">Guests & rooms</label>
            <div className="guest-control">
              <Users size={15} aria-hidden="true" />
              <select id="search-guests" aria-label="Adults" value={criteria.adults} onChange={(event) => updateCriteria('adults', Number(event.target.value))}>
                {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} adult{count === 1 ? '' : 's'}</option>)}
              </select>
              <select aria-label="Children" value={criteria.children} onChange={(event) => updateCriteria('children', Number(event.target.value))}>
                {Array.from({ length: 7 }, (_, index) => <option key={index} value={index}>{index} child{index === 1 ? '' : 'ren'}</option>)}
              </select>
              <select aria-label="Rooms" value={criteria.rooms} onChange={(event) => updateCriteria('rooms', Number(event.target.value))}>
                {Array.from({ length: 5 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} room{count === 1 ? '' : 's'}</option>)}
              </select>
            </div>
          </div>
          <button className="primary-button search-submit" type="submit"><Search size={16} /> Search stays</button>
          {searchError && <p className="search-feedback" role="alert">{searchError}</p>}
        </form>

        <section className="section" id="hotels">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="section-kicker">Stay somewhere special</p>
                <h2>Stays worth the trip</h2>
                <p>Handpicked hotels with the details that make a difference.</p>
              </div>
              <a className="inline-link" href="#destinations">Explore destinations <ArrowRight size={15} /></a>
            </div>
            <div className="hotel-layout">
              <aside className="filters" aria-label="Filter hotels">
                <div className="filters-head"><h3>Filter stays</h3><button className="clear-button" type="button" onClick={clearFilters}>Clear all</button></div>
                <div className="filter-group">
                  <label htmlFor="filter-destination">Destination</label>
                  <input id="filter-destination" className="filter-input" placeholder="City, hotel, or country" value={criteria.destination} onChange={(event) => updateCriteria('destination', event.target.value)} />
                </div>
                <div className="filter-group">
                  <span className="filter-title">Minimum rating</span>
                  <div className="rating-list">
                    {[0, 3, 4, 5].map((rating) => <button key={rating} type="button" className={`rating-chip${minRating === rating ? ' active' : ''}`} aria-pressed={minRating === rating} onClick={() => setMinRating(rating)}>{rating === 0 ? 'Any' : `${rating}+ ★`}</button>)}
                  </div>
                </div>
                <div className="filter-group">
                  <label htmlFor="price-range">Price per night <span style={{ fontWeight: 400 }}>· up to {currency.format(maxPrice)}</span></label>
                  <input id="price-range" type="range" min="100" max="500" step="10" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} />
                  <div className="range-labels"><span>$100</span><span>$500+</span></div>
                </div>
                <div className="filter-group">
                  <label htmlFor="category-select">Hotel category</label>
                  <select id="category-select" className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)}>
                    <option>Any category</option>
                    {Array.from(new Set(hotels.map((hotel) => hotel.category))).map((value) => <option key={value}>{value}</option>)}
                  </select>
                </div>
                <div className="filter-group">
                  <span className="filter-title">Amenities</span>
                  <div className="check-list">
                    {AMENITIES.map((amenity) => <label className="check-row" key={amenity}><input type="checkbox" checked={selectedAmenities.includes(amenity)} onChange={() => toggleAmenity(amenity)} />{amenity}</label>)}
                  </div>
                </div>
              </aside>

              <div>
                <div className="hotel-toolbar">
                  <p className="results-copy"><strong>{filteredHotels.length} stays</strong>{criteria.destination ? ` in ${criteria.destination}` : ' for your next getaway'}</p>
                  <label className="sort-control" htmlFor="sort-hotels">Sort by
                    <select id="sort-hotels" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                      <option value="recommended">Recommended</option>
                      <option value="lowest-price">Lowest price</option>
                      <option value="highest-price">Highest price</option>
                      <option value="highest-rating">Highest rating</option>
                    </select>
                  </label>
                </div>
                <div className="hotel-grid">
                  {filteredHotels.length > 0 ? filteredHotels.map((hotel) => (
                    <HotelCard key={hotel.id} hotel={hotel} favorite={favorites.includes(hotel.id)}
                      onFavorite={() => setFavorites((current) => current.includes(hotel.id) ? current.filter((id) => id !== hotel.id) : [...current, hotel.id])}
                      onDetails={() => setDetailHotel(hotel)} onBook={() => beginBooking(hotel)} />
                  )) : (
                    <div className="empty-state">
                      <Search size={25} color="#738b62" />
                      <h3>No stays found just yet</h3>
                      <p>Try a different destination or loosen a filter to see more places.</p>
                      <button className="primary-button" type="button" onClick={clearFilters}>Clear filters</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-tight" id="destinations">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-kicker">A world of possibility</p><h2>Places on your mind</h2><p>Consider this your gentle nudge to finally take that trip.</p></div>
              <span className="inline-link">Find your somewhere <ArrowRight size={15} /></span>
            </div>
            <div className="destinations">
              {popularDestinations.map((destination) => <button className="destination-card" type="button" key={destination.name} onClick={() => selectDestination(destination.name)} aria-label={`Explore ${destination.name}, ${destination.country}`}>
                <img src={destination.image} alt={`${destination.name}, ${destination.country}`} loading="lazy" />
                <span className="destination-label"><h3>{destination.name}</h3><p>{destination.country} · {destination.stays}</p></span>
              </button>)}
            </div>
          </div>
        </section>

        <section className="section-tight" id="offers">
          <div className="container">
            <div className="offer-banner">
              <div className="offer-copy">
                <span className="offer-tag">A little more summer</span>
                <h2>Make room for a spontaneous escape.</h2>
                <p>Discover handpicked coastal stays with special seasonal rates. Your next favorite place is closer than you think.</p>
                <a className="lime-button" href="#hotels">Explore all stays <ArrowRight size={14} /></a>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="why-haven">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-kicker">The Haven feeling</p><h2>Travel, with a little more care</h2><p>Good trips are about more than a place to sleep. We make the little things feel easy.</p></div>
            </div>
            <div className="benefits">
              <Benefit icon={<ShieldCheck size={21} />} title="Thoughtfully picked" description="Every stay is selected for its character, comfort, and sense of place." />
              <Benefit icon={<CircleDollarSign size={21} />} title="Clear, honest pricing" description="See your nightly rate and taxes clearly before you confirm." />
              <Benefit icon={<Clock3 size={21} />} title="Less planning, more living" description="Find inspiring stays without spending hours searching." />
              <Benefit icon={<Heart size={21} />} title="Made for real getaways" description="From slow weekends to long-awaited adventures, there is a stay for you." />
            </div>
          </div>
        </section>

        <section className="section testimonial-section">
          <div className="container">
            <div className="section-heading">
              <div><p className="section-kicker">Kind words from the road</p><h2>Stories worth sharing</h2><p>A few notes from travelers who found their somewhere.</p></div>
            </div>
            <div className="testimonials">
              <Testimonial quote="The whole weekend felt effortless. The hotel was even more beautiful than the photos, and the little neighborhood guide was a lovely touch." name="Olivia Bennett" detail="A long weekend in Paris" initials="OB" />
              <Testimonial quote="We booked for the view and stayed for everything else. Slow breakfasts, warm people, and the kind of sunset you talk about for years." name="Daniel & Maya" detail="A week in Santorini" initials="DM" />
              <Testimonial quote="Finally, a place that made planning feel simple. We found a cabin we would never have discovered on our own." name="Ethan Brooks" detail="A winter escape in Niseko" initials="EB" />
            </div>
          </div>
        </section>

        <section className="section-tight">
          <div className="container">
            <div className="newsletter">
              <div><h2>A little inspiration, delivered.</h2><p>Thoughtful travel notes and the occasional lovely offer. No noise, just the good stuff.</p></div>
              <form className="newsletter-form" onSubmit={submitNewsletter}>
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input id="newsletter-email" type="email" placeholder="Your email address" autoComplete="email" required />
                <button className="primary-button" type="submit">Count me in <ArrowRight size={14} /></button>
              </form>
              {newsletterMessage && <p className="newsletter-message" role="status">{newsletterMessage}</p>}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="container">
          <div className="footer-grid">
            <div><a className="brand footer-brand" href="#home"><span className="brand-mark"><TreePalm size={18} /></span>haven</a><p className="footer-blurb">Thoughtfully chosen places for the stories you have yet to tell. Find your somewhere with Haven.</p></div>
            <div><h3 className="footer-title">Explore</h3><div className="footer-links"><a href="#hotels">Find a stay</a><a href="#destinations">Popular destinations</a><a href="#offers">Special offers</a><a href="#why-haven">Why Haven</a></div></div>
            <div><h3 className="footer-title">The little details</h3><div className="footer-links"><a href="#why-haven">About us</a><a href="#contact">Help & support</a><a href="#contact">Privacy & cookies</a><a href="#contact">Terms of use</a></div></div>
            <div><h3 className="footer-title">Say hello</h3><div className="footer-links"><span className="footer-contact"><Mail size={14} /> hello@haven.example</span><span className="footer-contact"><Phone size={14} /> +1 (800) 555-0148</span><span className="footer-contact"><MapPin size={14} /> Made for travelers, everywhere</span></div></div>
          </div>
          <div className="footer-bottom"><span>© {currentYear} Haven. Made for the love of getting away.</span><span>Bookings on this site are simulated for demonstration.</span></div>
        </div>
      </footer>

      {detailHotel && <HotelDetails hotel={detailHotel} onClose={() => setDetailHotel(null)} onBook={() => beginBooking(detailHotel)} />}

      {bookingHotel && booking && !availabilityOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setBookingHotel(null); setBooking(null) } }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
            <button className="modal-close" type="button" aria-label="Close booking form" onClick={() => { setBookingHotel(null); setBooking(null) }}><X size={18} /></button>
            <p className="section-kicker">Your stay, your way</p>
            <h2 id="booking-title">Book {bookingHotel.name}</h2>
            <p className="modal-lead">Choose your room and dates, then review your simulated booking.</p>
            <form onSubmit={checkAvailability}>
              <h3 className="detail-subhead">Choose a room</h3>
              <div className="room-picker">
                {bookingHotel.rooms.map((room) => <RoomChoice key={room.id} room={room} selected={booking.roomId === room.id} onSelect={() => updateBooking('roomId', room.id)} />)}
              </div>
              <h3 className="detail-subhead">Your dates & guests</h3>
              <div className="booking-form-grid">
                <FormField label="Check in"><input type="date" min={localDateString(today)} required value={booking.checkIn} onChange={(event) => {
                  const checkIn = event.target.value
                  setBooking((current) => current ? { ...current, checkIn, checkOut: current.checkOut <= checkIn ? addDays(checkIn, 1) : current.checkOut } : current)
                  setBookingError('')
                }} /></FormField>
                <FormField label="Check out"><input type="date" min={booking.checkIn ? addDays(booking.checkIn, 1) : localDateString(today)} required value={booking.checkOut} onChange={(event) => updateBooking('checkOut', event.target.value)} /></FormField>
                <FormField label="Adults"><select value={booking.adults} onChange={(event) => updateBooking('adults', Number(event.target.value))}>{Array.from({ length: 8 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} adult{count === 1 ? '' : 's'}</option>)}</select></FormField>
                <FormField label="Children"><select value={booking.children} onChange={(event) => updateBooking('children', Number(event.target.value))}>{Array.from({ length: 7 }, (_, index) => <option key={index} value={index}>{index} child{index === 1 ? '' : 'ren'}</option>)}</select></FormField>
                <FormField label="Rooms"><select value={booking.rooms} onChange={(event) => updateBooking('rooms', Number(event.target.value))}>{Array.from({ length: 5 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} room{count === 1 ? '' : 's'}</option>)}</select></FormField>
              </div>
              <h3 className="detail-subhead">Guest details</h3>
              <div className="booking-form-grid">
                <FormField label="Full name"><input type="text" autoComplete="name" required value={booking.fullName} onChange={(event) => updateBooking('fullName', event.target.value)} placeholder="Your name" /></FormField>
                <FormField label="Email address"><input type="email" autoComplete="email" required value={booking.email} onChange={(event) => updateBooking('email', event.target.value)} placeholder="you@example.com" /></FormField>
                <FormField label="Phone number" full><input type="tel" autoComplete="tel" required value={booking.phone} onChange={(event) => updateBooking('phone', event.target.value)} placeholder="+1 555 000 0000" /></FormField>
              </div>
              <PriceSummary room={currentRoom} nights={nights} rooms={booking.rooms} subtotal={subtotal} taxes={taxes} total={total} />
              <p className="policy-note"><ShieldCheck size={14} /> Free cancellation up to 48 hours before check-in. This is a simulated booking; no hotel reservation is made.</p>
              {(bookingError || bookingSaveError) && <p className="booking-error" role="alert">{bookingError || bookingSaveError}</p>}
              <div className="modal-actions">
                <button className="outline-button" type="button" onClick={() => { setBookingHotel(null); setBooking(null) }}>Cancel</button>
                <button className="primary-button" type="submit">Review availability <ArrowRight size={14} /></button>
              </div>
            </form>
          </section>
        </div>
      )}

      {availabilityOpen && bookingHotel && booking && currentRoom && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAvailabilityOpen(false) }}>
          <section className="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="availability-title">
            <button className="modal-close" type="button" aria-label="Close availability review" onClick={() => setAvailabilityOpen(false)}><X size={18} /></button>
            <p className="section-kicker">One last look</p>
            <h2 id="availability-title">Your stay is ready to review</h2>
            <p className="modal-lead">Our demo availability check shows this room as available for your selected dates.</p>
            <div className="availability-note"><Check size={15} /><span>Simulated availability only. This confirmation does not contact a hotel or create a real reservation.</span></div>
            <div className="confirmation-details">
              <div className="summary-row"><span>Hotel</span><strong>{bookingHotel.name}</strong></div>
              <div className="summary-row"><span>Room</span><strong>{currentRoom.name}</strong></div>
              <div className="summary-row"><span>Dates</span><strong>{booking.checkIn} — {booking.checkOut} ({nights} night{nights === 1 ? '' : 's'})</strong></div>
              <div className="summary-row"><span>Guests & rooms</span><strong>{booking.adults + booking.children} guest{booking.adults + booking.children === 1 ? '' : 's'} · {booking.rooms} room{booking.rooms === 1 ? '' : 's'}</strong></div>
              <div className="summary-row"><span>Guest</span><strong>{booking.fullName}</strong></div>
              <div className="summary-row total"><span>Total including taxes</span><strong>{currency.format(total)}</strong></div>
            </div>
            {bookingSaveError && <p className="booking-error" role="alert">{bookingSaveError}</p>}
            <div className="modal-actions">
              <button className="outline-button" type="button" onClick={() => setAvailabilityOpen(false)}>Back to details</button>
              <button className="primary-button" type="button" onClick={confirmBooking}>Confirm demo booking <Check size={15} /></button>
            </div>
          </section>
        </div>
      )}

      {accountMode && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountMode(null) }}>
          <section className="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="account-title">
            <button className="modal-close" type="button" aria-label="Close account dialog" onClick={() => setAccountMode(null)}><X size={18} /></button>
            <p className="section-kicker">Welcome to Haven</p>
            <h2 id="account-title">{accountMode === 'sign-in' ? 'Good to have you back.' : 'Make yourself at home.'}</h2>
            <p className="modal-lead">This preview is focused on discovering stays and trying the demo booking flow.</p>
            <form onSubmit={submitAccount}>
              {accountMode === 'register' && <div className="form-group" style={{ marginBottom: 12 }}><label htmlFor="account-name">Your name</label><input id="account-name" autoComplete="name" required placeholder="Full name" /></div>}
              <div className="form-group" style={{ marginBottom: 12 }}><label htmlFor="account-email">Email address</label><input id="account-email" type="email" autoComplete="email" required placeholder="you@example.com" /></div>
              <div className="form-group"><label htmlFor="account-password">Password</label><input id="account-password" type="password" autoComplete={accountMode === 'sign-in' ? 'current-password' : 'new-password'} minLength={8} required placeholder="At least 8 characters" /></div>
              <div className="account-note" style={{ marginTop: 16 }}>Account services are not connected. This form does not create or access an account.</div>
              {accountMessage && <p className="booking-error" role="status">{accountMessage}</p>}
              <div className="modal-actions"><button className="outline-button" type="button" onClick={() => setAccountMode(null)}>Close</button><button className="primary-button" type="submit">Continue</button></div>
            </form>
          </section>
        </div>
      )}

      {toast && <div className="success-toast" role="status"><Check size={17} />{toast}</div>}
    </>
  )
}

function HotelCard({ hotel, favorite, onFavorite, onDetails, onBook }: {
  hotel: Hotel
  favorite: boolean
  onFavorite: () => void
  onDetails: () => void
  onBook: () => void
}) {
  return (
    <article className="hotel-card">
      <div className="hotel-photo-wrap">
        <img className="hotel-photo" src={hotel.image} alt={`${hotel.name}, ${hotel.location}`} loading="lazy" />
        {hotel.badge && <span className="hotel-badge">{hotel.badge}</span>}
        <button className={`favorite-button${favorite ? ' saved' : ''}`} type="button" onClick={onFavorite} aria-label={favorite ? `Remove ${hotel.name} from saved stays` : `Save ${hotel.name}`} aria-pressed={favorite}><Heart size={17} fill={favorite ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="hotel-info">
        <div className="hotel-topline">
          <div><h3 className="hotel-name">{hotel.name}</h3><span className="hotel-place"><MapPin size={12} />{hotel.location}</span></div>
          <div className="score"><span className="score-number">{hotel.score.toFixed(1)}</span><span className="review-count">{hotel.reviews.toLocaleString()} reviews</span></div>
        </div>
        <div className="stars" aria-label={`${hotel.rating} out of 5 stars`}>{Array.from({ length: hotel.rating }, (_, index) => <Star key={index} size={12} fill="currentColor" />)}</div>
        <p className="hotel-description">{hotel.description}</p>
        <div className="amenity-list">{hotel.amenities.slice(0, 4).map((amenity) => {
          const Icon = amenityIcons[amenity]
          return <span className="amenity" key={amenity}><Icon size={11} />{amenity}</span>
        })}</div>
        <div className="hotel-card-bottom">
          <div><span className="price-caption">From per night</span><span className="price-value">{currency.format(hotel.price)}<small> / night</small></span></div>
          <div className="card-actions"><button className="outline-button" type="button" onClick={onDetails}>View details</button><button className="primary-button" type="button" onClick={onBook}>Book now</button></div>
        </div>
      </div>
    </article>
  )
}

function HotelDetails({ hotel, onClose, onBook }: { hotel: Hotel; onClose: () => void; onBook: () => void }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="hotel-details-title">
        <button className="modal-close" type="button" aria-label="Close hotel details" onClick={onClose}><X size={18} /></button>
        <p className="section-kicker">{hotel.category} · {hotel.country}</p>
        <h2 id="hotel-details-title">{hotel.name}</h2>
        <p className="modal-lead"><MapPin size={13} style={{ verticalAlign: 'middle' }} /> {hotel.location} · {hotel.score.toFixed(1)} / 10 from {hotel.reviews.toLocaleString()} reviews</p>
        <div className="detail-gallery">{hotel.gallery.map((image, index) => <img src={image} alt={`${hotel.name} ${index === 0 ? 'exterior' : index === 1 ? 'guest room' : 'amenities'}`} key={image} />)}</div>
        <p className="detail-copy">{hotel.description} Enjoy a considered selection of comforts and a welcoming team ready to help you settle in.</p>
        <div className="amenity-list">{hotel.amenities.map((amenity) => {
          const Icon = amenityIcons[amenity]
          return <span className="amenity" key={amenity}><Icon size={12} />{amenity}</span>
        })}</div>
        <h3 className="detail-subhead">Available room types</h3>
        {hotel.rooms.map((room) => <div className="room-option" key={room.id}><div><h4>{room.name}</h4><p>{room.description}<br />Up to {room.occupancy} guests · Free cancellation until 48 hours before arrival</p></div><div className="room-price">{currency.format(room.price)}<small>per night</small></div></div>)}
        <div className="modal-actions"><button className="outline-button" type="button" onClick={onClose}>Close</button><button className="primary-button" type="button" onClick={onBook}>Choose your stay <ArrowRight size={14} /></button></div>
      </section>
    </div>
  )
}

function RoomChoice({ room, selected, onSelect }: { room: Room; selected: boolean; onSelect: () => void }) {
  return <label className="room-choice"><input type="radio" name="room-type" value={room.id} checked={selected} onChange={onSelect} /><span className="room-choice-main"><strong>{room.name} · up to {room.occupancy} guests</strong><span>{room.description}</span></span><span className="room-price">{currency.format(room.price)}<small>per night</small></span></label>
}

function FormField({ label, children, full = false }: { label: string; children: ReactNode; full?: boolean }) {
  return <label className={`form-group${full ? ' full' : ''}`}>{label}{children}</label>
}

function PriceSummary({ room, nights, rooms, subtotal, taxes, total }: { room?: Room; nights: number; rooms: number; subtotal: number; taxes: number; total: number }) {
  return (
    <div className="price-summary" aria-live="polite">
      <div className="summary-row"><span>{room ? `${currency.format(room.price)} × ${nights} night${nights === 1 ? '' : 's'}` : 'Room price'} × {rooms} room{rooms === 1 ? '' : 's'}</span><strong>{currency.format(subtotal)}</strong></div>
      <div className="summary-row"><span>Taxes & fees (12%)</span><strong>{currency.format(taxes)}</strong></div>
      <div className="summary-row total"><span>Total</span><strong>{currency.format(total)}</strong></div>
    </div>
  )
}

function Benefit({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return <article className="benefit"><div className="benefit-icon">{icon}</div><h3>{title}</h3><p>{description}</p></article>
}

function Testimonial({ quote, name, detail, initials }: { quote: string; name: string; detail: string; initials: string }) {
  return <article className="quote-card"><div className="quote-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“{quote}”</blockquote><div className="quote-person"><span className="avatar">{initials}</span><span><strong>{name}</strong><span>{detail}</span></span></div></article>
}

export default App
