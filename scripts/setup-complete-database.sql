-- Complete database setup script
-- Run this script to set up the entire tourism management system database

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create all tables in correct order (respecting foreign key dependencies)

-- 1. Categories table
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(7),
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Destinations table
CREATE TABLE IF NOT EXISTS destinations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  location VARCHAR(255) NOT NULL,
  image_url TEXT,
  rating DECIMAL(3,2) DEFAULT 0,
  duration_days INTEGER NOT NULL,
  max_people INTEGER DEFAULT 20,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'visitor',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  travel_date DATE NOT NULL,
  guests INTEGER NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  payment_status VARCHAR(50) DEFAULT 'pending',
  special_requests TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Junction table for destination categories
CREATE TABLE IF NOT EXISTS destination_categories (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(destination_id, category_id)
);

-- 7. Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Payments table
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
  payment_method VARCHAR(50) NOT NULL,
  payment_status VARCHAR(50) DEFAULT 'pending',
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'NPR',
  khalti_pidx VARCHAR(255),
  khalti_transaction_id VARCHAR(255),
  khalti_mobile VARCHAR(20),
  esewa_product_code VARCHAR(255),
  esewa_transaction_uuid VARCHAR(255),
  bank_name VARCHAR(100),
  account_number VARCHAR(50),
  reference_number VARCHAR(100),
  gateway_response TEXT,
  failure_reason TEXT,
  refund_amount DECIMAL(10, 2) DEFAULT 0,
  refund_reason TEXT,
  refunded_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP
);

-- 9. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_email VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN DEFAULT false,
  is_sent BOOLEAN DEFAULT false,
  sent_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. Email templates table
CREATE TABLE IF NOT EXISTS email_templates (
  id SERIAL PRIMARY KEY,
  template_key VARCHAR(100) UNIQUE NOT NULL,
  subject VARCHAR(255) NOT NULL,
  html_content TEXT NOT NULL,
  text_content TEXT,
  variables JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create all indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_admin_users_username ON admin_users(username);
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_bookings_destination_id ON bookings(destination_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_email ON bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX IF NOT EXISTS idx_reviews_destination_id ON reviews(destination_id);
CREATE INDEX IF NOT EXISTS idx_reviews_is_approved ON reviews(is_approved);
CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_email ON notifications(user_email);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_destinations_location ON destinations(location);

-- Insert sample data

-- Categories
INSERT INTO categories (name, description, icon, color, sort_order) VALUES
('Trekking', 'Mountain trekking and hiking adventures', 'mountain', '#10B981', 1),
('Wildlife', 'Safari and wildlife viewing experiences', 'binoculars', '#F59E0B', 2),
('Cultural', 'Cultural tours and heritage sites', 'landmark', '#8B5CF6', 3),
('Adventure', 'Extreme sports and adventure activities', 'zap', '#EF4444', 4),
('Relaxation', 'Peaceful and relaxing experiences', 'sun', '#06B6D4', 5),
('Photography', 'Best spots for photography', 'camera', '#EC4899', 6)
ON CONFLICT (name) DO NOTHING;

-- Destinations
INSERT INTO destinations (name, description, price, location, image_url, rating, duration_days, max_people) VALUES
('Everest Base Camp Trek', 'Experience the ultimate adventure with a trek to Everest Base Camp. This iconic journey takes you through stunning landscapes, Sherpa villages, and offers breathtaking views of the world''s highest peaks.', 2500.00, 'Khumbu, Nepal', '/placeholder.svg?height=300&width=400&text=Everest+Base+Camp', 4.9, 14, 12),
('Annapurna Circuit Trek', 'One of Nepal''s most popular trekking routes, offering diverse landscapes from subtropical forests to high alpine terrain with stunning mountain views.', 1800.00, 'Annapurna, Nepal', '/placeholder.svg?height=300&width=400&text=Annapurna+Circuit', 4.8, 12, 15),
('Chitwan National Park Safari', 'Explore Nepal''s first national park and UNESCO World Heritage site. Spot rhinos, tigers, elephants, and over 500 bird species in their natural habitat.', 450.00, 'Chitwan, Nepal', '/placeholder.svg?height=300&width=400&text=Chitwan+Safari', 4.6, 3, 20),
('Kathmandu Valley Cultural Tour', 'Discover the rich cultural heritage of Nepal''s capital with visits to ancient temples, palaces, and UNESCO World Heritage sites.', 200.00, 'Kathmandu, Nepal', '/placeholder.svg?height=300&width=400&text=Kathmandu+Valley', 4.4, 2, 25),
('Pokhara Lake Adventure', 'Enjoy the serene beauty of Phewa Lake with boating, paragliding, and stunning views of the Annapurna range reflected in the crystal-clear waters.', 350.00, 'Pokhara, Nepal', '/placeholder.svg?height=300&width=400&text=Pokhara+Lake', 4.7, 4, 18),
('Langtang Valley Trek', 'Trek through the beautiful Langtang Valley, known as the ''Valley of Glaciers'', with close-up views of Langtang Lirung and rich Tamang culture.', 1200.00, 'Langtang, Nepal', '/placeholder.svg?height=300&width=400&text=Langtang+Valley', 4.5, 8, 14)
ON CONFLICT DO NOTHING;

-- Admin users (password: admin123)
INSERT INTO admin_users (username, email, password_hash, full_name, role) VALUES
('admin', 'admin@tourism.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Administrator', 'super_admin'),
('manager', 'manager@tourism.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Tourism Manager', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Regular users (password: password123)
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin User', 'admin@tourism.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQ', 'admin'),
('John Doe', 'user@example.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQ', 'visitor')
ON CONFLICT (email) DO NOTHING;

-- Destination categories assignments
INSERT INTO destination_categories (destination_id, category_id) VALUES
(1, 1), (1, 4), (1, 6), -- Everest: Trekking, Adventure, Photography
(2, 1), (2, 3), (2, 6), -- Annapurna: Trekking, Cultural, Photography
(3, 2), (3, 6),         -- Chitwan: Wildlife, Photography
(4, 5), (4, 6),         -- Pokhara: Relaxation, Photography
(5, 3),                 -- Kathmandu: Cultural
(6, 1), (6, 5), (6, 6)  -- Langtang: Trekking, Relaxation, Photography
ON CONFLICT DO NOTHING;

-- Sample reviews
INSERT INTO reviews (destination_id, user_id, rating, comment) VALUES
(1, 2, 5, 'Amazing trek! The views were breathtaking and the guides were excellent.'),
(1, 2, 4, 'Challenging but rewarding. Would recommend proper preparation.'),
(2, 2, 5, 'Perfect circuit trek with diverse landscapes. Loved every moment!'),
(3, 2, 4, 'Great safari experience. Saw rhinos and tigers!'),
(4, 2, 4, 'Peaceful and relaxing. Beautiful mountain reflections.'),
(5, 2, 3, 'Interesting cultural sites but could use better guides.')
ON CONFLICT DO NOTHING;

-- Sample bookings
INSERT INTO bookings (destination_id, customer_name, customer_email, customer_phone, travel_date, guests, total_amount, payment_status, special_requests) VALUES
(1, 'John Smith', 'john@example.com', '+1-555-0123', '2024-03-15', 2, 5000.00, 'confirmed', 'Vegetarian meals preferred'),
(2, 'Sarah Johnson', 'sarah@example.com', '+1-555-0456', '2024-04-10', 1, 1800.00, 'pending', ''),
(3, 'Mike Wilson', 'mike@example.com', '+1-555-0789', '2024-05-20', 3, 1350.00, 'confirmed', 'Need equipment rental')
ON CONFLICT DO NOTHING;

-- Email templates
INSERT INTO email_templates (template_key, subject, html_content, text_content, variables) VALUES
('booking_confirmation', 'Booking Confirmation - {{destination_name}}', 
'<h1>Booking Confirmed!</h1><p>Dear {{customer_name}},</p><p>Your booking for {{destination_name}} has been confirmed.</p>',
'Booking Confirmed! Dear {{customer_name}}, Your booking for {{destination_name}} has been confirmed.',
'["customer_name", "destination_name", "booking_date", "number_of_people", "total_amount"]'::jsonb),

('payment_success', 'Payment Successful - {{destination_name}}',
'<h1>Payment Successful!</h1><p>Dear {{customer_name}},</p><p>Your payment has been processed successfully.</p>',
'Payment Successful! Dear {{customer_name}}, Your payment has been processed successfully.',
'["customer_name", "destination_name", "amount", "transaction_id"]'::jsonb)
ON CONFLICT (template_key) DO NOTHING;

-- Create trigger function for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_admin_users_updated_at ON admin_users;
CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_reviews_updated_at ON reviews;
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_email_templates_updated_at ON email_templates;
CREATE TRIGGER update_email_templates_updated_at BEFORE UPDATE ON email_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Tourism Management System database setup completed successfully!';
    RAISE NOTICE 'Default admin login: admin@tourism.com / admin123';
    RAISE NOTICE 'Default user login: user@example.com / password123';
END $$;
