/* ==========================================================================
   DeliveryPro - Persistent LocalStorage Data Store & Initial Indian Sample Data
   ========================================================================== */

window.DP = window.DP || {};

DP.data = (() => {
  const STORAGE_KEY = 'deliverypro_data_v1';
  const SETTINGS_KEY = 'deliverypro_settings_v1';
  const CHAT_KEY = 'deliverypro_chat_v1';

  function createInitialState() {
    const d = (n) => DP.utils.daysAgoISO(n);
    const now = Date.now();
    const minsAgo = (m) => new Date(now - m * 60000).toISOString();

    const restaurants = [
      {
        id: 'REST-101',
        name: 'Spice Garden',
        image: 'assets/images/rest-spice-garden.svg',
        cuisine: 'North Indian',
        location: 'Indiranagar, Bengaluru',
        coords: { x: 24, y: 28 },
        phone: '+91 98450 11223',
        email: 'contact@spicegarden.in',
        rating: 4.8,
        hours: '11:00 AM - 11:30 PM',
        status: 'Open',
        menu: [
          { name: 'Paneer Butter Masala', price: 290 },
          { name: 'North Indian Thali', price: 340 },
          { name: 'Garlic Naan & Dal Makhani', price: 250 }
        ]
      },
      {
        id: 'REST-102',
        name: 'Burger House',
        image: 'assets/images/rest-burger-house.svg',
        cuisine: 'Fast Food',
        location: 'Koramangala 4th Block, Bengaluru',
        coords: { x: 65, y: 24 },
        phone: '+91 98450 22334',
        email: 'hello@burgerhouse.in',
        rating: 4.5,
        hours: '10:30 AM - 12:00 AM',
        status: 'Open',
        menu: [
          { name: 'Veg Burger', price: 180 },
          { name: 'Crispy Paneer Maharaja Burger', price: 240 },
          { name: 'Peri Peri Fries Combo', price: 210 }
        ]
      },
      {
        id: 'REST-103',
        name: 'Chennai Dosa Corner',
        image: 'assets/images/rest-chennai-dosa.svg',
        cuisine: 'South Indian',
        location: 'Jayanagar, Bengaluru',
        coords: { x: 20, y: 74 },
        phone: '+91 98450 33445',
        email: 'orders@chennaidosa.in',
        rating: 4.9,
        hours: '07:00 AM - 10:30 PM',
        status: 'Open',
        menu: [
          { name: 'Masala Dosa', price: 130 },
          { name: 'Ghee Roast Idli Vada', price: 145 },
          { name: 'Filter Coffee & Rava Kesari', price: 110 }
        ]
      },
      {
        id: 'REST-104',
        name: 'Pizza Palace',
        image: 'assets/images/rest-pizza-palace.svg',
        cuisine: 'Italian',
        location: 'MG Road, Bengaluru',
        coords: { x: 52, y: 48 },
        phone: '+91 98450 44556',
        email: 'support@pizzapalace.in',
        rating: 4.6,
        hours: '11:00 AM - 11:45 PM',
        status: 'Open',
        menu: [
          { name: 'Margherita Pizza', price: 320 },
          { name: 'Tandoori Paneer Pizza', price: 420 },
          { name: 'Cheesy Garlic Bread', price: 170 }
        ]
      },
      {
        id: 'REST-105',
        name: 'Green Leaf Restaurant',
        image: 'assets/images/rest-green-leaf.svg',
        cuisine: 'Healthy & Vegan',
        location: 'HSR Layout, Bengaluru',
        coords: { x: 76, y: 72 },
        phone: '+91 98450 55667',
        email: 'care@greenleaf.in',
        rating: 4.7,
        hours: '08:30 AM - 10:30 PM',
        status: 'Open',
        menu: [
          { name: 'Quinoa Millet Buddha Bowl', price: 280 },
          { name: 'Grilled Tofu Salad', price: 240 },
          { name: 'Cold Pressed Detox Juice', price: 140 }
        ]
      },
      {
        id: 'REST-106',
        name: 'Royal Biryani',
        image: 'assets/images/rest-royal-biryani.svg',
        cuisine: 'Mughlai & Biryani',
        location: 'Frazer Town, Bengaluru',
        coords: { x: 42, y: 20 },
        phone: '+91 98450 66778',
        email: 'kitchen@royalbiryani.in',
        rating: 4.8,
        hours: '11:30 AM - 11:30 PM',
        status: 'Open',
        menu: [
          { name: 'Veg Biryani (Chicken-free Hyderabadi Dum)', price: 290 },
          { name: 'Subz Nizami Handi', price: 270 },
          { name: 'Double Ka Meetha', price: 150 }
        ]
      }
    ];

    const partners = [
      {
        id: 'DP-201',
        name: 'Rahul Kumar',
        image: 'assets/images/partner-1.svg',
        phone: '+91 99001 12345',
        email: 'rahul@deliverypro.in',
        vehicleType: 'Electric Scooter',
        assignedOrders: ['ORD-1001'],
        completedDeliveries: 184,
        rating: 4.9,
        status: 'On Delivery',
        history: [
          { orderId: 'ORD-1005', restaurant: 'Royal Biryani', date: d(1), earning: 65 },
          { orderId: 'ORD-1008', restaurant: 'Spice Garden', date: d(2), earning: 70 }
        ]
      },
      {
        id: 'DP-202',
        name: 'Arjun Patel',
        image: 'assets/images/partner-2.svg',
        phone: '+91 99001 23456',
        email: 'arjun.p@deliverypro.in',
        vehicleType: 'Motorbike',
        assignedOrders: [],
        completedDeliveries: 146,
        rating: 4.7,
        status: 'Available',
        history: [
          { orderId: 'ORD-1006', restaurant: 'Chennai Dosa Corner', date: d(1), earning: 55 },
          { orderId: 'ORD-1010', restaurant: 'Pizza Palace', date: d(4), earning: 60 }
        ]
      },
      {
        id: 'DP-203',
        name: 'Vikram Singh',
        image: 'assets/images/partner-3.svg',
        phone: '+91 99001 34567',
        email: 'vikram.s@deliverypro.in',
        vehicleType: 'Motorbike',
        assignedOrders: ['ORD-1002'],
        completedDeliveries: 210,
        rating: 4.8,
        status: 'On Delivery',
        history: [
          { orderId: 'ORD-1007', restaurant: 'Burger House', date: d(2), earning: 60 }
        ]
      },
      {
        id: 'DP-204',
        name: 'Manoj Nair',
        image: 'assets/images/partner-4.svg',
        phone: '+91 99001 45678',
        email: 'manoj.n@deliverypro.in',
        vehicleType: 'Electric Scooter',
        assignedOrders: [],
        completedDeliveries: 98,
        rating: 4.6,
        status: 'Available',
        history: [
          { orderId: 'ORD-1009', restaurant: 'Green Leaf Restaurant', date: d(3), earning: 50 }
        ]
      },
      {
        id: 'DP-205',
        name: 'Karthik Rao',
        image: 'assets/images/partner-5.svg',
        phone: '+91 99001 56789',
        email: 'karthik.r@deliverypro.in',
        vehicleType: 'Bicycle',
        assignedOrders: [],
        completedDeliveries: 64,
        rating: 4.5,
        status: 'Break',
        history: [
          { orderId: 'ORD-1011', restaurant: 'Spice Garden', date: d(5), earning: 45 }
        ]
      }
    ];

    const customers = [
      { id: 'CUST-301', name: 'Ananya Sharma', email: 'ananya@customer.in', phone: '+91 98111 10001', address: '12th Main, Indiranagar, Bengaluru', coords: { x: 34, y: 36 }, preferences: 'Pure Veg, Less Spicy, UPI' },
      { id: 'CUST-302', name: 'Rohan Mehta', email: 'rohan.m@gmail.com', phone: '+91 98111 10002', address: '5th Cross, Koramangala, Bengaluru', coords: { x: 74, y: 34 }, preferences: 'Extra Cheese, Ring Bell Once' },
      { id: 'CUST-303', name: 'Priya Nair', email: 'priya.nair@gmail.com', phone: '+91 98111 10003', address: '3rd Block, Jayanagar, Bengaluru', coords: { x: 28, y: 82 }, preferences: 'South Indian Breakfast, Contactless' },
      { id: 'CUST-304', name: 'Siddharth Verma', email: 'siddharth.v@outlook.com', phone: '+91 98111 10004', address: 'Church Street, MG Road, Bengaluru', coords: { x: 58, y: 54 }, preferences: 'Credit Card, Fast Delivery' },
      { id: 'CUST-305', name: 'Kavya Iyer', email: 'kavya.iyer@gmail.com', phone: '+91 98111 10005', address: 'Sector 2, HSR Layout, Bengaluru', coords: { x: 84, y: 68 }, preferences: 'Vegan & Low Oil, Eco Packaging' },
      { id: 'CUST-306', name: 'Aditya Joshi', email: 'aditya.j@gmail.com', phone: '+91 98111 10006', address: 'Coles Park, Frazer Town, Bengaluru', coords: { x: 48, y: 18 }, preferences: 'Medium Spice, UPI' },
      { id: 'CUST-307', name: 'Sneha Kulkarni', email: 'sneha.k@yahoo.com', phone: '+91 98111 10007', address: '1st Stage, BTM Layout, Bengaluru', coords: { x: 64, y: 84 }, preferences: 'Jain Food Options' },
      { id: 'CUST-308', name: 'Vikramaditya Rao', email: 'vikram.rao@gmail.com', phone: '+91 98111 10008', address: 'Sadashivanagar, Bengaluru', coords: { x: 18, y: 22 }, preferences: 'Cash on Delivery, Extra Raita' },
      { id: 'CUST-309', name: 'Neha Kapoor', email: 'neha.kapoor@gmail.com', phone: '+91 98111 10009', address: 'Domlur Flyover Road, Bengaluru', coords: { x: 44, y: 44 }, preferences: 'Mobile Wallet, Evening Snacks' },
      { id: 'CUST-310', name: 'Arjun Deshmukh', email: 'arjun.d@gmail.com', phone: '+91 98111 10010', address: 'Whitefield Main Rd, Bengaluru', coords: { x: 88, y: 42 }, preferences: 'North Indian Thali, Net Banking' }
    ];

    const orders = [
      {
        id: 'ORD-1001',
        customerId: 'CUST-301',
        customerName: 'Ananya Sharma',
        restaurantId: 'REST-101',
        restaurantName: 'Spice Garden',
        items: 'Paneer Butter Masala, Garlic Naan & Dal Makhani',
        quantity: 2,
        amount: 540,
        paymentMethod: 'UPI',
        date: d(0),
        partnerId: 'DP-201',
        partnerName: 'Rahul Kumar',
        address: '12th Main, Indiranagar, Bengaluru',
        status: 'Out for Delivery',
        trackingStage: 4,
        etaMinutes: 14
      },
      {
        id: 'ORD-1002',
        customerId: 'CUST-302',
        customerName: 'Rohan Mehta',
        restaurantId: 'REST-104',
        restaurantName: 'Pizza Palace',
        items: 'Margherita Pizza, Cheesy Garlic Bread',
        quantity: 2,
        amount: 490,
        paymentMethod: 'Credit Card',
        date: d(0),
        partnerId: 'DP-203',
        partnerName: 'Vikram Singh',
        address: '5th Cross, Koramangala, Bengaluru',
        status: 'Out for Delivery',
        trackingStage: 4,
        etaMinutes: 18
      },
      {
        id: 'ORD-1003',
        customerId: 'CUST-303',
        customerName: 'Priya Nair',
        restaurantId: 'REST-103',
        restaurantName: 'Chennai Dosa Corner',
        items: 'Masala Dosa, Filter Coffee & Rava Kesari',
        quantity: 3,
        amount: 370,
        paymentMethod: 'Mobile Wallet',
        date: d(0),
        partnerId: '',
        partnerName: 'Unassigned',
        address: '3rd Block, Jayanagar, Bengaluru',
        status: 'Preparing',
        trackingStage: 2,
        etaMinutes: 26
      },
      {
        id: 'ORD-1004',
        customerId: 'CUST-304',
        customerName: 'Siddharth Verma',
        restaurantId: 'REST-102',
        restaurantName: 'Burger House',
        items: 'Veg Burger, Peri Peri Fries Combo',
        quantity: 2,
        amount: 390,
        paymentMethod: 'UPI',
        date: d(0),
        partnerId: '',
        partnerName: 'Unassigned',
        address: 'Church Street, MG Road, Bengaluru',
        status: 'Pending',
        trackingStage: 1,
        etaMinutes: 32
      },
      {
        id: 'ORD-1005',
        customerId: 'CUST-306',
        customerName: 'Aditya Joshi',
        restaurantId: 'REST-106',
        restaurantName: 'Royal Biryani',
        items: 'Veg Biryani (Chicken-free Hyderabadi Dum)',
        quantity: 2,
        amount: 580,
        paymentMethod: 'UPI',
        date: d(1),
        partnerId: 'DP-201',
        partnerName: 'Rahul Kumar',
        address: 'Coles Park, Frazer Town, Bengaluru',
        status: 'Delivered',
        trackingStage: 5,
        etaMinutes: 0
      },
      {
        id: 'ORD-1006',
        customerId: 'CUST-303',
        customerName: 'Priya Nair',
        restaurantId: 'REST-103',
        restaurantName: 'Chennai Dosa Corner',
        items: 'Masala Dosa, Ghee Roast Idli Vada',
        quantity: 2,
        amount: 275,
        paymentMethod: 'Cash on Delivery',
        date: d(1),
        partnerId: 'DP-202',
        partnerName: 'Arjun Patel',
        address: '3rd Block, Jayanagar, Bengaluru',
        status: 'Delivered',
        trackingStage: 5,
        etaMinutes: 0
      },
      {
        id: 'ORD-1007',
        customerId: 'CUST-307',
        customerName: 'Sneha Kulkarni',
        restaurantId: 'REST-102',
        restaurantName: 'Burger House',
        items: 'Crispy Paneer Maharaja Burger',
        quantity: 2,
        amount: 480,
        paymentMethod: 'Net Banking',
        date: d(2),
        partnerId: 'DP-203',
        partnerName: 'Vikram Singh',
        address: '1st Stage, BTM Layout, Bengaluru',
        status: 'Delivered',
        trackingStage: 5,
        etaMinutes: 0
      },
      {
        id: 'ORD-1008',
        customerId: 'CUST-301',
        customerName: 'Ananya Sharma',
        restaurantId: 'REST-101',
        restaurantName: 'Spice Garden',
        items: 'North Indian Thali',
        quantity: 2,
        amount: 680,
        paymentMethod: 'UPI',
        date: d(2),
        partnerId: 'DP-201',
        partnerName: 'Rahul Kumar',
        address: '12th Main, Indiranagar, Bengaluru',
        status: 'Delivered',
        trackingStage: 5,
        etaMinutes: 0
      },
      {
        id: 'ORD-1009',
        customerId: 'CUST-305',
        customerName: 'Kavya Iyer',
        restaurantId: 'REST-105',
        restaurantName: 'Green Leaf Restaurant',
        items: 'Quinoa Millet Buddha Bowl, Cold Pressed Detox Juice',
        quantity: 2,
        amount: 420,
        paymentMethod: 'Credit Card',
        date: d(3),
        partnerId: 'DP-204',
        partnerName: 'Manoj Nair',
        address: 'Sector 2, HSR Layout, Bengaluru',
        status: 'Delivered',
        trackingStage: 5,
        etaMinutes: 0
      },
      {
        id: 'ORD-1010',
        customerId: 'CUST-309',
        customerName: 'Neha Kapoor',
        restaurantId: 'REST-104',
        restaurantName: 'Pizza Palace',
        items: 'Tandoori Paneer Pizza',
        quantity: 1,
        amount: 420,
        paymentMethod: 'Mobile Wallet',
        date: d(4),
        partnerId: 'DP-202',
        partnerName: 'Arjun Patel',
        address: 'Domlur Flyover Road, Bengaluru',
        status: 'Delivered',
        trackingStage: 5,
        etaMinutes: 0
      },
      {
        id: 'ORD-1011',
        customerId: 'CUST-310',
        customerName: 'Arjun Deshmukh',
        restaurantId: 'REST-101',
        restaurantName: 'Spice Garden',
        items: 'Paneer Butter Masala, North Indian Thali',
        quantity: 2,
        amount: 630,
        paymentMethod: 'Net Banking',
        date: d(5),
        partnerId: 'DP-205',
        partnerName: 'Karthik Rao',
        address: 'Whitefield Main Rd, Bengaluru',
        status: 'Delivered',
        trackingStage: 5,
        etaMinutes: 0
      },
      {
        id: 'ORD-1012',
        customerId: 'CUST-308',
        customerName: 'Vikramaditya Rao',
        restaurantId: 'REST-106',
        restaurantName: 'Royal Biryani',
        items: 'Subz Nizami Handi, Double Ka Meetha',
        quantity: 2,
        amount: 420,
        paymentMethod: 'Cash on Delivery',
        date: d(6),
        partnerId: '',
        partnerName: 'Unassigned',
        address: 'Sadashivanagar, Bengaluru',
        status: 'Cancelled',
        trackingStage: 1,
        etaMinutes: 0
      }
    ];

    const payments = [
      { id: 'PAY-5001', orderId: 'ORD-1001', customerName: 'Ananya Sharma', amount: 540, method: 'UPI', status: 'Successful', date: d(0), reference: 'UPI/41982011' },
      { id: 'PAY-5002', orderId: 'ORD-1002', customerName: 'Rohan Mehta', amount: 490, method: 'Credit Card', status: 'Successful', date: d(0), reference: 'CARD/XXXX-4821' },
      { id: 'PAY-5003', orderId: 'ORD-1003', customerName: 'Priya Nair', amount: 370, method: 'Mobile Wallet', status: 'Pending', date: d(0), reference: 'WLT/9910231' },
      { id: 'PAY-5004', orderId: 'ORD-1004', customerName: 'Siddharth Verma', amount: 390, method: 'UPI', status: 'Pending', date: d(0), reference: 'UPI/41982088' },
      { id: 'PAY-5005', orderId: 'ORD-1005', customerName: 'Aditya Joshi', amount: 580, method: 'UPI', status: 'Successful', date: d(1), reference: 'UPI/41971234' },
      { id: 'PAY-5006', orderId: 'ORD-1006', customerName: 'Priya Nair', amount: 275, method: 'Cash on Delivery', status: 'Successful', date: d(1), reference: 'COD/1006' },
      { id: 'PAY-5007', orderId: 'ORD-1007', customerName: 'Sneha Kulkarni', amount: 480, method: 'Net Banking', status: 'Successful', date: d(2), reference: 'NB/HDFC8821' },
      { id: 'PAY-5008', orderId: 'ORD-1008', customerName: 'Ananya Sharma', amount: 680, method: 'UPI', status: 'Successful', date: d(2), reference: 'UPI/41955010' },
      { id: 'PAY-5009', orderId: 'ORD-1009', customerName: 'Kavya Iyer', amount: 420, method: 'Credit Card', status: 'Successful', date: d(3), reference: 'CARD/XXXX-9104' },
      { id: 'PAY-5010', orderId: 'ORD-1010', customerName: 'Neha Kapoor', amount: 420, method: 'Mobile Wallet', status: 'Successful', date: d(4), reference: 'WLT/8823110' },
      { id: 'PAY-5011', orderId: 'ORD-1011', customerName: 'Arjun Deshmukh', amount: 630, method: 'Net Banking', status: 'Failed', date: d(5), reference: 'NB/ICICI1022' },
      { id: 'PAY-5012', orderId: 'ORD-1012', customerName: 'Vikramaditya Rao', amount: 420, method: 'Cash on Delivery', status: 'Refunded', date: d(6), reference: 'REF/1012' }
    ];

    const reviews = [
      { id: 'REV-401', customerName: 'Ananya Sharma', targetType: 'Restaurant', targetId: 'REST-101', targetName: 'Spice Garden', rating: 5, comment: 'Paneer Butter Masala was rich and piping hot! Packaging had zero spills.', date: d(2) },
      { id: 'REV-402', customerName: 'Aditya Joshi', targetType: 'Restaurant', targetId: 'REST-106', targetName: 'Royal Biryani', rating: 5, comment: 'Best Veg Dum Biryani in town. Authentic saffron aroma and generous portion.', date: d(1) },
      { id: 'REV-403', customerName: 'Priya Nair', targetType: 'Restaurant', targetId: 'REST-103', targetName: 'Chennai Dosa Corner', rating: 5, comment: 'Masala Dosa remained super crispy even after delivery. Chutney was fresh!', date: d(1) },
      { id: 'REV-404', customerName: 'Kavya Iyer', targetType: 'Restaurant', targetId: 'REST-105', targetName: 'Green Leaf Restaurant', rating: 4, comment: 'Loved the Buddha Bowl and eco-friendly containers. Very wholesome.', date: d(3) },
      { id: 'REV-405', customerName: 'Rohan Mehta', targetType: 'Restaurant', targetId: 'REST-104', targetName: 'Pizza Palace', rating: 5, comment: 'Wood-fired Margherita crust was soft and cheesy. Delivered in 22 mins!', date: d(4) },
      { id: 'REV-406', customerName: 'Sneha Kulkarni', targetType: 'Restaurant', targetId: 'REST-102', targetName: 'Burger House', rating: 4, comment: 'Crispy Paneer Maharaja burger was delicious; fries could be slightly warmer.', date: d(2) },
      { id: 'REV-407', customerName: 'Ananya Sharma', targetType: 'Delivery Partner', targetId: 'DP-201', targetName: 'Rahul Kumar', rating: 5, comment: 'Very polite and reached 5 minutes before the estimated time.', date: d(2) },
      { id: 'REV-408', customerName: 'Priya Nair', targetType: 'Delivery Partner', targetId: 'DP-202', targetName: 'Arjun Patel', rating: 5, comment: 'Followed contactless instructions carefully. Great service!', date: d(1) },
      { id: 'REV-409', customerName: 'Sneha Kulkarni', targetType: 'Delivery Partner', targetId: 'DP-203', targetName: 'Vikram Singh', rating: 4, comment: 'Quick pickup and smooth handoff at the gate.', date: d(2) }
    ];

    const activities = [
      { id: 'ACT-1', text: 'Order ORD-1001 dispatched via Rahul Kumar (Spice Garden)', time: minsAgo(8), type: 'delivery' },
      { id: 'ACT-2', text: 'Order ORD-1002 is Out for Delivery to Koramangala', time: minsAgo(16), type: 'order' },
      { id: 'ACT-3', text: 'Payment PAY-5001 (₹540 via UPI) marked Successful', time: minsAgo(24), type: 'payment' },
      { id: 'ACT-4', text: 'New 5★ review received for Royal Biryani by Aditya Joshi', time: minsAgo(65), type: 'review' },
      { id: 'ACT-5', text: 'Chennai Dosa Corner started preparing ORD-1003', time: minsAgo(110), type: 'restaurant' }
    ];

    const notifications = [
      { id: 'NTF-1', title: 'New Order Pending Assignment', message: 'ORD-1004 (Burger House) awaits partner pickup.', time: minsAgo(5), unread: true, type: 'warning' },
      { id: 'NTF-2', title: 'Payment Confirmed', message: '₹540 received via UPI for ORD-1001.', time: minsAgo(22), unread: true, type: 'success' },
      { id: 'NTF-3', title: 'Simulated Email Dispatched', message: 'Order confirmation emailed to ananya@customer.in.', time: minsAgo(35), unread: false, type: 'info' }
    ];

    const emailLogs = [
      { id: 'EML-1001', to: 'ananya@customer.in', subject: 'Order ORD-1001 Out for Delivery', body: 'Your order from Spice Garden is on the way with Rahul Kumar.', sentAt: minsAgo(15) },
      { id: 'EML-1002', to: 'rohan.m@gmail.com', subject: 'Receipt for Payment PAY-5002', body: 'Thank you! ₹490 paid via Credit Card for ORD-1002.', sentAt: minsAgo(30) }
    ];

    return {
      restaurants,
      partners,
      customers,
      orders,
      payments,
      reviews,
      activities,
      notifications,
      emailLogs
    };
  }

  function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.orders || !parsed.restaurants || !parsed.partners) {
        throw new Error('Corrupt state');
      }
      return parsed;
    } catch (e) {
      const initial = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getState() {
    return loadState();
  }

  function updateState(mutator) {
    const state = loadState();
    mutator(state);
    saveState(state);
    return state;
  }

  function resetState() {
    const initial = createInitialState();
    saveState(initial);
    return initial;
  }

  function addActivity(text, type = 'order') {
    updateState((s) => {
      s.activities.unshift({
        id: 'ACT-' + Date.now(),
        text,
        time: new Date().toISOString(),
        type
      });
      if (s.activities.length > 25) s.activities.length = 25;
    });
  }

  function addNotification({ title, message, type = 'info' }) {
    updateState((s) => {
      s.notifications.unshift({
        id: 'NTF-' + Date.now(),
        title,
        message,
        time: new Date().toISOString(),
        unread: true,
        type
      });
      if (s.notifications.length > 20) s.notifications.length = 20;
    });
  }

  function addEmailLog(entry) {
    updateState((s) => {
      s.emailLogs.unshift(entry);
      if (s.emailLogs.length > 30) s.emailLogs.length = 30;
    });
  }

  function getSettings() {
    const defaults = {
      emailSimEnabled: true,
      toastEnabled: true,
      compactMode: false
    };
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') };
    } catch {
      return defaults;
    }
  }

  function saveSettings(next) {
    const merged = { ...getSettings(), ...next };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    return merged;
  }

  function getChatHistory() {
    const defaults = [
      { sender: 'bot', text: 'Hi! Welcome to DeliveryPro Support. How can I assist you today?', time: new Date().toISOString() }
    ];
    try {
      const saved = JSON.parse(localStorage.getItem(CHAT_KEY) || 'null');
      return Array.isArray(saved) && saved.length ? saved : defaults;
    } catch {
      return defaults;
    }
  }

  function saveChatHistory(msgs) {
    localStorage.setItem(CHAT_KEY, JSON.stringify(msgs.slice(-40)));
  }

  return {
    getState,
    updateState,
    saveState,
    resetState,
    addActivity,
    addNotification,
    addEmailLog,
    getSettings,
    saveSettings,
    getChatHistory,
    saveChatHistory
  };
})();
