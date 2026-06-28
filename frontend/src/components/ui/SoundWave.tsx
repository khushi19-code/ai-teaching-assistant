/** SoundWave — animated equaliser bars shown while audio is playing. */
export function SoundWave({ className = '' }: { className?: string }) {
  const bars = [0, 1, 2, 3, 4];
  return (
    <span className={`inline-flex items-end gap-1 ${className}`} aria-hidden>
      {bars.map((i) => (
        <span
          key={i}
          className="w-1.5 rounded-full bg-current animate-wave"
          style={{ height: '1.25rem', animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}
