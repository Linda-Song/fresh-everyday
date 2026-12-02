# Database ERD – Fresh Everyday


```mermaid
erDiagram
    users ||--o{ orders : places
    stores ||--o{ orders : "fulfils (click & collect)"
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "sold as"
    categories ||--o{ products : groups
    categories ||--o{ categories : "parent of"
    products ||--o{ promotions : "discounted by"
    stores ||--o{ inventory : stocks
    products ||--o{ inventory : "stocked as"
    users ||--o{ audit_logs : performs

    users {
        bigint id PK
        text email UK
        text password_hash
        text name
        text role "customer | staff | admin"
        timestamptz created_at
    }
    categories {
        bigint id PK
        text name UK
        bigint parent_id FK
    }
    products {
        bigint id PK
        text sku UK
        text name
        text description
        bigint category_id FK
        int price_cents "CHECK >= 0"
        boolean is_active
    }
    stores {
        bigint id PK
        text name
        text suburb
        text state
        text postcode
        numeric latitude
        numeric longitude
    }
    inventory {
        bigint store_id PK, FK
        bigint product_id PK, FK
        int quantity "CHECK >= 0"
        timestamptz updated_at
    }
    promotions {
        bigint id PK
        bigint product_id FK
        int promo_price_cents
        timestamptz starts_at
        timestamptz ends_at "no overlap per product"
    }
    orders {
        bigint id PK
        bigint user_id FK
        bigint store_id FK
        text status "placed | preparing | ready | completed | cancelled"
        int total_cents
    }
    order_items {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        int quantity "CHECK > 0"
        int unit_price_cents "price snapshot"
    }
    audit_logs {
        bigint id PK
        bigint user_id FK
        text action
        text entity
        bigint entity_id
        jsonb details
    }
```

## Key design decisions

| Decision | Why |
|---|---|
| Money as integer cents | Avoids floating-point rounding errors |
| `CHECK (quantity >= 0)` on inventory | The database itself prevents negative stock, even if app code has a bug |
| `SELECT ... FOR UPDATE` when ordering | Two customers buying the last item at once cannot both succeed |
| `unit_price_cents` stored on `order_items` | Order history stays correct after prices or promotions change |
| `EXCLUDE USING gist` on promotions | One product cannot have two overlapping specials |
| Per-store `inventory` (composite PK) | Supports Click & Collect from a chosen store |
| `audit_logs` with JSONB details | Tracks who changed what in the admin area |
