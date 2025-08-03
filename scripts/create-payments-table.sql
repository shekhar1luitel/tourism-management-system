-- Create payments table for tracking all payment transactions
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
  payment_method VARCHAR(50) NOT NULL, -- 'khalti', 'esewa', 'bank_transfer', etc.
  payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'NPR',
  
  -- Khalti specific fields
  khalti_pidx VARCHAR(255),
  khalti_transaction_id VARCHAR(255),
  khalti_mobile VARCHAR(20),
  
  -- eSewa specific fields
  esewa_product_code VARCHAR(255),
  esewa_transaction_uuid VARCHAR(255),
  
  -- Bank transfer fields
  bank_name VARCHAR(100),
  account_number VARCHAR(50),
  reference_number VARCHAR(100),
  
  -- Common fields
  gateway_response TEXT, -- Store full gateway response as JSON
  failure_reason TEXT,
  refund_amount DECIMAL(10, 2) DEFAULT 0,
  refund_reason TEXT,
  refunded_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payments_payment_method ON payments(payment_method);
CREATE INDEX IF NOT EXISTS idx_payments_khalti_pidx ON payments(khalti_pidx);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
