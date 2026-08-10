import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2, ImageOff } from 'lucide-react';
import { getMenu, deleteMenuItem } from '../../services/menuService';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatCurrency, imageUrl, getErrorMessage } from '../../utils/helpers';
import { CATEGORIES } from '../../utils/helpers';
import { toast } from 'react-toastify';

export default function ManageMenu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [availability, setAvailability] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: search || undefined,
        category: category === 'All' ? undefined : category,
        availability: availability || undefined,
        limit: 8,
        page,
      };
      const { data } = await getMenu(params);
      setItems(data.items);
      setPages(data.pages);
      setTotal(data.total);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, availability, page]);

  useEffect(() => {
    load();
  }, [load]);

  // Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const t = setTimeout(() => setSearch(debouncedSearch), 400);
    return () => clearTimeout(t);
  }, [debouncedSearch]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteMenuItem(deleting._id);
      toast.success(`"${deleting.name}" deleted.`);
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete item.'));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Manage Menu</h1>
          <p>{total} menu item{total !== 1 ? 's' : ''} in your catalogue.</p>
        </div>
        <Link to="/admin/menu/new" className="btn btn-primary">
          <Plus size={17} /> Add New Item
        </Link>
      </div>

      <div className="admin-toolbar">
        <SearchBar value={debouncedSearch} onChange={setDebouncedSearch} placeholder="Search items…" />
        <select className="input input-sm" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input input-sm" value={availability} onChange={(e) => { setAvailability(e.target.value); setPage(1); }}>
          <option value="">Any availability</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>
      </div>

      {loading ? (
        <Spinner text="Loading menu…" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No menu items found."
          message="Try different search terms or add a new item."
          action={<Link to="/admin/menu/new" className="btn btn-primary"><Plus size={16} /> Add Item</Link>}
        />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Item Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    {item.image ? (
                      <img src={imageUrl(item.image)} alt={item.name} className="table-img" />
                    ) : (
                      <span className="table-img-placeholder"><ImageOff size={18} /></span>
                    )}
                  </td>
                  <td><strong>{item.name}</strong></td>
                  <td><span className="badge badge-neutral">{item.category}</span></td>
                  <td><strong>{formatCurrency(item.price)}</strong></td>
                  <td>
                    <span className={`badge ${item.availability ? 'badge-success' : 'badge-danger'}`}>
                      {item.availability ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td>{item.rating > 0 ? `${item.rating.toFixed(1)} / 5` : '—'}</td>
                  <td>
                    <div className="table-actions">
                      <Link to={`/menu/${item._id}`} className="icon-btn" title="View"><Eye size={17} /></Link>
                      <Link to={`/admin/menu/${item._id}/edit`} className="icon-btn" title="Edit"><Pencil size={17} /></Link>
                      <button type="button" className="icon-btn icon-btn-danger" title="Delete" onClick={() => setDeleting(item)}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <ConfirmDialog
        open={!!deleting}
        title="Delete menu item?"
        message={`Are you sure you want to permanently delete "${deleting?.name}"? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        loading={deleteBusy}
      />
    </div>
  );
}
