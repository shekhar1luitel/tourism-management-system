-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS destinations CASCADE;

-- Create destinations table
CREATE TABLE destinations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  location VARCHAR(255) NOT NULL,
  image_url TEXT,
  rating DECIMAL(3, 2) DEFAULT 0,
  duration_days INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create bookings table with all required columns including Khalti fields
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id),
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(20),
  booking_date DATE NOT NULL,
  number_of_people INTEGER DEFAULT 1,
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_status VARCHAR(50) DEFAULT 'pending',
  payment_id VARCHAR(255),
  special_requests TEXT,
  khalti_pidx VARCHAR(255),
  khalti_transaction_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample destinations
INSERT INTO destinations (name, description, price, location, image_url, rating, duration_days) VALUES
('Everest Base Camp Trek', 'Experience the ultimate adventure with a trek to Everest Base Camp', 1200.00, 'Nepal', '/placeholder.svg?height=300&width=400', 4.8, 14),
('Annapurna Circuit', 'Classic trek through diverse landscapes and cultures', 800.00, 'Nepal', '/placeholder.svg?height=300&width=400', 4.6, 12),
('Chitwan Safari', 'Wildlife safari in Chitwan National Park', 300.00, 'Nepal', '/placeholder.svg?height=300&width=400', 4.4, 3),
('Pokhara Lake Tour', 'Peaceful boat rides and mountain views', 150.00, 'Nepal', '/placeholder.svg?height=300&width=400', 4.2, 2),
('Kathmandu Heritage Walk', 'Explore ancient temples and cultural sites', 100.00, 'Nepal', '/placeholder.svg?height=300&width=400', 4.0, 1),
('Langtang Valley Trek', 'Beautiful valley trek with mountain views', 600.00, 'Nepal', '/placeholder.svg?height=300&width=400', 4.5, 8);
