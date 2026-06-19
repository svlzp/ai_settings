export interface LoadingStateProps {
  message?: string;
  className?: string;
}

export default function LoadingState({ message = 'Загрузка...', className = '' }: LoadingStateProps) {
  return <div className={`text-gray-400 animate-pulse py-8 text-center ${className}`}>{message}</div>;
}
