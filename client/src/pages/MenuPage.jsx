import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { getMenu, getCategories } from '../services/menuService';
import MenuCard from '../components/MenuCard';
import Spinner from '../components/Spinner';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import SearchBar from '../components/SearchBar';
import { CATEGORIES } from '../utils/helpers';

const PRICE_RANGES = [
  { label: 'Any price', value: '' },
  { label: 'Under £10', value: '0-10' },
  { label: '£10 – £15', value: '10-15' },
  { label: '£15 – £20', value: '15-20' },
  { label: '£20+', value: '20-' },
];

const RATING_OPTIONS = [
  { label: 'Any rating', value: '' },
  { label: '4.5 & up', value: '4.5' },
  { label: '4.0 & up', value: '4' },
  { label: '3.0 & up', value: '3' },
];

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'All';
  const price = searchParams.get('price') || '';
  const rating = searchParams.get('rating') || '';
  const availability = searchParams.get('availability') || '';
  const sort = searchParams.get('sort') || 'rating';

  const load = useCallback(async () => {
    setLoading(true);
    const [min, max] = price ? price.split('-') : ['', ''];
    const params = {
      search: search || undefined,
      category: category === 'All' ? undefined : category,
      priceMin: min || undefined,
      priceMax: max || undefined,
      rating: rating || undefined,
      availability: availability || undefined,
      sort,
      page,
      limit: 9,
    };
    try {
      const { data } = await getMenu(params);
      setItems(data.items);
      setPages(data.pages);
      setTotal(data.total);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, price, rating, availability, sort, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    getCategories()
      .then(({ data }) => data.categories?.length && setCategories(data.categories))
      .catch(() => {});
  }, []);

  const updateParams = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') next.delete(key);
    else next.set(key, value);
    next.delete('page');
    setPage(1);
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams());
    setPage(1);
  };

  const hasActiveFilters = search || (category !== 'All') || price || rating || availability;

  return (
    <div className="page page-menu">
      <div className="page-hero">
        <div className="container">
          <span className="page-eyebrow">Fresh · Seasonal · Delicious</span>
          <h1>Our Menu</h1>
          <p>Browse the full DineFlow menu — search dishes and filter to find exactly what you're craving.</p>
        </div>
      </div>

      <div className="container menu-page-body">
        <div className="menu-toolbar">
          <SearchBar
            value={search}
            onChange={(v) => updateParams('search', v)}
            placeholder="Search dishes…"
          />
          <button
            type="button"
            className="btn btn-outline btn-filter-toggle"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
          <select
            className="input select-sort"
            value={sort}
            onChange={(e) => updateParams('sort', e.target.value)}
          >
            <option value="rating">Top rated</option>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>

        <div className={`menu-filters ${filtersOpen ? 'open' : ''}`}>
          <div className="filter-group">
            <label>Category</label>
            <select
              className="input"
              value={category}
              onChange={(e) => updateParams('category', e.target.value)}
            >
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Price range</label>
            <select className="input" value={price} onChange={(e) => updateParams('price', e.target.value)}>
              {PRICE_RANGES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Rating</label>
            <select className="input" value={rating} onChange={(e) => updateParams('rating', e.target.value)}>
              {RATING_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Availability</label>
            <select
              className="input"
              value={availability}
              onChange={(e) => updateParams('availability', e.target.value)}
            >
              <option value="">All</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>
          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <X size={15} /> Clear filters
            </button>
          )}
        </div>

        <p className="menu-count">
          {loading ? 'Loading dishes…' : `${total} dish${total === 1 ? '' : 'es'} found`}
        </p>

        {loading ? (
          <Spinner text="Fetching the menu…" />
        ) : items.length === 0 ? (
          <EmptyState
            title="No menu items found."
            message="Try adjusting your search or clearing the filters."
            action={
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="menu-grid">
            {items.map((item) => (
              <MenuCard key={item._id} item={item} />
            ))}
          </div>
        )}

        <Pagination page={page} pages={pages} onPageChange={(p) => { setPage(p); setSearchParams({ ...Object.fromEntries(searchParams), page: String(p) }); }} />
      </div>
    </div>
  );
}
