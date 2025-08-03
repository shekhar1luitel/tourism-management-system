-- Create notifications table for system notifications
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_email VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'booking_confirmed', 'payment_success', 'booking_cancelled', etc.
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB, -- Additional data as JSON
  is_read BOOLEAN DEFAULT false,
  is_sent BOOLEAN DEFAULT false, -- For email notifications
  sent_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_email ON notifications(user_email);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_is_sent ON notifications(is_sent);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Create email_templates table for notification templates
CREATE TABLE IF NOT EXISTS email_templates (
  id SERIAL PRIMARY KEY,
  template_key VARCHAR(100) UNIQUE NOT NULL,
  subject VARCHAR(255) NOT NULL,
  html_content TEXT NOT NULL,
  text_content TEXT,
  variables JSONB, -- Available template variables
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default email templates
INSERT INTO email_templates (template_key, subject, html_content, text_content, variables) VALUES
('booking_confirmation', 'Booking Confirmation - {{destination_name}}', 
'<h1>Booking Confirmed!</h1><p>Dear {{customer_name}},</p><p>Your booking for {{destination_name}} has been confirmed.</p><p><strong>Booking Details:</strong></p><ul><li>Destination: {{destination_name}}</li><li>Date: {{booking_date}}</li><li>People: {{number_of_people}}</li><li>Total: ${{total_amount}}</li></ul>',
'Booking Confirmed! Dear {{customer_name}}, Your booking for {{destination_name}} has been confirmed. Booking Details: Destination: {{destination_name}}, Date: {{booking_date}}, People: {{number_of_people}}, Total: ${{total_amount}}',
'["customer_name", "destination_name", "booking_date", "number_of_people", "total_amount"]'::jsonb),

('payment_success', 'Payment Successful - {{destination_name}}',
'<h1>Payment Successful!</h1><p>Dear {{customer_name}},</p><p>Your payment of ${{amount}} for {{destination_name}} has been processed successfully.</p><p>Transaction ID: {{transaction_id}}</p>',
'Payment Successful! Dear {{customer_name}}, Your payment of ${{amount}} for {{destination_name}} has been processed successfully. Transaction ID: {{transaction_id}}',
'["customer_name", "destination_name", "amount", "transaction_id"]'::jsonb),

('booking_cancelled', 'Booking Cancelled - {{destination_name}}',
'<h1>Booking Cancelled</h1><p>Dear {{customer_name}},</p><p>Your booking for {{destination_name}} has been cancelled.</p><p>If you have any questions, please contact our support team.</p>',
'Booking Cancelled. Dear {{customer_name}}, Your booking for {{destination_name}} has been cancelled. If you have any questions, please contact our support team.',
'["customer_name", "destination_name"]'::jsonb);
