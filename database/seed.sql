-- Sample data for testing

-- Insert admin user
INSERT INTO users (name, email, address, password, role) VALUES 
('Admin User With Long Name For Testing', 'admin@example.com', '123 Admin Street, Admin City, AC 12345', '$2a$10$...hashhere...', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert store owner
INSERT INTO users (name, email, address, password, role) VALUES 
('Store Owner With Long Name For Testing', 'owner@example.com', '456 Owner Avenue, Owner Town, OT 67890', '$2a$10$...hashhere...', 'store_owner')
ON CONFLICT (email) DO NOTHING;

-- Insert normal users
INSERT INTO users (name, email, address, password, role) VALUES 
('Normal User One With Long Name', 'user1@example.com', '789 User Street, User City, UC 11111', '$2a$10$...hashhere...', 'user'),
('Normal User Two With Long Name', 'user2@example.com', '321 User Lane, User Town, UT 22222', '$2a$10$...hashhere...', 'user'),
('Normal User Three With Name', 'user3@example.com', '654 User Road, User Village, UV 33333', '$2a$10$...hashhere...', 'user')
ON CONFLICT (email) DO NOTHING;

-- Insert stores
INSERT INTO stores (name, email, address) VALUES 
('Premium Store One With Long Name', 'store1@example.com', '111 Store Plaza, Store City, SC 44444'),
('Quality Store Two With Long Name', 'store2@example.com', '222 Store Mall, Store Town, ST 55555'),
('Best Store Three With Name', 'store3@example.com', '333 Store Center, Store Village, SV 66666'),
('Great Store Four With Long Name', 'store4@example.com', '444 Store Square, Store District, SD 77777')
ON CONFLICT (email) DO NOTHING;

-- Insert sample ratings
-- Note: Replace user_id and store_id with actual UUIDs from the inserted data
-- Example structure (after actual insertions):
-- INSERT INTO ratings (user_id, store_id, rating) VALUES 
-- ((SELECT id FROM users WHERE email = 'user1@example.com'), (SELECT id FROM stores WHERE email = 'store1@example.com'), 5),
-- ((SELECT id FROM users WHERE email = 'user2@example.com'), (SELECT id FROM stores WHERE email = 'store1@example.com'), 4),
-- ((SELECT id FROM users WHERE email = 'user1@example.com'), (SELECT id FROM stores WHERE email = 'store2@example.com'), 3),
-- ((SELECT id FROM users WHERE email = 'user3@example.com'), (SELECT id FROM stores WHERE email = 'store3@example.com'), 5)
-- ON CONFLICT (user_id, store_id) DO NOTHING;
