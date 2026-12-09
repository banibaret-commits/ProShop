# Favorites feature

The favorites feature lets an authenticated customer save products and return to
them from a dedicated **My Favorites** page.

## Customer workflow

- Product cards and product detail pages show a favorite button.
- Signed-out customers are directed to sign in before saving a product.
- Signed-in customers can add or remove a product. The button exposes its state
  with `aria-pressed` and is disabled while the request is in progress.
- The **Favorites** header link opens `/favorites`.
- The favorites page shows a loading indicator, an API error, an empty-state
  link to browse products, or the customer's saved products.

Favorites are stored on the customer account, so the list is available after
the customer signs in again.

## API

All favorites endpoints require authentication. Product IDs are validated by
the existing object-ID middleware.

| Method | Route | Behavior |
| --- | --- | --- |
| `GET` | `/api/users/favorites` | Return the authenticated customer's populated favorite products. |
| `POST` | `/api/users/favorites/:id` | Add an existing product. `$addToSet` avoids duplicate favorites. |
| `DELETE` | `/api/users/favorites/:id` | Remove the product from the authenticated customer's list. |

Unknown products and users return `404`. The routes are implemented in
`backend/routes/userRoutes.js` and `backend/controllers/userController.js`.
The persisted product references are in `backend/models/userModel.js`.

## Frontend implementation

- `frontend/src/components/FavoriteButton.jsx` loads the list, toggles the
  selected product, and reports request results.
- `frontend/src/components/Product.jsx` and
  `frontend/src/screens/ProductScreen.jsx` expose the button.
- `frontend/src/screens/FavoritesScreen.jsx` renders the list and its loading,
  error, and empty states.
- `frontend/src/slices/usersApiSlice.js` defines the RTK Query endpoints and
  invalidates the favorites cache after mutations.

The FavoritesScreen automated tests cover loading, API failure, an empty list,
and populated results (including missing product references).
