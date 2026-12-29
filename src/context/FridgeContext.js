import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const FridgeContext = createContext(null);

export const useFridge = () => useContext(FridgeContext);

const clean = (list) => [...new Set(list.map((item) => item.trim().toLowerCase()).filter(Boolean))];

const stored = () => {
  try {
    return clean(JSON.parse(localStorage.getItem('fridge')) || []);
  } catch (error) {
    return [];
  }
};

// The ingredients someone has at home. Kept in the browser between visits.
export function FridgeProvider({ children }) {
  const [items, setItems] = useState(stored);

  useEffect(() => localStorage.setItem('fridge', JSON.stringify(items)), [items]);

  const value = useMemo(() => ({
    items,
    add: (text) => setItems((list) => clean([...list, ...text.split(',')])),
    remove: (item) => setItems((list) => list.filter((other) => other !== item)),
    replace: (list) => setItems(clean(list)),
  }), [items]);

  return <FridgeContext.Provider value={value}>{children}</FridgeContext.Provider>;
}

export const resultsPath = (items) => `/results/${encodeURIComponent(items.join(','))}`;
