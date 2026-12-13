# Backend

## Seed sample products

Configure the backend `.env` with `DATABASE_URL` and the other required application
variables. From `backend`, run:

```sh
npm install
npm run db:setup
npm run db:seed
```

The seeder adds five sample home and furniture products with USD prices and stock
quantities and external Unsplash image URLs to the configured database. The Product
model automatically generates UUIDs. Products with matching names keep their
current stock and prices; missing image URLs are filled on later runs. Existing
image URLs are preserved. All changes run in a single transaction.

### What happens when you run the seeder again?

Duplicate detection uses the product's **name**, not its image URL:

- If a product with the same name exists, no new product is inserted. Its stock,
  price, description, and category remain unchanged.
- If that existing product has no image URL, the seeder fills it in. An existing
  image URL is kept, even if it differs from the seed's image URL.
- If no product has that name, the entire product is inserted, even if another
  product already uses the same image URL.
- If you rename a seeded product in the database, running the seeder again inserts
  a new product under the original seed name.
