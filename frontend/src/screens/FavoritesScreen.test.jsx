import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useGetFavoritesQuery } from '../slices/usersApiSlice';
import FavoritesScreen from './FavoritesScreen';

jest.mock('../slices/usersApiSlice', () => ({
  useGetFavoritesQuery: jest.fn(),
}));

jest.mock('../components/Meta', () => () => null);
jest.mock('../components/Product', () => ({ product }) => (
  <article>{product.name}</article>
));

const renderScreen = () =>
  render(
    <MemoryRouter>
      <FavoritesScreen />
    </MemoryRouter>
  );

describe('FavoritesScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows a loading indicator while favorites are loading', () => {
    useGetFavoritesQuery.mockReturnValue({ isLoading: true });

    renderScreen();

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows the API error when favorites cannot be loaded', () => {
    useGetFavoritesQuery.mockReturnValue({
      error: { data: { message: 'Favorites unavailable' } },
    });

    renderScreen();

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Favorites unavailable'
    );
  });

  it('prompts the customer to browse when the favorites list is empty', () => {
    useGetFavoritesQuery.mockReturnValue({ data: [] });

    renderScreen();

    expect(
      screen.getByText('You have not saved any favorites yet.')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse products' })).toHaveAttribute(
      'href',
      '/'
    );
  });

  it('renders saved products and ignores removed products', () => {
    useGetFavoritesQuery.mockReturnValue({
      data: [
        { _id: 'product-1', name: 'Saved product' },
        null,
      ],
    });

    renderScreen();

    expect(screen.getByText('Saved product')).toBeInTheDocument();
    expect(screen.queryByText('Removed product')).not.toBeInTheDocument();
  });
});
