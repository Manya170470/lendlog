import { useState } from 'react';

export default function ItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    if (await onAdd({ name, tag })) {
      setName('');
      setTag('');
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input aria-label="Item name" placeholder="Item name" required maxLength={80}
        value={name} onChange={(e) => setName(e.target.value)} />
      <input aria-label="Asset tag" placeholder="Asset tag, e.g. LT-014" required maxLength={20}
        value={tag} onChange={(e) => setTag(e.target.value)} />
      <button disabled={saving}>Add item</button>
    </form>
  );
}
