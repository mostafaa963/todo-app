import { Icon } from './Icon';

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="empty card">
      <span className="empty__icon" aria-hidden="true">
        <Icon name="list" size={22} />
      </span>
      <p className="empty__text">{message}</p>
    </div>
  );
}
