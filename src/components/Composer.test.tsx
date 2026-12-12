import { createRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider';
import { Composer } from './Composer';

function setup(onAdd = vi.fn<(draft: { title: string; description: string }) => Promise<boolean>>().mockResolvedValue(true)) {
  const inputRef = createRef<HTMLInputElement>();
  render(
    <I18nProvider>
      <Composer inputRef={inputRef} disabled={false} onAdd={onAdd} />
    </I18nProvider>,
  );
  return { onAdd, input: screen.getByRole('textbox') };
}

beforeEach(() => {
  window.localStorage.setItem('todo.lang', 'en');
});

describe('Composer', () => {
  it('submits the trimmed title and clears the field', async () => {
    const user = userEvent.setup();
    const { onAdd, input } = setup();

    await user.type(input, '  Ship the report  ');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => expect(onAdd).toHaveBeenCalledWith({ title: 'Ship the report', description: '' }));
    await waitFor(() => expect(input).toHaveValue(''));
  });

  it('keeps the text when the request fails', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockResolvedValue(false);
    const { input } = setup(onAdd);

    await user.type(input, 'Ship the report');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => expect(onAdd).toHaveBeenCalled());
    expect(input).toHaveValue('Ship the report');
  });

  it('blocks a title longer than the API limit', async () => {
    const user = userEvent.setup();
    const { onAdd, input } = setup();

    await user.type(input, 'x'.repeat(101));
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/100 characters/);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('sends the notes when they are filled in', async () => {
    const user = userEvent.setup();
    const { onAdd, input } = setup();

    await user.click(screen.getByRole('button', { name: 'Notes (optional)' }));
    await user.type(input, 'Ship the report');
    await user.type(screen.getByRole('textbox', { name: 'Notes (optional)' }), 'Before Friday');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() =>
      expect(onAdd).toHaveBeenCalledWith({ title: 'Ship the report', description: 'Before Friday' }),
    );
  });
});
