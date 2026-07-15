import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ContactCard from '../components/ContactCard';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import Loader from '../components/Loader';
import SearchBar from '../components/SearchBar';
import { getApiError } from '../api/axiosConfig';
import { contactService } from '../services/contactService';
import { CONTACT_CATEGORIES } from '../utils/constants';

export default function Dashboard() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await contactService.getAll();
      setContacts(Array.isArray(data) ? data : data.contacts || []);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () => contacts.filter((contact) => {
      const matchesQuery = `${contact.name} ${contact.email} ${contact.phone}`.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !category || contact.category === category;
      return matchesQuery && matchesCategory;
    }),
    [contacts, query, category],
  );

  const remove = async (contact) => {
    setPendingDelete(contact);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await contactService.remove(pendingDelete._id);
      setContacts((all) => all.filter((item) => item._id !== pendingDelete._id));
      setPendingDelete(null);
    } catch (e) {
      setError(getApiError(e));
      setPendingDelete(null);
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Contacts dashboard</h1>
          <p className="text-secondary mb-0">Keep the important people close.</p>
        </div>
        <Link className="btn btn-primary" to="/contacts/new">
          <i className="bi bi-plus-lg me-2" />Add contact
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="stat-card">
            <i className="bi bi-people" />
            <div><span>Total contacts</span><strong>{contacts.length}</strong></div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card">
            <i className="bi bi-star" />
            <div><span>Favourites</span><strong>{contacts.filter((c) => c.favourite).length}</strong></div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card">
            <i className="bi bi-clock-history" />
            <div><span>Recent additions</span><strong>{contacts.slice(0, 5).length}</strong></div>
          </div>
        </div>
      </div>

      <section className="card border-0 shadow-sm p-3 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-8">
            <label className="form-label">Search</label>
            <SearchBar value={query} onChange={setQuery} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">All categories</option>
              {CONTACT_CATEGORIES.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <Loader label="Loading your contacts..." />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-person-lines-fill" />
          <h3 className="h5 mt-3">No contacts found</h3>
          <p className="mb-0">Try adjusting your search or add a new contact.</p>
        </div>
      ) : (
        <div className="row g-4">
          {filtered.map((contact) => (
            <div className="col-lg-6" key={contact._id}>
              <ContactCard contact={contact} onDelete={remove} />
            </div>
          ))}
        </div>
      )}

      {pendingDelete && (
        <DeleteConfirmationModal
          contact={pendingDelete}
          onCancel={() => setPendingDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}
