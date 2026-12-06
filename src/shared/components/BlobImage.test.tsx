import { render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BlobImage } from './BlobImage';

describe('BlobImage', () => {
  let next = 0;
  const create = vi.fn(() => `blob:test/${++next}`);
  const revoke = vi.fn();
  const original = { create: URL.createObjectURL, revoke: URL.revokeObjectURL };

  beforeEach(() => {
    next = 0;
    create.mockClear();
    revoke.mockClear();
    // jsdom has no object URLs.
    URL.createObjectURL = create;
    URL.revokeObjectURL = revoke;
  });
  afterEach(() => {
    URL.createObjectURL = original.create;
    URL.revokeObjectURL = original.revoke;
  });

  it('shows the file and revokes its URL on unmount', () => {
    const { unmount } = render(<BlobImage blob={new Blob(['a'])} alt="صورة" />);
    expect(screen.getByRole('img', { name: 'صورة' })).toHaveAttribute('src', 'blob:test/1');

    unmount();
    expect(revoke).toHaveBeenCalledWith('blob:test/1');
  });

  it('swaps the URL when the file changes, revoking the old one', () => {
    const { rerender } = render(<BlobImage blob={new Blob(['a'])} alt="صورة" />);
    rerender(<BlobImage blob={new Blob(['b'])} alt="صورة" />);

    expect(revoke).toHaveBeenCalledWith('blob:test/1');
    expect(screen.getByRole('img')).toHaveAttribute('src', 'blob:test/2');
  });

  it('keeps a live URL in StrictMode (mount, unmount, mount)', () => {
    render(
      <StrictMode>
        <BlobImage blob={new Blob(['a'])} alt="صورة" />
      </StrictMode>,
    );
    const src = screen.getByRole('img').getAttribute('src');
    expect(revoke).not.toHaveBeenCalledWith(src);
  });
});
