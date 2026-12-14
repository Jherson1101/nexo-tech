CREATE TABLE IF NOT EXISTS orders (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_token UUID NOT NULL UNIQUE,
    checkout_key UUID NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(254) NOT NULL,
    customer_phone VARCHAR(30) NOT NULL,
    contact_consent BOOLEAN NOT NULL DEFAULT FALSE,
    delivery_method VARCHAR(20) NOT NULL,
    delivery_address VARCHAR(300),
    delivery_district VARCHAR(100),
    customer_notes VARCHAR(1000),
    subtotal NUMERIC(10, 2) NOT NULL,
    shipping_cost NUMERIC(10, 2) NOT NULL DEFAULT 0,
    total NUMERIC(10, 2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'unpaid',
    order_status VARCHAR(20) NOT NULL DEFAULT 'new',
    stock_released_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT orders_delivery_method_valid CHECK (delivery_method IN ('pickup', 'delivery')),
    CONSTRAINT orders_delivery_address_valid CHECK (delivery_method <> 'delivery' OR BTRIM(COALESCE(delivery_address, '')) <> ''),
    CONSTRAINT orders_payment_method_valid CHECK (payment_method IN ('cash_at_pickup', 'coordinate')),
    CONSTRAINT orders_payment_status_valid CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
    CONSTRAINT orders_order_status_valid CHECK (order_status IN ('new', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')),
    CONSTRAINT orders_amounts_valid CHECK (subtotal >= 0 AND shipping_cost >= 0 AND total = subtotal + shipping_cost)
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders (id) ON DELETE RESTRICT,
    product_id BIGINT NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
    product_name VARCHAR(160) NOT NULL,
    sku VARCHAR(64),
    unit_price NUMERIC(10, 2) NOT NULL,
    quantity INTEGER NOT NULL,
    line_total NUMERIC(10, 2) NOT NULL,

    CONSTRAINT order_items_price_positive CHECK (unit_price > 0),
    CONSTRAINT order_items_quantity_positive CHECK (quantity > 0),
    CONSTRAINT order_items_line_total_valid CHECK (line_total = unit_price * quantity),
    CONSTRAINT order_items_order_product_unique UNIQUE (order_id, product_id)
);

CREATE INDEX IF NOT EXISTS orders_status_created_idx ON orders (order_status, created_at DESC);
CREATE INDEX IF NOT EXISTS orders_payment_status_idx ON orders (payment_status, created_at DESC);
CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items (order_id);
