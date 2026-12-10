import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import ItemForm from './components/ItemForm.jsx';
import ItemRow from './components/ItemRow.jsx';

const FILTERS = { all: 'All', available: 'Available', out: 'Checked out', overdue: 'Overdue' };

export default function App() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);

  const load = useCallback(async () => {
    const id = ++latest.current; // ignore responses that arrive out of order
    try {
      const data = await api.list(status, query);
      if (id === latest.current) setItems(data);
    } catch (err) {
      if (id === latest.current) setError(err.message);
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, [status, query]);

  useEffect(() => {
    load();
  }, [load]);

  // Runs a change, reloads the list and reports whether it succeeded.
  async function run(action) {
    setError('');
    try {
      await action();
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      await load();
      return false;
    }
  }

  return (
    <main>
      <h1>LendLog</h1>
      <p>See who has the office equipment and what is due back.</p>
      <ItemForm onAdd={(item) => run(() => api.create(item))} />

      <div className="toolbar">
        <input aria-label="Search" placeholder="Search name, tag or borrower"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        {Object.entries(FILTERS).map(([key, label]) => (
          <button key={key} className="filter" aria-pressed={status === key}
            onClick={() => setStatus(key)}>{label}</button>
        ))}
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p>Loading equipment…</p>}
      {!loading && items.length === 0 && <p>Nothing to show. Add an item or change the filter.</p>}
      <ul>
        {items.map((item) => <ItemRow key={item._id} item={item} run={run} />)}
      </ul>
    </main>
  );
}
