import React, { useEffect, useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import useDebounce from '../hooks/useDebounce';

export default function SearchBar({ value, onChange, placeholder = 'Search actor, resource, IP, action…' }) {
  const [text, setText] = useState(value || '');
  const debounced = useDebounce(text, 500);

  useEffect(() => {
    onChange(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => {
    setText(value || '');
  }, [value]);

  return (
    <div className="relative w-full max-w-md">
      <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-9 pr-9"
      />
      {text && (
        <button
          onClick={() => setText('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
          aria-label="Clear search"
        >
          <FiX size={16} />
        </button>
      )}
    </div>
  );
}
