export default function SearchBar({ value, onChange, placeholder = 'Search contacts...' }) {
  return (
    <div className="input-group shadow-sm">
      <span className="input-group-text bg-white border-end-0">
        <i className="bi bi-search" />
      </span>
      <input
        className="form-control border-start-0"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
