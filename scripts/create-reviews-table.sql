-- Create reviews table for destination reviews
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  review_text TEXT,
  is_verified BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_reviews_destination_id ON reviews(destination_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_reviews_is_approved ON reviews(is_approved);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at);

-- Insert sample reviews
INSERT INTO reviews (destination_id, customer_name, customer_email, rating, review_text, is_verified, is_approved) VALUES
(1, 'John Adventure', 'john@example.com', 5, 'Amazing trek! The views were breathtaking and the guides were excellent.', true, true),
(1, 'Sarah Mountain', 'sarah@example.com', 4, 'Challenging but rewarding. Would recommend proper preparation.', true, true),
(2, 'Mike Trekker', 'mike@example.com', 5, 'Perfect circuit trek with diverse landscapes. Loved every moment!', true, true),
(3, 'Lisa Wildlife', 'lisa@example.com', 4, 'Great safari experience. Saw rhinos and tigers!', true, true),
(4, 'David Lake', 'david@example.com', 4, 'Peaceful and relaxing. Beautiful mountain reflections.', true, true),
(5, 'Emma Culture', 'emma@example.com', 3, 'Interesting cultural sites but could use better guides.', true, true);
