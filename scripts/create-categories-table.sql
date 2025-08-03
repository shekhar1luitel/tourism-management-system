-- Create categories table for destination categorization
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(7), -- Hex color code
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create destination_categories junction table for many-to-many relationship
CREATE TABLE IF NOT EXISTS destination_categories (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(destination_id, category_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON categories(sort_order);
CREATE INDEX IF NOT EXISTS idx_destination_categories_destination_id ON destination_categories(destination_id);
CREATE INDEX IF NOT EXISTS idx_destination_categories_category_id ON destination_categories(category_id);

-- Insert sample categories
INSERT INTO categories (name, description, icon, color, sort_order) VALUES
('Trekking', 'Mountain trekking and hiking adventures', 'mountain', '#10B981', 1),
('Wildlife', 'Safari and wildlife viewing experiences', 'binoculars', '#F59E0B', 2),
('Cultural', 'Cultural tours and heritage sites', 'landmark', '#8B5CF6', 3),
('Adventure', 'Extreme sports and adventure activities', 'zap', '#EF4444', 4),
('Relaxation', 'Peaceful and relaxing experiences', 'sun', '#06B6D4', 5),
('Photography', 'Best spots for photography', 'camera', '#EC4899', 6);

-- Assign categories to destinations
INSERT INTO destination_categories (destination_id, category_id) VALUES
-- Everest Base Camp Trek
(1, 1), (1, 4), (1, 6),
-- Annapurna Circuit
(2, 1), (2, 3), (2, 6),
-- Chitwan Safari
(3, 2), (3, 6),
-- Pokhara Lake Tour
(4, 5), (4, 6),
-- Kathmandu Heritage Walk
(5, 3),
-- Langtang Valley Trek
(6, 1), (6, 5), (6, 6);
