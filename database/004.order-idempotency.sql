ALTER TABLE orders ADD COLUMN IF NOT EXISTS checkout_key UUID;
UPDATE orders SET checkout_key = gen_random_uuid() WHERE checkout_key IS NULL;
ALTER TABLE orders ALTER COLUMN checkout_key SET DEFAULT gen_random_uuid();
ALTER TABLE orders ALTER COLUMN checkout_key SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS orders_checkout_key_idx ON orders (checkout_key);
