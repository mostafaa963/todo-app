import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Todo } from '../domain/todo';
import { I18nProvider } from '../i18n/I18nProvider';
import { TodoItem } from './TodoItem';

const todo: Todo = {
  id: 3,
  title: 'Review invoices',
  description: 'From the Cairo office',
  isCompleted: false,
  createdAt: '2026-12-01T09:00:00Z',
  completedAt: null,
};

beforeEach(() => {
  window.localStorage.setItem('todo.lang', 'en');
});

function setup(overrides: Partial<Todo> = {}) {
  const onToggle = vi.fn();
  const onDelete = vi.fn();
  const onSave = vi.fn().mockResolvedValue(true);
  render(
    <I18nProvider>
      <ul>
        <TodoItem
          todo={{ ...todo, ...overrides }}
          pending={false}
          onToggle={onToggle}
          onSave={onSave}
          onDelete={onDelete}
        />
      </ul>
    </I18nProvider>,
  );
  return { onToggle, onDelete, onSave };
}

describe('TodoItem', () => {
  it('renders the title, the notes and the creation date', () => {
    setup();
    expect(screen.getByText('Review invoices')).toBeInTheDocument();
    expect(screen.getByText('From the Cairo office')).toBeInTheDocument();
    expect(screen.getByText(/Created · 1 Dec/)).toBeInTheDocument();
  });

  it('toggles through the checkbox', async () => {
    const user = userEvent.setup();
    const { onToggle } = setup();

    await user.click(screen.getByRole('checkbox', { name: 'Mark as done' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('marks a completed todo as done for assistive tech', () => {
    setup({ isCompleted: true, completedAt: '2026-12-04T09:00:00Z' });
    expect(screen.getByRole('checkbox', { name: 'Mark as active' })).toBeChecked();
    expect(screen.getByText(/Completed · 4 Dec/)).toBeInTheDocument();
  });

  it('edits the title and saves it', async () => {
    const user = userEvent.setup();
    const { onSave } = setup();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const titleField = screen.getByRole('textbox', { name: 'Edit' });
    await user.clear(titleField);
    await user.type(titleField, 'Review the Q4 invoices');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ id: 3 }),
        { title: 'Review the Q4 invoices', description: 'From the Cairo office' },
      ),
    );
  });

  it('cancels an edit on Escape', async () => {
    const user = userEvent.setup();
    const { onSave } = setup();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.type(screen.getByRole('textbox', { name: 'Edit' }), ' more');
    await user.keyboard('{Escape}');

    expect(screen.getByText('Review invoices')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('deletes through the trash button', async () => {
    const user = userEvent.setup();
    const { onDelete } = setup();

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ id: 3 }));
  });
});
