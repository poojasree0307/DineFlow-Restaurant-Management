import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Save, Upload, ChevronLeft, Loader2 } from 'lucide-react';
import { getMenuItem, createMenuItem, updateMenuItem } from '../../services/menuService';
import Spinner from '../../components/Spinner';
import { CATEGORIES } from '../../utils/helpers';
import { getErrorMessage, imageUrl } from '../../utils/helpers';
import { toast } from 'react-toastify';

const initialForm = {
  name: '',
  description: '',
  price: '',
  category: 'Main Course',
  image: '',
  ingredients: '',
  availability: true,
  preparationTime: 20,
  rating: 0,
};

export default function MenuForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    getMenuItem(id)
      .then(({ data }) => {
        const item = data.item;
        setForm({
          name: item.name,
          description: item.description,
          price: item.price,
          category: item.category,
          image: item.image || '',
          ingredients: item.ingredients?.join(', ') || '',
          availability: item.availability,
          preparationTime: item.preparationTime,
          rating: item.rating || 0,
        });
        setPreview(imageUrl(item.image));
      })
      .catch((err) => setLoadError(getErrorMessage(err, 'Could not load menu item.')))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(f.type)) {
      toast.error('Only JPEG, PNG, WEBP or GIF images are allowed.');
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB.');
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Item name is required.';
    if (form.description.trim().length < 10) next.description = 'Description must be at least 10 characters.';
    if (form.price === '' || Number(form.price) < 0) next.price = 'Please enter a valid price.';
    if (!form.category) next.category = 'Category is required.';
    if (Number(form.preparationTime) < 1) next.preparationTime = 'At least 1 minute.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append('name', form.name.trim());
      payload.append('description', form.description.trim());
      payload.append('price', form.price);
      payload.append('category', form.category);
      payload.append('availability', form.availability);
      payload.append('preparationTime', form.preparationTime);
      payload.append('rating', form.rating || 0);
      payload.append('ingredients', form.ingredients);
      if (file) payload.append('image', file);
      if (!file && form.image) payload.append('image', form.image);

      if (isEdit) {
        await updateMenuItem(id, payload);
        toast.success('Menu item updated.');
      } else {
        await createMenuItem(payload);
        toast.success('Menu item created.');
      }
      navigate('/admin/menu');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save menu item.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-page"><Spinner text="Loading item…" /></div>;

  if (loadError) {
    return (
      <div className="admin-page">
        <div className="detail-error"><h2>{loadError}</h2>
          <Link to="/admin/menu" className="btn btn-primary">Back to Menu</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <button type="button" className="btn btn-ghost btn-back" onClick={() => navigate('/admin/menu')}>
        <ChevronLeft size={16} /> Back to Menu
      </button>

      <div className="admin-page-head">
        <div>
          <h1>{isEdit ? 'Edit Menu Item' : 'Add New Menu Item'}</h1>
          <p>{isEdit ? 'Update the details of this dish.' : 'Add a delicious new dish to the menu.'}</p>
        </div>
      </div>

      <form className="menu-form-card" onSubmit={handleSubmit}>
        <div className="menu-form-grid">
          <div className="form-col">
            <div className="form-group">
              <label htmlFor="mi-name">Item Name *</label>
              <input id="mi-name" className="input" value={form.name} onChange={set('name')} placeholder="e.g. Truffle Mushroom Risotto" />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="mi-desc">Description *</label>
              <textarea id="mi-desc" className="input" rows="4" value={form.description} onChange={set('description')} placeholder="A short, appetising description…" />
              {errors.description && <span className="field-error">{errors.description}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="mi-price">Price (£) *</label>
                <input id="mi-price" className="input" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} placeholder="14.90" />
                {errors.price && <span className="field-error">{errors.price}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="mi-category">Category *</label>
                <select id="mi-category" className="input" value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="mi-time">Preparation Time (min)</label>
                <input id="mi-time" className="input" type="number" min="1" value={form.preparationTime} onChange={set('preparationTime')} />
                {errors.preparationTime && <span className="field-error">{errors.preparationTime}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="mi-rating">Rating (0–5)</label>
                <input id="mi-rating" className="input" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={set('rating')} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="mi-ingredients">Ingredients <span className="muted">(comma separated)</span></label>
              <input id="mi-ingredients" className="input" value={form.ingredients} onChange={set('ingredients')} placeholder="Rice, mushrooms, parmesan…" />
            </div>

            <label className="check-label">
              <input type="checkbox" checked={form.availability} onChange={set('availability')} />
              <span>Available for ordering</span>
            </label>
          </div>

          <div className="form-col">
            <label className="upload-label">Image</label>
            <div className="image-upload">
              {preview ? (
                <img src={preview} alt="Preview" className="image-preview" />
              ) : (
                <div className="image-placeholder">
                  <Upload size={28} />
                  <p>Click to upload a food photo</p>
                  <small>JPEG, PNG, WEBP · max 5MB</small>
                </div>
              )}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} />
            </div>
            {form.image && !file && (
              <p className="image-note">Keeping existing image URL: {form.image.slice(0, 60)}…</p>
            )}
          </div>
        </div>

        <div className="menu-form-actions">
          <Link to="/admin/menu" className="btn btn-outline">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (<><Loader2 size={17} className="spin" /> Saving…</>) : (<><Save size={17} /> {isEdit ? 'Save Changes' : 'Create Item'}</>)}
          </button>
        </div>
      </form>
    </div>
  );
}
