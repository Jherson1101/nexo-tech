CREATE TABLE IF NOT EXISTS support_requests (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_name VARCHAR(120) NOT NULL,
    device_type VARCHAR(20) NOT NULL,
    device_brand VARCHAR(80),
    device_model VARCHAR(120),
    problem_description TEXT NOT NULL,
    contact_method VARCHAR(16) NOT NULL,
    contact_value VARCHAR(254) NOT NULL,
    contact_consent BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(20) NOT NULL DEFAULT 'new',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT support_requests_name_not_empty
        CHECK (BTRIM(customer_name) <> ''),
    CONSTRAINT support_requests_device_type_valid
        CHECK (device_type IN ('desktop', 'laptop', 'phone', 'tablet', 'other')),
    CONSTRAINT support_requests_problem_length_valid
        CHECK (CHAR_LENGTH(BTRIM(problem_description)) BETWEEN 10 AND 3000),
    CONSTRAINT support_requests_contact_method_valid
        CHECK (contact_method IN ('email', 'whatsapp')),
    CONSTRAINT support_requests_contact_value_not_empty
        CHECK (BTRIM(contact_value) <> ''),
    CONSTRAINT support_requests_consent_given
        CHECK (contact_consent = TRUE),
    CONSTRAINT support_requests_status_valid
        CHECK (status IN ('new', 'in_progress', 'resolved', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS support_requests_status_created_at_idx
    ON support_requests (status, created_at DESC);
