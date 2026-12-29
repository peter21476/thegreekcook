import React, { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { api } from '../../utils/api';

const MAX_BYTES = 5 * 1024 * 1024;

// A button that uploads one picture and hands back its address.
function ImagePicker({ endpoint, onUpload, children, className = 'button button--outline' }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Choose a picture, such as a JPG or PNG.');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error('That picture is over 5 MB. Choose a smaller one.');
      return;
    }
    const body = new FormData();
    body.append('image', file);
    setBusy(true);
    try {
      const { url } = await api(endpoint, { method: 'POST', body });
      await onUpload(url);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <input ref={input} type="file" accept="image/*" onChange={handleFile} hidden />
      <button type="button" className={className} onClick={() => input.current.click()} disabled={busy}>
        {busy ? 'Uploading…' : children}
      </button>
    </>
  );
}

export default ImagePicker;
