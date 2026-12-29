import React, { useState } from 'react';
import { useFridge } from '../../context/FridgeContext';
import { CrossIcon } from './index';

// Ingredient chips plus a box to type more. `onDone` runs when the button is pressed.
function FridgeInput({ action, onDone }) {
  const { items, add, remove } = useFridge();
  const [text, setText] = useState('');

  const commit = () => {
    if (text.trim()) add(text);
    setText('');
  };

  const handleKeyDown = (event) => {
    if (event.key === ',' || (event.key === 'Enter' && text.trim())) {
      event.preventDefault();
      commit();
    } else if (event.key === 'Backspace' && !text && items.length) {
      remove(items[items.length - 1]);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const typed = text.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
    commit();
    if (onDone) onDone([...new Set([...items, ...typed])]);
  };

  return (
    <form className="fridge" onSubmit={handleSubmit} role="search">
      {items.map((item) => (
        <button key={item} type="button" className="chip" onClick={() => remove(item)} aria-label={`Remove ${item}`}>
          {item}<CrossIcon />
        </button>
      ))}
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        aria-label="Add an ingredient"
        placeholder={items.length ? 'Add an ingredient' : 'What do you have? Try chicken'}
        autoComplete="off"
        enterKeyHint="done"
      />
      <button type="submit" className="button">{action}</button>
    </form>
  );
}

export default FridgeInput;
