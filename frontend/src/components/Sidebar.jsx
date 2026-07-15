import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="d-none d-lg-block">
      <div className="card border-0 shadow-sm p-3">
        <h6 className="text-uppercase text-secondary small mb-3">Quick links</h6>
        <div className="d-grid gap-2">
          <NavLink className="btn btn-outline-primary text-start" to="/dashboard">
            <i className="bi bi-grid me-2" />Dashboard
          </NavLink>
          <NavLink className="btn btn-outline-primary text-start" to="/contacts/new">
            <i className="bi bi-person-plus me-2" />Add contact
          </NavLink>
        </div>
      </div>
    </aside>
  );
}
