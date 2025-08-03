-- Create destinations table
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

-- Create bookings table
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

-- Insert sample destinations
INSERT INTO destinations (name, description, price, location, image_url, rating, duration_days, max_people) VALUES
('Everest Base Camp Trek', 'Experience the ultimate adventure with a trek to Everest Base Camp. This iconic journey takes you through stunning landscapes, Sherpa villages, and offers breathtaking views of the world''s highest peaks.', 2500.00, 'Khumbu, Nepal', '/placeholder.svg?height=300&width=400&text=Everest+Base+Camp', 4.9, 14, 12),
('Annapurna Circuit Trek', 'One of Nepal''s most popular trekking routes, offering diverse landscapes from subtropical forests to high alpine terrain with stunning mountain views.', 1800.00, 'Annapurna, Nepal', '/placeholder.svg?height=300&width=400&text=Annapurna+Circuit', 4.8, 12, 15),
('Chitwan National Park Safari', 'Explore Nepal''s first national park and UNESCO World Heritage site. Spot rhinos, tigers, elephants, and over 500 bird species in their natural habitat.', 450.00, 'Chitwan, Nepal', '/placeholder.svg?height=300&width=400&text=Chitwan+Safari', 4.6, 3, 20),
('Kathmandu Valley Cultural Tour', 'Discover the rich cultural heritage of Nepal''s capital with visits to ancient temples, palaces, and UNESCO World Heritage sites.', 200.00, 'Kathmandu, Nepal', '/placeholder.svg?height=300&width=400&text=Kathmandu+Valley', 4.4, 2, 25),
('Pokhara Lake Adventure', 'Enjoy the serene beauty of Phewa Lake with boating, paragliding, and stunning views of the Annapurna range reflected in the crystal-clear waters.', 350.00, 'Pokhara, Nepal', '/placeholder.svg?height=300&width=400&text=Pokhara+Lake', 4.7, 4, 18),
('Langtang Valley Trek', 'Trek through the beautiful Langtang Valley, known as the ''Valley of Glaciers'', with close-up views of Langtang Lirung and rich Tamang culture.', 1200.00, 'Langtang, Nepal', '/placeholder.svg?height=300&width=400&text=Langtang+Valley', 4.5, 8, 14);
