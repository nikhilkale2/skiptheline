// Shared Storage Utility for Skip the Line App
const STORAGE_KEYS = {
    USERS: 'stl_users',
    CURRENT_USER: 'stl_current_user',
    SERVICES: 'stl_services',
    BOOKINGS: 'stl_bookings',
    QUEUE_CONFIG: 'stl_queue_config'
};

// Initial Data if none exists
const DEFAULT_SERVICES = [
    { id: 'hosp', name: 'General Hospital', type: 'Hospital', waitPerToken: 15 },
    { id: 'bank', name: 'Global Bank', type: 'Bank', waitPerToken: 10 },
    { id: 'salon', name: 'Elite Salon', type: 'Salon', waitPerToken: 30 },
    { id: 'govt', name: 'City Council', type: 'Government', waitPerToken: 20 }
];

const Storage = {
    // Generic Get/Set
    get: (key) => JSON.parse(localStorage.getItem(key)) || [],
    set: (key, data) => localStorage.setItem(key, JSON.stringify(data)),

    // Hashing Utility (SHA-256)
    hashPassword: async (password) => {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hash = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hash))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    },

    // User Management
    getUsers: () => Storage.get(STORAGE_KEYS.USERS),
    saveUser: async (user) => {
        const users = Storage.getUsers();
        // Hash password before saving
        user.password = await Storage.hashPassword(user.password);
        users.push(user);
        Storage.set(STORAGE_KEYS.USERS, users);
    },
    getCurrentUser: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER)),
    setCurrentUser: (user) => localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user)),
    logout: () => localStorage.removeItem(STORAGE_KEYS.CURRENT_USER),

    // Service Management
    getServices: () => {
        const services = Storage.get(STORAGE_KEYS.SERVICES);
        if (services.length === 0) {
            Storage.set(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
            return DEFAULT_SERVICES;
        }
        return services;
    },

    // Booking Management
    getBookings: () => Storage.get(STORAGE_KEYS.BOOKINGS),
    addBooking: (booking) => {
        const bookings = Storage.getBookings();
        bookings.push(booking);
        Storage.set(STORAGE_KEYS.BOOKINGS, bookings);
    },
    
    // Queue Logic
    getQueueStatus: (serviceId) => {
        const allServiceBookings = Storage.getBookings().filter(b => b.serviceId === serviceId);
        const waiting = allServiceBookings.filter(b => b.status === 'waiting');
        const completed = allServiceBookings.filter(b => b.status === 'completed');
        
        // Find current serving token: First waiting token, or last completed + 1
        let currentToken = 1;
        if (waiting.length > 0) {
            currentToken = waiting[0].tokenNumber;
        } else if (completed.length > 0) {
            currentToken = completed[completed.length - 1].tokenNumber + 1;
        }
        
        return {
            totalWaiting: waiting.length,
            currentToken: currentToken,
            lastToken: allServiceBookings.length
        };
    },

    updateBookingStatus: (bookingId, newStatus) => {
        const bookings = Storage.getBookings();
        const index = bookings.findIndex(b => b.id === bookingId);
        if (index !== -1) {
            bookings[index].status = newStatus;
            Storage.set(STORAGE_KEYS.BOOKINGS, bookings);
        }
    }
};

// Initialize services on load
Storage.getServices();
