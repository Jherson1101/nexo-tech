CREATE TABLE IF NOT EXISTS categories (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT categories_name_not_empty
        CHECK (BTRIM(name) <> ''),
    CONSTRAINT categories_slug_not_empty
        CHECK (BTRIM(slug) <> '')
);

CREATE TABLE IF NOT EXISTS products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id BIGINT NOT NULL,
    sku VARCHAR(64) UNIQUE,
    slug VARCHAR(160) NOT NULL UNIQUE,
    name VARCHAR(160) NOT NULL,
    brand VARCHAR(80),
    model VARCHAR(120),
    description TEXT NOT NULL DEFAULT '',
    price NUMERIC(10, 2) NOT NULL,
    compare_at_price NUMERIC(10, 2),
    currency CHAR(3) NOT NULL DEFAULT 'PEN',
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT products_category_fk
        FOREIGN KEY (category_id)
        REFERENCES categories (id)
        ON DELETE RESTRICT,
    CONSTRAINT products_name_not_empty
        CHECK (BTRIM(name) <> ''),
    CONSTRAINT products_price_positive
        CHECK (price > 0),
    CONSTRAINT products_compare_price_valid
        CHECK (
            compare_at_price IS NULL
            OR compare_at_price > price
        ),
    CONSTRAINT products_currency_peru
        CHECK (currency = 'PEN'),
    CONSTRAINT products_stock_nonnegative
        CHECK (stock_quantity >= 0)
);

CREATE TABLE IF NOT EXISTS product_images (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL,
    image_url TEXT NOT NULL,
    alt_text VARCHAR(200),
    sort_order INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT product_images_product_fk
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON DELETE CASCADE,
    CONSTRAINT product_images_sort_nonnegative
        CHECK (sort_order >= 0)
);

CREATE TABLE IF NOT EXISTS product_specifications (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    value TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT product_specifications_product_fk
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON DELETE CASCADE,
    CONSTRAINT product_specifications_name_not_empty
        CHECK (BTRIM(name) <> ''),
    CONSTRAINT product_specifications_sort_nonnegative
        CHECK (sort_order >= 0),
    CONSTRAINT product_specifications_product_name_unique
        UNIQUE (product_id, name)
);

CREATE INDEX IF NOT EXISTS products_category_id_idx
    ON products (category_id);

CREATE INDEX IF NOT EXISTS product_images_product_id_idx
    ON product_images (product_id);

CREATE INDEX IF NOT EXISTS product_specifications_product_id_idx
    ON product_specifications (product_id);